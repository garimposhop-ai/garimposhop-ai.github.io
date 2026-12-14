import { describe, expect, it } from "vitest";
import { renderToString } from "preact-render-to-string";
import { LocationProvider } from "preact-iso";
import { CardProduct } from "./CardProduct";
import { CardBrand } from "./CardBrand";
import { CardPartner } from "./CardPartner";
import { DivOurService } from "./DivOurService";
import { Footer } from "./Footer";
import { Header } from "./Header";
import { HeaderLogo } from "./HeaderLogo";
import { HeaderSearchBar, searchRoute } from "./HeaderSearchBar";
import { HeaderShortcutList } from "./HeaderShortcuts";
import { HomeContainer } from "./HomeContainer";
import { Carousel, nextIndex, pickSlides } from "./Carousel";
import { Icon, Logo, LogoMark, PartnerBadge } from "./icons";
import { ProductGrid } from "../pages/Products/ProductGrid";
import { NotFound } from "../pages/_404";
import { InternalServerError } from "../pages/_500";
import { Home } from "../pages/Home/index";
import { ViewProductView } from "../pages/Product/ViewProduct";
import { ListProdutosAfiliadosPorCategoriaRender } from "../pages/Products/ListProdutosAfiliadosPorCategoriaRender";
import { ListProdutosAfiliadosPorTituloRender } from "../pages/Products/ListProdutosAfiliadosPorTituloRender";
import type { ProdutoAfiliadoForDetail } from "../types/TypeProduct";
import { CATEGORIES } from "../categories";

// preact-iso LocationProvider le location/history do ambiente.
const g = globalThis as Record<string, unknown>;
g.location = new URL("https://garimposhop-ai.github.io/");
g.history = { pushState() {}, replaceState() {} };
g.addEventListener = () => {};
g.removeEventListener = () => {};

const detail = (over: Partial<ProdutoAfiliadoForDetail> = {}): ProdutoAfiliadoForDetail => ({
  Id: 1,
  Uuid: "a/b c",
  UserModelID: 0,
  TituloProduto: "Perfume Natura",
  DescricaoProduto: "Descricao",
  PrecoProduto: 99.9,
  LinkImagemProduto: "https://img.exemplo.com.br/p.jpg",
  LinkAfiliadoProduto: "https://s.shopee.com.br/abc",
  CategoriaProduto: "Beleza",
  CategoriaSlug: "beleza",
  IdOrigemPlataformaProduto: "shopee",
  Ativo: true,
  CreatedAt: "",
  UpdatedAt: "",
  Comissao: 0,
  ...over,
});

describe("CardProduct", () => {
  it("preco valido, rota com Uuid escapado", () => {
    const html = renderToString(
      <CardProduct id="a/b c" title="Perfume" description="Beleza" categorySlug="beleza" price={10} image="x.jpg" />,
    );
    expect(html).toContain("/view-product/a%2Fb%20c");
    expect(html).toContain("10,00");
  });

  it.each([0, Number.NaN, undefined])("preco %s mostra estado honesto, nao R$ 0,00", (price) => {
    const html = renderToString(
      <CardProduct id="1" title="Perfume" description="Beleza" price={price} image="x.jpg" />,
    );
    expect(html).toContain("Preço indisponível");
    expect(html).not.toContain("0,00");
  });
});

describe("ViewProductView (link afiliado e preco)", () => {
  const view = (p: ProdutoAfiliadoForDetail | undefined, loading = false, rec = []) =>
    renderToString(
      <LocationProvider>
        <ViewProductView loading={loading} product={p} recommended={rec} />
      </LocationProvider>,
    );

  it("https valido vira href sponsored; preco formatado", () => {
    const html = view(detail());
    expect(html).toContain('href="https://s.shopee.com.br/abc"');
    expect(html).toContain("sponsored");
    expect(html).toContain("99,90");
  });

  it.each(["javascript:alert(1)", "http://loja.com.br", "lixo", ""])(
    "link %s nao vira href clicavel",
    (link) => {
      const html = view(detail({ LinkAfiliadoProduto: link }));
      expect(html).not.toContain("javascript:");
      expect(html).toContain("Link da loja indisponível");
      expect(html).not.toContain("Ir para a loja parceira</a>");
    },
  );

  it("preco 0/NaN nao exibe R$ 0,00", () => {
    for (const preco of [0, Number.NaN]) {
      const html = view(detail({ PrecoProduto: preco }));
      expect(html).toContain("Preço indisponível");
      expect(html).not.toContain("0,00");
    }
  });

  it("loading, nao encontrado e recomendados", () => {
    expect(view(undefined, true)).toContain("Carregando produto");
    expect(view(undefined)).toContain("Produto não encontrado");
    const rec = [detail({ Uuid: "r1", TituloProduto: "Batom" })];
    expect(view(detail(), false, rec as never)).toContain("Você também pode gostar");
    expect(view(detail({ DescricaoProduto: "", IdOrigemPlataformaProduto: "outra" }))).toContain("Perfume Natura");
  });
});

