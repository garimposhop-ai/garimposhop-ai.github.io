import { describe, expect, it } from "vitest";
import {
  deriveCategory,
  filterProducts,
  resolveCategory,
} from "./categories";

// Titulos reais do db.json servido em 2026-12-12 (categoria "geral").
const REAL_TITLES: Array<[string, string]> = [
  ["Tênis masculino, tenis cano baixo masculino, tênis sola baixa", "vestuario"],
  ["sling alça para bolsa alça para bolsa transversal alça corrente para bolsa", "vestuario"],
  ["Relogio masculino LIGE relógio esportivo relógio de quartzo", "joias-relogios"],
  ["Tapete Air Fryer Anti Aderente De Silicone Para Air Fryers", "casa"],
  ["Celular Nokia 150 4G Celular De Botão Celular Para Idoso", "celulares"],
  ["Perfume Natura Homem Sagaz Perfume masculino", "beleza"],
  ["Air Fryer 6.5L / Forno Elétrico 3 em 1 Fritadeira Elétrica", "eletrodomesticos"],
  ["Caminhão Cegonheiro com 4 Carrinhos pick-up Brinquedo infantil", "brinquedos"],
  ["Jogo de Panelas 5 pçs Color + Panela de Pressão 4,5 Litros", "casa"],
  ["Bolsa de crochê /bolsa de crochê moderno/bolsa moda", "vestuario"],
];

describe("deriveCategory com categoria generica do db.json", () => {
  it.each(REAL_TITLES)("deriva %s -> %s", (title, slug) => {
    expect(deriveCategory("geral", title)?.slug).toBe(slug);
    expect(deriveCategory("tech", title)?.slug).toBe(slug);
  });

  it("respeita categoria especifica do db.json", () => {
    expect(deriveCategory("Beleza e Cuidado Pessoal", "qualquer")?.slug).toBe("beleza");
  });

  it("nao inventa categoria quando nada casa", () => {
    expect(deriveCategory("geral", "Produto misterioso xyz")).toBeNull();
  });
});

describe("resolveCategory (rotas antigas e slugs)", () => {
  it("aceita nome longo antigo, slug e label", () => {
    expect(resolveCategory("Beleza e Cuidado Pessoal")?.slug).toBe("beleza");
    expect(resolveCategory("beleza")?.slug).toBe("beleza");
    expect(resolveCategory("Calçados, Roupas e Bolsas")?.slug).toBe("vestuario");
    expect(resolveCategory("Joias e Relógios")?.slug).toBe("joias-relogios");
    expect(resolveCategory("Pet Shop")?.slug).toBe("pet");
  });

  it("alias legado com virgula resolve tambem como slug com hifens", () => {
    // QA 2026-12-12: rotas legadas retornavam vazio porque a
    // normalizacao nao removia a virgula do alias guardado.
    expect(resolveCategory("calcados-roupas-e-bolsas")?.slug).toBe("vestuario");
    expect(resolveCategory("casa-moveis-e-decoracao")?.slug).toBe("casa");
    expect(resolveCategory("eletronicos-audio-e-video")?.slug).toBe("eletronicos");
    expect(resolveCategory("Calçados, Roupas e Bolsas")?.slug).toBe("vestuario");
    expect(resolveCategory("Casa, Móveis e Decoração")?.slug).toBe("casa");
  });

  it("categoria generica nao resolve", () => {
    expect(resolveCategory("geral")).toBeNull();
    expect(resolveCategory("")).toBeNull();
  });
});

describe("filterProducts categoria + busca combinadas", () => {
  const products = REAL_TITLES.map(([title], i) => {
    const cat = deriveCategory("geral", title);
    return {
      TituloProduto: title,
      CategoriaProduto: cat?.label ?? "Geral",
      CategoriaSlug: cat?.slug ?? "geral",
      id: i,
    };
  });

  it("filtra por categoria derivada", () => {
    expect(filterProducts(products, { category: "vestuario" })).toHaveLength(3);
    expect(filterProducts(products, { category: "Casa, Móveis e Decoração" })).toHaveLength(2);
    expect(filterProducts(products, { category: "casa-moveis-e-decoracao" })).toHaveLength(2);
    expect(filterProducts(products, { category: "calcados-roupas-e-bolsas" })).toHaveLength(3);
  });

  it("categoria sem produto retorna vazio (estado vazio honesto)", () => {
    expect(filterProducts(products, { category: "agro" })).toHaveLength(0);
  });

  it("busca dentro da categoria, sem acento", () => {
    expect(
      filterProducts(products, { category: "vestuario", query: "bolsa" }),
    ).toHaveLength(2);
    expect(
      filterProducts(products, { category: "casa", query: "bolsa" }),
    ).toHaveLength(0);
    expect(filterProducts(products, { query: "relogio" })).toHaveLength(1);
  });
});

import { categoryLabel, normalizeText, slugify } from "./categories";

describe("busca por alias de categoria", () => {
  const products = REAL_TITLES.map(([title], i) => {
    const cat = deriveCategory("geral", title);
    return {
      TituloProduto: title,
      CategoriaProduto: cat?.label ?? "Geral",
      CategoriaSlug: cat?.slug ?? "geral",
      id: i,
    };
  });

  it("alias retorna produtos da categoria mesmo sem o termo no titulo", () => {
    expect(filterProducts(products, { query: "cosmeticos" })).toHaveLength(1);
    expect(filterProducts(products, { query: "beleza e cuidado pessoal" })).toHaveLength(1);
    expect(filterProducts(products, { query: "perfumaria" })).toHaveLength(1);
    expect(filterProducts(products, { query: "moda" })).toHaveLength(3);
    expect(filterProducts(products, { query: "calcados" })).toHaveLength(3);
    expect(filterProducts(products, { query: "pet shop" })).toHaveLength(0);
    expect(filterProducts(products, { query: "casa, moveis e decoracao" })).toHaveLength(2);
  });

  it("utilitarios de texto", () => {
    expect(normalizeText("Ação %C3%A9")).toContain("acao");
    expect(normalizeText("100% solto")).toBe("100 solto");
    expect(slugify("Joias e Relógios")).toBe("joias-e-relogios");
    expect(categoryLabel("beleza")).toBe("Beleza");
    expect(categoryLabel("Categoria%20Nova")).toBe("Categoria Nova");
    expect(categoryLabel("100%")).toBe("100%");
    expect(resolveCategory("desconhecida-xyz")).toBeNull();
    expect(deriveCategory("categoria-especifica-desconhecida", "Perfume")).toBeNull();
    expect(filterProducts(products, { category: "desconhecida-xyz" })).toHaveLength(0);
    expect(filterProducts(products, {})).toHaveLength(products.length);
  });
});
