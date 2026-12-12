import { describe, expect, it, vi } from "vitest";
import {
  attachHorizontalStripScroll,
  handleStripWheel,
} from "./horizontalStripScroll";

// Elemento falso minimo: geometria de rolagem + registro de listeners,
// sem depender de DOM/jsdom.
class FakeStrip {
  scrollWidth = 1000;
  clientWidth = 400;
  scrollLeft = 0;
  classes = new Set<string>();
  classList = {
    add: (c: string) => this.classes.add(c),
    remove: (c: string) => this.classes.delete(c),
  };
  listeners = new Map<string, Array<(e: never) => void>>();
  captured: number | null = null;

  addEventListener(type: string, fn: (e: never) => void) {
    const arr = this.listeners.get(type) ?? [];
    arr.push(fn);
    this.listeners.set(type, arr);
  }
  removeEventListener(type: string, fn: (e: never) => void) {
    const arr = this.listeners.get(type) ?? [];
    this.listeners.set(type, arr.filter((f) => f !== fn));
  }
  emit(type: string, event: object) {
    for (const fn of this.listeners.get(type) ?? []) {
      (fn as (e: unknown) => void)(event);
    }
  }
  setPointerCapture(id: number) {
    this.captured = id;
  }
  hasPointerCapture(id: number) {
    return this.captured === id;
  }
  releasePointerCapture() {
    this.captured = null;
  }
}

function wheel(deltaY: number, deltaX = 0, deltaMode = 0) {
  return {
    deltaY,
    deltaX,
    deltaMode,
    preventDefault: vi.fn(),
  } as unknown as WheelEvent & { preventDefault: ReturnType<typeof vi.fn> };
}

function pointer(clientX: number, pointerType = "mouse", button = 0) {
  return {
    pointerId: 1,
    pointerType,
    button,
    clientX,
    preventDefault: vi.fn(),
  };
}

describe("handleStripWheel (roda vertical -> scrollLeft)", () => {
  it("rola a faixa e consome o evento quando ha overflow", () => {
    const el = new FakeStrip();
    const e = wheel(120);
    expect(handleStripWheel(el as unknown as HTMLElement, e)).toBe(true);
    expect(el.scrollLeft).toBe(120);
    expect(e.preventDefault).toHaveBeenCalledOnce();
  });

  it("no limite final nao consome: a pagina rola", () => {
    const el = new FakeStrip();
    el.scrollLeft = 600; // maximo (1000 - 400)
    const e = wheel(120);
    expect(handleStripWheel(el as unknown as HTMLElement, e)).toBe(false);
    expect(el.scrollLeft).toBe(600);
    expect(e.preventDefault).not.toHaveBeenCalled();
  });

  it("no limite inicial com roda para cima nao consome", () => {
    const el = new FakeStrip();
    const e = wheel(-120);
    expect(handleStripWheel(el as unknown as HTMLElement, e)).toBe(false);
    expect(e.preventDefault).not.toHaveBeenCalled();
  });

  it("sem overflow nao consome", () => {
    const el = new FakeStrip();
    el.scrollWidth = 400;
    const e = wheel(120);
    expect(handleStripWheel(el as unknown as HTMLElement, e)).toBe(false);
    expect(e.preventDefault).not.toHaveBeenCalled();
  });

  it("shift+roda (deltaX dominante) fica com o navegador", () => {
    const el = new FakeStrip();
    const e = wheel(0, 120);
    expect(handleStripWheel(el as unknown as HTMLElement, e)).toBe(false);
    expect(e.preventDefault).not.toHaveBeenCalled();
  });

  it("clampa no limite e normaliza deltaMode linha", () => {
    const el = new FakeStrip();
    el.scrollLeft = 590;
    expect(handleStripWheel(el as unknown as HTMLElement, wheel(3, 0, 1))).toBe(true);
    expect(el.scrollLeft).toBe(600);
  });
});

describe("attachHorizontalStripScroll (arrastar com o mouse)", () => {
  it("arrastar rola a faixa e suprime o clique seguinte no link", () => {
    const el = new FakeStrip();
    attachHorizontalStripScroll(el as unknown as HTMLElement);
    el.emit("pointerdown", pointer(300));
    el.emit("pointermove", pointer(200));
    expect(el.scrollLeft).toBe(100);
    expect(el.classes.has("is-dragging")).toBe(true);
    el.emit("pointerup", pointer(200));
    const click = {
      preventDefault: vi.fn(),
      stopPropagation: vi.fn(),
    };
    el.emit("click", click);
    expect(click.preventDefault).toHaveBeenCalledOnce();
    expect(click.stopPropagation).toHaveBeenCalledOnce();
  });

  it("clique simples (sem arrastar) nao e suprimido", () => {
    const el = new FakeStrip();
    attachHorizontalStripScroll(el as unknown as HTMLElement);
    el.emit("pointerdown", pointer(300));
    el.emit("pointermove", pointer(302)); // abaixo do limiar
    el.emit("pointerup", pointer(302));
    expect(el.scrollLeft).toBe(0);
    const click = {
      preventDefault: vi.fn(),
      stopPropagation: vi.fn(),
    };
    el.emit("click", click);
    expect(click.preventDefault).not.toHaveBeenCalled();
  });

  it("touch nao entra no arrasto (rolagem nativa preservada)", () => {
    const el = new FakeStrip();
    attachHorizontalStripScroll(el as unknown as HTMLElement);
    el.emit("pointerdown", pointer(300, "touch"));
    el.emit("pointermove", pointer(100, "touch"));
    expect(el.scrollLeft).toBe(0);
    expect(el.classes.has("is-dragging")).toBe(false);
  });

  it("cleanup remove os listeners", () => {
    const el = new FakeStrip();
    const cleanup = attachHorizontalStripScroll(
      el as unknown as HTMLElement,
    );
    cleanup();
    el.emit("wheel", wheel(120));
    expect(el.scrollLeft).toBe(0);
  });
});
