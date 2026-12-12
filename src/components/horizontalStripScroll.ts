// [GARIMPO SHOP] Rolagem horizontal de faixa (categorias) no desktop:
// a barra de rolagem fica oculta (CSS), mas a faixa continua rolavel
// sobre o proprio elemento — roda vertical do mouse vira scrollLeft e
// arrastar com o mouse rola a faixa. Touch (nativo), shift+roda
// (deltaX nativo) e teclado/foco nos links nao sao interceptados.
// Sem overflow, ou ja no limite na direcao da roda, o evento nao e
// consumido e a pagina rola normalmente.

const DRAG_THRESHOLD_PX = 4;
const LINE_HEIGHT_PX = 16;

export function maxScrollLeft(el: HTMLElement): number {
  return Math.max(0, el.scrollWidth - el.clientWidth);
}

export function hasHorizontalOverflow(el: HTMLElement): boolean {
  return maxScrollLeft(el) > 0;
}

/** Normaliza deltaY da roda para pixels (deltaMode linha/pagina). */
export function wheelDeltaPx(e: WheelEvent, el: HTMLElement): number {
  if (e.deltaMode === 1) return e.deltaY * LINE_HEIGHT_PX;
  if (e.deltaMode === 2) return e.deltaY * el.clientWidth;
  return e.deltaY;
}

/**
 * Converte roda vertical em scrollLeft. Retorna true quando consumiu o
 * evento (a faixa rolou); false quando a pagina deve rolar (sem
 * overflow, roda predominantemente horizontal, ou faixa ja no limite).
 */
export function handleStripWheel(el: HTMLElement, e: WheelEvent): boolean {
  if (!hasHorizontalOverflow(el)) return false;
  // Shift+roda / trackpad horizontal: o navegador ja rola a faixa.
  if (Math.abs(e.deltaX) > Math.abs(e.deltaY)) return false;
  const delta = wheelDeltaPx(e, el);
  if (delta === 0) return false;
  const max = maxScrollLeft(el);
  if (delta > 0 && el.scrollLeft >= max - 1) return false;
  if (delta < 0 && el.scrollLeft <= 0) return false;
  e.preventDefault();
  el.scrollLeft = Math.min(max, Math.max(0, el.scrollLeft + delta));
  return true;
}

/**
 * Liga roda vertical + arrastar com o mouse (pointer events) numa faixa
 * horizontal. Arrastar alem do limiar rola e suprime o clique seguinte
 * no link; clique simples navega normalmente. Touch fica nativo
 * (pointerType "touch"/"pen" nao entram no arrasto). Retorna cleanup.
 */
export function attachHorizontalStripScroll(el: HTMLElement): () => void {
  const onWheel = (e: WheelEvent) => {
    handleStripWheel(el, e);
  };

  let pointerId: number | null = null;
  let startX = 0;
  let startScrollLeft = 0;
  let dragging = false;
  let suppressClick = false;
  let clearTimer: number | undefined;

  const endDrag = () => {
    if (pointerId !== null && el.hasPointerCapture?.(pointerId)) {
      el.releasePointerCapture(pointerId);
    }
    pointerId = null;
    dragging = false;
    el.classList.remove("is-dragging");
    if (suppressClick) {
      // O clique pos-arrasto dispara logo apos o pointerup; se nao
      // vier (soltou fora de link), limpa para nao engolir o proximo
      // clique legitimo.
      globalThis.clearTimeout(clearTimer);
      clearTimer = globalThis.setTimeout(() => {
        suppressClick = false;
      }, 0);
    }
  };

  const onPointerDown = (e: PointerEvent) => {
    if (e.pointerType !== "mouse" || e.button !== 0) return;
    if (!hasHorizontalOverflow(el)) return;
    pointerId = e.pointerId;
    startX = e.clientX;
    startScrollLeft = el.scrollLeft;
    dragging = false;
  };

  const onPointerMove = (e: PointerEvent) => {
    if (pointerId === null || e.pointerId !== pointerId) return;
    const dx = e.clientX - startX;
    if (!dragging && Math.abs(dx) <= DRAG_THRESHOLD_PX) return;
    if (!dragging) {
      dragging = true;
      suppressClick = true;
      el.classList.add("is-dragging");
      el.setPointerCapture?.(pointerId);
    }
    e.preventDefault();
    el.scrollLeft = Math.min(
      maxScrollLeft(el),
      Math.max(0, startScrollLeft - dx),
    );
  };

  const onPointerUp = (e: PointerEvent) => {
    if (pointerId === null || e.pointerId !== pointerId) return;
    endDrag();
  };

  const onClickCapture = (e: MouseEvent) => {
    if (!suppressClick) return;
    suppressClick = false;
    globalThis.clearTimeout(clearTimer);
    e.preventDefault();
    e.stopPropagation();
  };

  // Arrastar um link nao pode virar drag nativo de URL.
  const onDragStart = (e: DragEvent) => e.preventDefault();

  el.addEventListener("wheel", onWheel, { passive: false });
  el.addEventListener("pointerdown", onPointerDown);
  el.addEventListener("pointermove", onPointerMove);
  el.addEventListener("pointerup", onPointerUp);
  el.addEventListener("pointercancel", onPointerUp);
  el.addEventListener("click", onClickCapture, true);
  el.addEventListener("dragstart", onDragStart);

  return () => {
    globalThis.clearTimeout(clearTimer);
    el.removeEventListener("wheel", onWheel);
    el.removeEventListener("pointerdown", onPointerDown);
    el.removeEventListener("pointermove", onPointerMove);
    el.removeEventListener("pointerup", onPointerUp);
    el.removeEventListener("pointercancel", onPointerUp);
    el.removeEventListener("click", onClickCapture, true);
    el.removeEventListener("dragstart", onDragStart);
  };
}