describe("404/500 pt-BR com saida", () => {
  it("404 tem home e categorias", () => {
    const html = renderToString(<NotFound />);
    expect(html).toContain("Página não encontrada");
    expect(html).toContain('href="/"');
    expect(html).toContain('href="/products/beleza"');
    expect(html).not.toContain("Not Found");
  });
  it("500 tem saida", () => {
    const html = renderToString(<InternalServerError />);
    expect(html).toContain("Algo deu errado");
    expect(html).toContain('href="/"');
  });
});

describe("header: logo sem texto ao lado da busca, faixa de categorias", () => {
  it("HeaderLogo e so a marca grafica", () => {
    const html = renderToString(<HeaderLogo />);
    expect(html).toContain("gs-header-logo");
    expect(html).not.toContain(">Garimpo");
  });

  it("Header completo renderiza busca, atalhos e sociais", () => {
    const html = renderToString(
      <LocationProvider>
        <Header />
      </LocationProvider>,
    );
    expect(html).toContain("gs-search-input");
    expect(html).toContain('href="/products/beleza"');
    expect(html).toContain("garimposhop_ai");
    // logo antes da busca na mesma linha
    expect(html.indexOf("gs-header-logo")).toBeLessThan(html.indexOf("gs-search"));
  });

  it("faixa de categorias focavel com links arrastaveis desligados", () => {
    const html = renderToString(<HeaderShortcutList />);
    expect(html).toContain("gs-shortcuts");
    expect(html).toContain('tabindex="0"');
    expect(html).toContain('draggable="false"');
    // Cada categoria do menu aponta para sua listagem filtrada.
    for (const cat of CATEGORIES) {
      expect(html).toContain(`href="/products/${cat.slug}"`);
    }
    expect(html.match(/class="gs-shortcut"/g)).toHaveLength(CATEGORIES.length);
  });

  it("searchRoute: categoria combina, fora busca geral, vazio nao navega", () => {
    expect(searchRoute("/products/beleza", "perfume")).toBe("/products/beleza?q=perfume");
    expect(searchRoute("/", "beleza e cuidado pessoal")).toBe(
      "/products/q/beleza%20e%20cuidado%20pessoal",
    );
    expect(searchRoute("/products/q/x", "y")).toBe("/products/q/y");
    expect(searchRoute("/", "   ")).toBeNull();
    const html = renderToString(
      <LocationProvider>
        <HeaderSearchBar />
      </LocationProvider>,
    );
    expect(html).toContain("Buscar ofertas");
  });
});

