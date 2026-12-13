import { afterEach, describe, expect, it } from "vitest";
import {
  loadCatalog,
  mapProduto,
  normalizeCatalog,
  paginate,
  resetCatalogCache,
  shuffle,
} from "./dbCatalog";
import { fetchProductBy } from "./ServiceProdutoAfiliadoById";
import {
  countProductsByCategory,
  fetchProductsByCategory,
} from "./ServiceProdutosAfiliadosByCategory";
import { fetchProductsByTitle } from "./ServiceProdutosAfiliadosByTitle";
import { fetchProductsRandoms } from "./ServiceProdutosAfiliadosRandomized";
import { fetchProductsRecommendatedByCategory } from "./ServiceProdutosAfiliadosRecommendatedByCategory";

const base = {
  nome: "Perfume Natura Homem",
  categoria: "beleza",
  marketplace: "shopee",
  preco: 99.9,
  imagem: "https://img.exemplo.com.br/p.jpg",
  link_afiliado: "https://s.shopee.com.br/abc",
};

afterEach(() => {
  resetCatalogCache();
  // @ts-expect-error restaura fetch entre casos
  delete globalThis.fetch;
});

function mockFetch(data: unknown, ok = true) {
  globalThis.fetch = (async () => ({ ok, json: async () => data })) as unknown as typeof fetch;
}

describe("mapProduto / normalizeCatalog", () => {
  it("mapeia schema da cadeia e schema ProdutoAfiliado", () => {
    const a = mapProduto({ ...base, id: "shp-1" }, 0);
    expect(a.Uuid).toBe("shp-1");
    expect(a.PrecoProduto).toBe(99.9);
    expect(a.LinkAfiliadoProduto).toBe("https://s.shopee.com.br/abc");
    expect(a.CategoriaSlug).toBe("beleza");
    const b = mapProduto(
      { Uuid: "u-2", TituloProduto: "Tenis", PrecoProduto: 10, CategoriaProduto: "vestuario" },
      1,
    );
    expect(b.Uuid).toBe("u-2");
    expect(b.CategoriaSlug).toBe("vestuario");
  });

  it("link javascript:/http/invalido vira vazio (nunca href clicavel)", () => {
    for (const link of ["javascript:alert(1)", "http://x.com.br", "lixo", ""]) {
      expect(mapProduto({ ...base, link_afiliado: link }, 0).LinkAfiliadoProduto).toBe("");
    }
  });

  it("preco 0/NaN/negativo/string vira sentinela 0", () => {
    for (const preco of [0, Number.NaN, -5, "99"]) {
      expect(mapProduto({ ...base, preco }, 0).PrecoProduto).toBe(0);
    }
  });

  it("Uuid numerico, vazio e com espacos", () => {
    expect(mapProduto({ ...base, id: 42 }, 0).Uuid).toBe("42");
    expect(mapProduto({ ...base }, 3).Uuid).toBe("4");
    expect(mapProduto({ ...base, id: "  " }, 0).Uuid).toBe("1");
  });

  it("colisao de Uuid ganha sufixo deterministico, primeiro intacto", () => {
    const out = normalizeCatalog([
      { ...base, id: "dup", nome: "A" },
      { ...base, id: "dup", nome: "B" },
      { ...base, id: "dup", nome: "C" },
      { ...base, id: "outro", nome: "D" },
    ]);
    expect(out.map((p) => p.Uuid)).toEqual(["dup", "dup-2", "dup-3", "outro"]);
    expect(new Set(out.map((p) => p.Uuid)).size).toBe(4);
  });

  it("descarta inativo, sem estoque e sem titulo", () => {
    const out = normalizeCatalog([
      { ...base, id: "1" },
      { ...base, id: "2", em_estoque: false },
      { ...base, id: "3", Ativo: false },
      { ...base, id: "4", nome: "" },
    ]);
    expect(out.map((p) => p.Uuid)).toEqual(["1"]);
  });
});

describe("loadCatalog + servicos sobre db.json", () => {
  const db = {
    produtos: [
      { ...base, id: "a/b c", nome: "Perfume Natura" },
      { ...base, id: "p2", nome: "Batom Matte", categoria: "beleza" },
      { ...base, id: "p3", nome: "Panela de Pressao", categoria: "casa" },
    ],
  };

  it("carrega, cacheia e busca por id cru ou escapado", async () => {
    mockFetch(db);
    const all = await loadCatalog();
    expect(all).toHaveLength(3);
    expect(await loadCatalog()).toBe(all); // cache
    expect((await fetchProductBy("a/b c"))[0]?.TituloProduto).toBe("Perfume Natura");
    expect((await fetchProductBy(encodeURIComponent("a/b c")))[0]?.Uuid).toBe("a/b c");
    expect(await fetchProductBy("100%")).toEqual([]);
    expect(await fetchProductBy("inexistente")).toEqual([]);
  });

  it("categoria, titulo (alias), recomendados, randoms e contagem", async () => {
    mockFetch(db);
    expect(await fetchProductsByCategory("beleza", 1, 10)).toHaveLength(2);
    expect(await countProductsByCategory("beleza")).toBe(2);
    expect(await fetchProductsByTitle("cosmeticos", 1, 10)).toHaveLength(2);
    expect(await fetchProductsByTitle("beleza e cuidado pessoal", 1, 10)).toHaveLength(2);
    expect(await fetchProductsRecommendatedByCategory("casa")).toHaveLength(1);
    expect(await fetchProductsRandoms()).toHaveLength(3);
  });

  it("aceita array puro, resposta nao-ok e erro de rede como vazio honesto", async () => {
    mockFetch([{ ...base, id: "x" }]);
    expect(await loadCatalog()).toHaveLength(1);
    resetCatalogCache();
    mockFetch({ produtos: [{ ...base, id: "x" }] }, false);
    expect(await loadCatalog()).toEqual([]);
    resetCatalogCache();
    globalThis.fetch = (async () => {
      throw new Error("rede");
    }) as unknown as typeof fetch;
    expect(await loadCatalog()).toEqual([]);
    resetCatalogCache();
    mockFetch({ outra: true });
    expect(await loadCatalog()).toEqual([]);
  });

  it("monkey: falha transitoria nao cacheia vazio — proxima chamada tenta de novo", async () => {
    let calls = 0;
    globalThis.fetch = (async () => {
      calls++;
      if (calls === 1) throw new Error("rede");
      return { ok: true, json: async () => ({ produtos: [{ ...base, id: "x" }] }) };
    }) as unknown as typeof fetch;
    expect(await loadCatalog()).toEqual([]);
    expect(await loadCatalog()).toHaveLength(1);
    expect(calls).toBe(2);
  });

  it("paginate e shuffle nao mutam a entrada", () => {
    expect(paginate([1, 2, 3, 4], 2, 2)).toEqual([3, 4]);
    expect(paginate([1, 2], 0, 10)).toEqual([1, 2]);
    const input = [1, 2, 3];
    expect([...shuffle(input)].sort()).toEqual([1, 2, 3]);
    expect(input).toEqual([1, 2, 3]);
    expect(shuffle([])).toEqual([]);
  });
});
