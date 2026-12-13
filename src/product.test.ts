import { describe, expect, it } from "vitest";
import {
  PRICE_UNAVAILABLE,
  formatPrice,
  isValidPrice,
  priceLabel,
  productRoute,
  safeHttpsUrl,
} from "./product";

describe("safeHttpsUrl (link afiliado)", () => {
  it("aceita https valido", () => {
    expect(safeHttpsUrl("https://s.shopee.com.br/abc")).toBe("https://s.shopee.com.br/abc");
    expect(safeHttpsUrl("  https://loja.exemplo.com.br/p?x=1  ")).toContain("https://");
  });

  it.each([
    "javascript:alert(1)",
    "JaVaScRiPt:alert(1)",
    "data:text/html;base64,PHNjcmlwdD5hbGVydCgxKTwvc2NyaXB0Pg==",
    "http://loja.exemplo.com.br/p",
    "//loja.exemplo.com.br/p",
    "/products/beleza",
    "https://",
    "https://sem-dominio/p",
    "https://user:pass@loja.exemplo.com.br/p",
    "nao e url",
    "",
    "   ",
  ])("rejeita %s", (raw) => {
    expect(safeHttpsUrl(raw)).toBeNull();
  });

  it("rejeita nao-string", () => {
    for (const raw of [null, undefined, 42, {}, []]) {
      expect(safeHttpsUrl(raw)).toBeNull();
    }
  });
});

describe("preco honesto", () => {
  it("formata preco valido em BRL", () => {
    expect(formatPrice(1234.56)).toContain("1.234,56");
    expect(formatPrice(0.01)).toContain("0,01");
    expect(isValidPrice(10)).toBe(true);
  });

  it.each([0, -1, Number.NaN, Number.POSITIVE_INFINITY, undefined, null, "10", ""])(
    "preco invalido %s nao vira R$ 0,00",
    (raw) => {
      expect(formatPrice(raw)).toBeNull();
      expect(priceLabel(raw)).toBe(PRICE_UNAVAILABLE);
      expect(priceLabel(raw)).not.toContain("0,00");
      expect(isValidPrice(raw)).toBe(false);
    },
  );
});

describe("productRoute (Uuid escapado)", () => {
  it("escapa caracteres especiais do Uuid", () => {
    expect(productRoute("shp-240")).toBe("/view-product/shp-240");
    expect(productRoute("a/b?c#d e")).toBe("/view-product/a%2Fb%3Fc%23d%20e");
    expect(productRoute("ação")).toBe(`/view-product/${encodeURIComponent("ação")}`);
    expect(productRoute("100%")).toBe("/view-product/100%25");
  });
});