describe("demais componentes", () => {
  it("cards, servicos, footer, icones e badges", () => {
    expect(renderToString(<CardBrand brand="Apple" route="/products/q/Apple" />)).toContain("Apple");
    expect(renderToString(<CardPartner partner="shopee" />)).toContain("Shopee");
    expect(renderToString(<CardPartner partner="desconhecido" />)).not.toContain("Shopee");
    expect(renderToString(<DivOurService icon="busca" title="T" text="X" />)).toContain("T");
    expect(renderToString(<Footer />)).toContain("Garimpo Shop AI");
    expect(renderToString(<Icon name="beleza" />)).toContain("<svg");
    expect(renderToString(<Icon name="inexistente" size={10} />)).toContain("<svg");
    expect(renderToString(<LogoMark />)).toContain("Garimpo Shop AI");
    expect(renderToString(<Logo />)).toContain("@garimposhop_ai");
    expect(renderToString(<Logo compact tagline={false} />)).not.toContain("@garimposhop_ai");
    expect(renderToString(<PartnerBadge partner="awin" />)).toContain("Awin");
    expect(renderToString(<PartnerBadge partner="x" />)).toBe("");
  });

  it("ProductGrid e Home (estado inicial)", () => {
    const grid = renderToString(<ProductGrid products={[detail()]} />);
    expect(grid).toContain("Perfume Natura");
    expect(grid).toContain("/view-product/a%2Fb%20c");
    const home = renderToString(
      <LocationProvider>
        <Home />
      </LocationProvider>,
    );
    expect(home).toContain("Nossos destaques");
    expect(renderToString(<HomeContainer />)).toContain("Carregando ofertas");
  });

  it("listagens renderizam cabecalho/loading inicial", () => {
    const cat = renderToString(
      <LocationProvider>
        <ListProdutosAfiliadosPorCategoriaRender category="beleza" />
      </LocationProvider>,
    );
    expect(cat).toContain("Beleza");
    const title = renderToString(
      <LocationProvider>
        <ListProdutosAfiliadosPorTituloRender title_like="cosmeticos" />
      </LocationProvider>,
    );
    expect(title).toContain("cosmeticos");
    const bad = renderToString(
      <LocationProvider>
        <ListProdutosAfiliadosPorTituloRender title_like="100%" />
      </LocationProvider>,
    );
    expect(bad).toContain("100%");
  });

  it("Carousel sem slides nao renderiza; pickSlides/nextIndex puros", () => {
    expect(renderToString(<Carousel />)).toBe("");
    const all = [
      { CategoriaSlug: "beleza", id: 1 },
      { CategoriaSlug: "beleza", id: 2 },
      { CategoriaSlug: "casa", id: 3 },
      { CategoriaSlug: "pet", id: 4 },
    ];
    expect(pickSlides(all, 3).map((p) => p.id)).toEqual([1, 3, 4]);
    expect(pickSlides(all, 10)).toHaveLength(4);
    expect(pickSlides([], 5)).toEqual([]);
    expect(nextIndex(0, -1, 5)).toBe(4);
    expect(nextIndex(4, 1, 5)).toBe(0);
    expect(nextIndex(0, 1, 0)).toBe(0);
  });
});

import { CarouselView } from "./Carousel";
import { HomeContainerView } from "./HomeContainer";
import { CategoryListView } from "../pages/Products/ListProdutosAfiliadosPorCategoriaRender";
import { TitleListView } from "../pages/Products/ListProdutosAfiliadosPorTituloRender";
import * as componentsIndex from "./index";
import { App, prerender } from "../index";

