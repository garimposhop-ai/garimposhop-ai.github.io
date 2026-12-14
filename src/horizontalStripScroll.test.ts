import { describe, expect, it } from "vitest";
import {
  attachHorizontalStrip,
  wheelDelta,
  type StripElement,
  type StripEvent,
} from "./horizontalStripScroll";

class FakeStrip implements StripElement {
  scrollLeft = 0;
  scrollWidth = 1000;
  clientWidth = 200;
  classes = new Set<string>();
  classList = {
    add: (n: string) => void this.classes.add(n),
    remove: (n: string) => void this.classes.delete(n),
  };
  handlers = new Map<string, (e: StripEvent) => void>();
  captured: number[] = [];
  addEventListener(type: string, h: (e: StripEvent) => void) {
    this.handlers.set(type, h);
  }
  removeEventListener(type: string) {
    this.handlers.delete(type);
  }
  setPointerCapture(id: number) {
    this.captured.push(id);
  }
  fire(type: string, partial: Partial<StripEvent> = {}) {
    const e: StripEvent = {
      preventDefault() {
        (e as { prevented?: boolean }).prevented = true;
      },
      stopPropagation() {
        (e as { stopped?: boolean }).stopped = true;
      },
      ...partial,
    };
    this.handlers.get(type)?.(e);
    return e as StripEvent & { prevented?: boolean; stopped?: boolean };
  }
}

describe("faixa de categorias drag+wheel+teclado", () => {
  it("wheel vertical rola horizontal e nao prende no limite", () => {
    const el = new FakeStrip();
    attachHorizontalStrip(el);
    const e1 = el.fire("wheel", { deltaY: 120 });
    expect(el.scrollLeft).toBe(120);
    expect(e1.prevented).toBe(true);
    el.scrollLeft = 800; // limite (1000-200)
    const e2 = el.fire("wheel", { deltaY: 120 });
    expect(el.scrollLeft).toBe(800);
    expect(e2.prevented).toBeUndefined(); // pagina continua rolando
    el.fire("wheel", { deltaY: -50 });
    expect(el.scrollLeft).toBe(750);
    expect(wheelDelta(el, { deltaY: 0, deltaX: 0, preventDefault() {}, stopPropagation() {} })).toBe(0);
    el.scrollLeft = 0;
    expect(wheelDelta(el, { deltaX: 30, deltaY: 5, preventDefault() {}, stopPropagation() {} })).toBe(30);
  });

  it("arrastar com mouse rola e suprime o clique; clique sem arrasto passa", () => {
    const el = new FakeStrip();
    attachHorizontalStrip(el);
    el.fire("pointerdown", { pointerType: "mouse", clientX: 300, pointerId: 7 });
    // Sem captura no pointerdown: capturar redireciona o click para a
    // faixa e o link da categoria nao navega no desktop.
    expect(el.captured).toEqual([]);
    el.fire("pointermove", { clientX: 200, pointerId: 7 });
    expect(el.captured).toEqual([7]);
    expect(el.scrollLeft).toBe(100);
    expect(el.classes.has("is-dragging")).toBe(true);
    el.fire("pointerup");
    expect(el.classes.has("is-dragging")).toBe(false);
    const click = el.fire("click");
    expect(click.prevented).toBe(true);
    expect(click.stopped).toBe(true);
    // segundo clique (sem arrasto) nao e suprimido
    expect(el.fire("click").prevented).toBeUndefined();
  });

  it("clique simples desktop nao captura ponteiro nem suprime navegacao", () => {
    const el = new FakeStrip();
    attachHorizontalStrip(el);
    el.fire("pointerdown", { pointerType: "mouse", clientX: 300, pointerId: 9 });
    el.fire("pointermove", { clientX: 303, pointerId: 9 });
    el.fire("pointerup", { pointerId: 9 });
    expect(el.captured).toEqual([]);
    expect(el.scrollLeft).toBe(0);
    expect(el.fire("click").prevented).toBeUndefined();
  });

  it("touch nao arrasta via pointer (rolagem nativa) e move sem down ignora", () => {
    const el = new FakeStrip();
    attachHorizontalStrip(el);
    el.fire("pointermove", { clientX: 0 });
    el.fire("pointerdown", { pointerType: "touch", clientX: 300 });
    el.fire("pointermove", { clientX: 100 });
    expect(el.scrollLeft).toBe(0);
    el.fire("pointercancel");
  });

  it("teclado: setas/Home/End rolam, outra tecla ignora", () => {
    const el = new FakeStrip();
    attachHorizontalStrip(el);
    expect(el.fire("keydown", { key: "ArrowRight" }).prevented).toBe(true);
    expect(el.scrollLeft).toBe(160);
    el.fire("keydown", { key: "End" });
    expect(el.scrollLeft).toBe(800);
    el.fire("keydown", { key: "ArrowRight" });
    expect(el.scrollLeft).toBe(800);
    el.fire("keydown", { key: "ArrowLeft" });
    expect(el.scrollLeft).toBe(640);
    el.fire("keydown", { key: "Home" });
    expect(el.scrollLeft).toBe(0);
    el.fire("keydown", { key: "ArrowLeft" });
    expect(el.scrollLeft).toBe(0);
    expect(el.fire("keydown", { key: "a" }).prevented).toBeUndefined();
  });

  it("detach remove todos os handlers", () => {
    const el = new FakeStrip();
    const detach = attachHorizontalStrip(el);
    expect(el.handlers.size).toBe(7);
    detach();
    expect(el.handlers.size).toBe(0);
  });
});
