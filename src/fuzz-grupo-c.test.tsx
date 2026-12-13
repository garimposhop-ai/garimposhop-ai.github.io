// [GARIMPO SHOP] Fuzzy grupo C (front-end SPA), seed 20261213.
// Casos minimizados dos bugs provados pelo fuzz reproduzivel
// (6.571 casos: busca unicode/emoji/gigante/regex/alias, categoria/
// rota malformada/traversal/encode, preco/link/Uuid/imagem e db.json
// malformado simulado local). Invariantes: nunca crash/tela branca
// sem estado tratado, nunca link inseguro clicavel, nunca preco
// inventado/R$ 0,00 indevido, nunca vazar campo interno.
import { describe, expect, it } from "vitest";
import { renderToString } from "preact-render-to-string";
import { LocationProvider } from "preact-iso";
import { filterProducts, normalizeText } from "./categories";
import { priceLabel, productRoute, safeHttpsUrl } from "./product";
import { loadCatalog, normalizeCatalog, resetCatalogCache } from "./services/dbCatalog";
import { searchRoute } from "./components/HeaderSearchBar";
import { CardProduct } from "./components/CardProduct";
import { ViewProductView } from "./pages/Product/ViewProduct";
import { CategoryListView } from "./pages/Products/ListProdutosAfiliadosPorCategoriaRender";
import type { ProdutoAfiliadoForDetail } from "./types/TypeProduct";

const g = globalThis as Record<string, unknown>;
g.location = new URL("https://garimposhop-ai.github.io/");
g.history = { pushState() {}, replaceState() {} };
g.addEventListener = () => {};
g.removeEventListener = () => {};

const products = [
  { TituloProduto: "Perfume Natura 🔥", CategoriaProduto: "Beleza", CategoriaSlug: "beleza" },
  { TituloProduto: "Tênis corrida", CategoriaProduto: "Vestuário", CategoriaSlug: "vestuario" },
  { TituloProduto: "Panela 100% aco", CategoriaProduto: "Casa", CategoriaSlug: "casa" },
];
const base = {
  nome: "Perfume",
  categoria: "beleza",
  preco: 10,
  imagem: "https://img.exemplo.com.br/p.jpg",
  link_afiliado: "https://loja.exemplo.com.br/p",
  marketplace: "shopee",
};

describe("fuzz C: busca", () => {
  it.each(["...", "%", ".*", "+++", "../", "‮", "​"])(
    "busca sem termo %j nao devolve o catalogo inteiro",
    (q) => {
      expect(filterProducts(products, { query: q })).toEqual([]);
    },
  );

  it("unicode/emoji/alias continuam buscando", () => {
    expect(filterProducts(products, { query: "🔥" })).toHaveLength(1);
    expect(filterProducts(products, { query: "cosmeticos" })).toHaveLength(1);
    expect(filterProducts(products, { query: "beleza e cuidado pessoal" })).toHaveLength(1);
    expect(filterProducts(products, { query: "ＴＥＮＩＳ" })).toHaveLength(1);
    expect(normalizeText("中文")).toBe("中文");
  });

  it("searchRoute nao lanca com surrogate solitario nem busca gigante", () => {
    expect(() => searchRoute("/", "a\uD800b")).not.toThrow();
    const giant = searchRoute("/", "a".repeat(100_000));
    expect(giant!.length).toBeLessThan(300);
    expect(searchRoute("/", "   ")).toBeNull();
  });
});

describe("fuzz C: categoria/rota", () => {
  it.each(["!!!", "🔥", "..", "../..", "%2e%2e"])(
    "categoria malformada %j nao casa com nada",
    (c) => {
      expect(filterProducts(products, { category: c })).toEqual([]);
    },
  );

  it("limpar busca escapa traversal da categoria", () => {
    const html = renderToString(
      <LocationProvider>
        <CategoryListView category="../../sobre" query="x" products={[]} loading={false} />
      </LocationProvider>,
    );
    expect(html).not.toContain('href="/products/../');
    expect(html).toContain("/products/%2E%2E%2F%2E%2E%2Fsobre");
  });

  it("productRoute escapa surrogate, ponto e traversal", () => {
    expect(() => productRoute("\uD800")).not.toThrow();
    expect(productRoute("..")).toBe("/view-product/%2E%2E");
    expect(productRoute("a/b")).toBe("/view-product/a%2Fb");
  });
});

