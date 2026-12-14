// [GARIMPO SHOP] Faixa horizontal de categorias: rolavel sobre o
// proprio elemento por touch (nativo, overflow-x), roda vertical do
// mouse, arrastar com o mouse e teclado — sem barra de rolagem
// visivel (CSS: scrollbar-width none + ::-webkit-scrollbar none).
// Links continuam focaveis/clicaveis: arrasto so suprime o clique
// quando houve deslocamento real.

export interface StripElement {
  scrollLeft: number;
  scrollWidth: number;
  clientWidth: number;
  classList: { add(name: string): void; remove(name: string): void };
  addEventListener(type: string, handler: (e: StripEvent) => void, opts?: { passive?: boolean }): void;
  removeEventListener(type: string, handler: (e: StripEvent) => void): void;
  setPointerCapture?(pointerId: number): void;
}

export interface StripEvent {
  deltaY?: number;
  deltaX?: number;
  clientX?: number;
  pointerId?: number;
  pointerType?: string;
  key?: string;
  preventDefault(): void;
  stopPropagation(): void;
}

const DRAG_THRESHOLD_PX = 6;
const KEY_STEP_PX = 160;

/** Roda vertical vira rolagem horizontal, sem prender a pagina
 *  quando a faixa ja esta no limite naquela direcao. */
export function wheelDelta(el: StripElement, e: StripEvent): number {
  const delta = Math.abs(e.deltaY ?? 0) >= Math.abs(e.deltaX ?? 0) ? (e.deltaY ?? 0) : (e.deltaX ?? 0);
  if (!delta) return 0;
  const max = Math.max(0, el.scrollWidth - el.clientWidth);
  const next = Math.min(max, Math.max(0, el.scrollLeft + delta));
  return next - el.scrollLeft;
}

export function attachHorizontalStrip(el: StripElement): () => void {
  let dragging = false;
  let moved = false;
  let startX = 0;
  let startScroll = 0;
  let activePointerId: number | undefined;

  const onWheel = (e: StripEvent) => {
    const applied = wheelDelta(el, e);
    if (applied !== 0) {
      e.preventDefault();
      el.scrollLeft += applied;
    }
  };

  const onPointerDown = (e: StripEvent) => {
    if (e.pointerType === "touch") return; // touch: rolagem nativa
    dragging = true;
    moved = false;
    startX = e.clientX ?? 0;
    startScroll = el.scrollLeft;
    activePointerId = e.pointerId;
    // Nao capturar aqui: setPointerCapture no pointerdown redireciona
    // o click seguinte para a faixa (nav), e o link da categoria nunca
    // recebe o clique no desktop. Captura so depois do limiar de
    // arrasto, quando ja nao e um clique simples.
  };

  const onPointerMove = (e: StripEvent) => {
    if (!dragging) return;
    const dx = (e.clientX ?? 0) - startX;
    if (!moved && Math.abs(dx) > DRAG_THRESHOLD_PX) {
      moved = true;
      el.classList.add("is-dragging");
      const pointerId = e.pointerId ?? activePointerId;
      if (pointerId !== undefined) el.setPointerCapture?.(pointerId);
    }
    if (moved) el.scrollLeft = startScroll - dx;
  };

  const endDrag = () => {
    dragging = false;
    activePointerId = undefined;
    el.classList.remove("is-dragging");
  };

  const onClickCapture = (e: StripEvent) => {
    if (moved) {
      e.preventDefault();
      e.stopPropagation();
      moved = false;
    }
  };

  const onKeyDown = (e: StripEvent) => {
    const max = Math.max(0, el.scrollWidth - el.clientWidth);
    switch (e.key) {
      case "ArrowRight":
        el.scrollLeft = Math.min(max, el.scrollLeft + KEY_STEP_PX);
        break;
      case "ArrowLeft":
        el.scrollLeft = Math.max(0, el.scrollLeft - KEY_STEP_PX);
        break;
      case "Home":
        el.scrollLeft = 0;
        break;
      case "End":
        el.scrollLeft = max;
        break;
      default:
        return;
    }
    e.preventDefault();
  };

  el.addEventListener("wheel", onWheel, { passive: false });
  el.addEventListener("pointerdown", onPointerDown);
  el.addEventListener("pointermove", onPointerMove);
  el.addEventListener("pointerup", endDrag);
  el.addEventListener("pointercancel", endDrag);
  el.addEventListener("click", onClickCapture);
  el.addEventListener("keydown", onKeyDown);

  return () => {
    el.removeEventListener("wheel", onWheel);
    el.removeEventListener("pointerdown", onPointerDown);
    el.removeEventListener("pointermove", onPointerMove);
    el.removeEventListener("pointerup", endDrag);
    el.removeEventListener("pointercancel", endDrag);
    el.removeEventListener("click", onClickCapture);
    el.removeEventListener("keydown", onKeyDown);
  };
}