describe("views apresentacionais", () => {
  const noop = () => {};
  it("CarouselView com slides, preco invalido e pausado", () => {
    const slides = [
      detail({ Uuid: "s 1", PrecoProduto: 0 }),
      detail({ Uuid: "s2", TituloProduto: "Batom", CategoriaSlug: "beleza" }),
    ];
    const html = renderToString(
      <CarouselView slides={slides} index={0} pausedByUser onGo={noop} onTogglePause={noop} onTransientPause={noop} />,
    );
    expect(html).toContain("Preço indisponível");
    expect(html).toContain("/view-product/s%201");
    expect(html).toContain("Retomar rotação automática");
    expect(html).toContain("1 / 2");
    const html2 = renderToString(
      <CarouselView slides={slides} index={5} pausedByUser={false} onGo={noop} onTogglePause={noop} onTransientPause={noop} />,
    );
    expect(html2).toContain("Pausar rotação automática");
    expect(
      renderToString(
        <CarouselView slides={[]} index={0} pausedByUser={false} onGo={noop} onTogglePause={noop} onTransientPause={noop} />,
      ),
    ).toBe("");
  });

  it("HomeContainerView carregando/vazio/cheio", () => {
    expect(renderToString(<HomeContainerView products={[]} loading />)).toContain("Carregando ofertas");
    expect(renderToString(<HomeContainerView products={[]} loading={false} />)).toContain("Nenhuma oferta publicada");
    const many = Array.from({ length: 6 }, (_, i) => detail({ Uuid: `u${i}`, TituloProduto: `Produto ${i}` }));
    const html = renderToString(<HomeContainerView products={many} loading={false} />);
    expect(html).toContain("Os favoritos");
    expect(html).toContain("Produto 5");
  });

  it("CategoryListView e TitleListView estados", () => {
    const wrap = (node: unknown) =>
      renderToString(<LocationProvider>{node as never}</LocationProvider>);
    expect(wrap(<CategoryListView category="beleza" query="" products={[]} loading />)).toContain("Carregando produtos");
    expect(wrap(<CategoryListView category="beleza" query="x" products={[]} loading={false} />)).toContain("Nenhuma oferta de Beleza");
    const one = wrap(<CategoryListView category="beleza" query="" products={[detail()]} loading={false} />);
    expect(one).toContain("1 oferta encontrada");
    const two = wrap(
      <CategoryListView category="desconhecida" query="" products={[detail(), detail({ Uuid: "z" })]} loading={false} />,
    );
    expect(two).toContain("2 ofertas encontradas");
    expect(wrap(<TitleListView term="perfume" products={[]} loading />)).toContain("Carregando produtos");
    expect(wrap(<TitleListView term="perfume" products={[]} loading={false} />)).toContain("Nenhuma oferta encontrada");
    expect(wrap(<TitleListView term="perfume" products={[detail()]} loading={false} />)).toContain("Perfume Natura");
  });

  it("App renderiza home+footer e prerender gera HTML", async () => {
    expect(Object.keys(componentsIndex).sort()).toEqual(["Carousel", "Header", "HomeContainer", "CardProduct"].sort());
    const html = renderToString(<App />);
    expect(html).toContain("gs-footer");
    const pre = await prerender({});
    expect(JSON.stringify(pre)).toContain("gs-footer");
  });
});

describe("CarouselView handlers (pausa transitoria e navegacao)", () => {
  it("hover/foco pausam e retomam; botoes e dots chamam onGo/onTogglePause", () => {
    const calls: unknown[] = [];
    const slides = [detail({ Uuid: "s1" }), detail({ Uuid: "s2", TituloProduto: "Batom" })];
    // Chama a view como funcao e dispara os handlers do VNode: sem DOM,
    // sem timer (autoplay e do wrapper Carousel, fora daqui).
    const vnode = CarouselView({
      slides,
      index: 0,
      pausedByUser: false,
      onGo: (n: number) => calls.push(["go", n]),
      onTogglePause: () => calls.push(["toggle"]),
      onTransientPause: (p: boolean) => calls.push(["transient", p]),
    }) as { props: Record<string, unknown> };
    const nodes: Array<Record<string, unknown>> = [];
    const walk = (node: unknown): void => {
      if (!node || typeof node !== "object") return;
      if (Array.isArray(node)) return node.forEach(walk);
      const props = (node as { props?: Record<string, unknown> }).props;
      if (!props) return;
      nodes.push(props);
      walk(props.children);
    };
    walk(vnode);
    const section = nodes.find((p) => p["aria-roledescription"] === "carrossel")!;
    (section.onMouseEnter as () => void)();
    (section.onMouseLeave as () => void)();
    (section.onFocusIn as () => void)();
    const focusOut = section.onFocusOut as (e: unknown) => void;
    // Foco ainda dentro da secao: nao retoma. Foco saiu: retoma.
    focusOut({ currentTarget: { contains: () => true }, relatedTarget: {} });
    focusOut({ currentTarget: { contains: () => false }, relatedTarget: null });
    const byLabel = (label: string) => nodes.find((p) => p["aria-label"] === label)!;
    (byLabel("Slide anterior").onClick as () => void)();
    (byLabel("Próximo slide").onClick as () => void)();
    (byLabel("Pausar rotação automática").onClick as () => void)();
    const dot = nodes.find(
      (p) => typeof p["aria-label"] === "string" && (p["aria-label"] as string).startsWith("Ir para o slide 2"),
    )!;
    (dot.onClick as () => void)();
    expect(calls).toEqual([
      ["transient", true],
      ["transient", false],
      ["transient", true],
      ["transient", false],
      ["go", -1],
      ["go", 1],
      ["toggle"],
      ["go", 1],
    ]);
  });
});