describe("fuzz C: preco/link/imagem", () => {
  it.each([0.001, 0.0049, 5e-324, 1e21, 1e308])(
    "preco %s nao vira R$ 0,00 nem rotulo gigante",
    (p) => {
      expect(priceLabel(p)).not.toMatch(/R\$\s*0,00/);
      expect(priceLabel(p).length).toBeLessThan(60);
    },
  );

  it.each([
    "https://127.0.0.1/admin",
    "https://0.0.0.0/",
    "https://192.168.0.1/",
    "https://loja.localhost/p",
    "https://loja.internal/p",
  ])("link local/privado %s nao e clicavel", (l) => {
    expect(safeHttpsUrl(l)).toBeNull();
  });

  it("imagem insegura/vazia vira logo, nunca src hostil", () => {
    for (const image of ["javascript:alert(1)", "data:text/html,x", "", "http://img.exemplo.com.br/x.jpg"]) {
      const html = renderToString(
        <CardProduct id="1" title="Perfume" description="Beleza" price={10} image={image} />,
      );
      expect(html).toContain('src="/logo.svg"');
      expect(html).not.toContain("javascript:");
      expect(html).not.toContain('src=""');
    }
  });
});

describe("fuzz C: db.json malformado", () => {
  it("item null/string/numero nao derruba o catalogo", () => {
    const out = normalizeCatalog([null, "lixo", 42, [], { ...base, id: "ok" }] as never);
    expect(out.map((p) => p.Uuid)).toEqual(["ok"]);
  });

  it("loadCatalog com item null mantem os validos", async () => {
    resetCatalogCache();
    g.fetch = async () => ({
      ok: true,
      json: async () => ({ produtos: [null, { ...base, id: "ok" }] }),
    });
    expect((await loadCatalog()).map((p) => p.Uuid)).toEqual(["ok"]);
    resetCatalogCache();
    delete g.fetch;
  });

  it("colisao de Uuid com sufixo pre-existente continua unica", () => {
    const a = normalizeCatalog([
      { ...base, id: "dup", nome: "A" },
      { ...base, id: "dup", nome: "B" },
      { ...base, id: "dup-2", nome: "C" },
    ]);
    expect(a.map((p) => p.Uuid)).toEqual(["dup", "dup-3", "dup-2"]);
    const b = normalizeCatalog([
      { ...base, id: "dup-2", nome: "C" },
      { ...base, id: "dup", nome: "A" },
      { ...base, id: "dup", nome: "B" },
    ]);
    expect(new Set(b.map((p) => p.Uuid)).size).toBe(3);
  });

  it("titulo em branco cai; categoria hostil vira Geral/geral", () => {
    const out = normalizeCatalog([
      { ...base, id: "t", nome: "   " },
      { ...base, id: "c1", nome: "Produto xyz", categoria: "!!!" },
      { ...base, id: "c2", nome: "Produto xyz", categoria: "../../etc" },
      { ...base, id: "c3", nome: "Produto xyz", categoria: "javascript:alert(1)" },
    ]);
    expect(out.map((p) => p.Uuid)).toEqual(["c1", "c2", "c3"]);
    for (const p of out) {
      expect(p.CategoriaSlug).toBe("geral");
      expect(p.CategoriaProduto).toBe("Geral");
    }
  });

  it("detalhe hostil: sem src/href inseguro, sem vazar comissao", () => {
    const p: ProdutoAfiliadoForDetail = {
      Id: 1,
      Uuid: "x",
      UserModelID: 0,
      TituloProduto: "<script>alert(1)</script>",
      DescricaoProduto: "d",
      PrecoProduto: 0.001,
      LinkImagemProduto: "javascript:alert(1)",
      LinkAfiliadoProduto: "javascript:alert(1)",
      CategoriaProduto: "!!!",
      CategoriaSlug: "",
      IdOrigemPlataformaProduto: "shopee",
      Ativo: true,
      CreatedAt: "",
      UpdatedAt: "",
      Comissao: 12345,
    };
    const html = renderToString(
      <LocationProvider>
        <ViewProductView loading={false} product={p} recommended={[]} />
      </LocationProvider>,
    );
    expect(html).not.toContain("javascript:");
    expect(html).not.toContain("<script>alert");
    expect(html).not.toContain('href="/products/"');
    expect(html).not.toMatch(/R\$\s*0,00/);
    expect(html).not.toContain("12345");
    expect(html).toContain('src="/logo.svg"');
  });
});

describe("fuzz C: loop deterministico seed 20261213", () => {
  it("2.000 buscas/rotas geradas nunca lancam nem devolvem tudo sem termo", () => {
    let s = 20261213 >>> 0;
    const rnd = () => {
      s |= 0;
      s = (s + 0x6d2b79f5) | 0;
      let t = Math.imul(s ^ (s >>> 15), 1 | s);
      t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
      return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
    };
    const atoms = ["perfume", "🔥", ".*", "%", "../", "\uD800", "cosmeticos", "中文", "a".repeat(500), "<script>", "..", "ＴＥＮＩＳ"];
    for (let i = 0; i < 2000; i++) {
      const q = [atoms[Math.floor(rnd() * atoms.length)], atoms[Math.floor(rnd() * atoms.length)]].join(" ");
      const out = filterProducts(products, { query: q });
      if (q.trim() && !normalizeText(q)) expect(out).toEqual([]);
      expect(() => searchRoute("/", q)).not.toThrow();
      expect(() => productRoute(q)).not.toThrow();
    }
  });
});
