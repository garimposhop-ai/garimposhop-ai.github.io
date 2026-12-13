import { useEffect, useState } from "preact/hooks";
import { Carousel } from "./Carousel";
import { CardProduct } from "./CardProduct";
import { CardPartner } from "./CardPartner";
import { CardBrand } from "./CardBrand";
import { DivOurService } from "./DivOurService";
import { Icon } from "./icons";
import { fetchProductsRandoms } from "../services/ServiceProdutosAfiliadosRandomized";
import type { ProdutoAfiliadoForList } from "../types/TypeProduct";

export function HomeContainerView({
  products,
  loading,
}: {
  products: ProdutoAfiliadoForList[];
  loading: boolean;
}) {
  const firstPart = products.slice(0, 3);
  const secondPart = products.slice(3, 6);

  return (
    <div class="gs-container gs-main">
      <Carousel />

      <section class="gs-section" aria-labelledby="destaques">
        <h2 id="destaques">Nossos destaques</h2>
        <p class="gs-lead">
          Ofertas selecionadas de todas as categorias, direto das lojas parceiras.
        </p>
        {loading ? (
          <p>Carregando ofertas...</p>
        ) : firstPart.length === 0 ? (
          <div class="gs-empty">Nenhuma oferta publicada no momento. Volte em breve.</div>
        ) : (
          <div class="gs-grid">
            {firstPart.map((p) => (
              <CardProduct
                key={p.Uuid}
                id={p.Uuid}
                title={p.TituloProduto}
                description={p.CategoriaProduto}
                categorySlug={p.CategoriaSlug}
                price={p.PrecoProduto}
                image={p.LinkImagemProduto}
              />
            ))}
          </div>
        )}
      </section>

      {secondPart.length > 0 && (
        <section class="gs-section" aria-labelledby="favoritos">
          <h2 id="favoritos">Os favoritos</h2>
          <p class="gs-lead">Produtos em destaque no catálogo de hoje.</p>
          <div class="gs-grid">
            {secondPart.map((p) => (
              <CardProduct
                key={p.Uuid}
                id={p.Uuid}
                title={p.TituloProduto}
                description={p.CategoriaProduto}
                categorySlug={p.CategoriaSlug}
                price={p.PrecoProduto}
                image={p.LinkImagemProduto}
              />
            ))}
          </div>
        </section>
      )}

      <section class="gs-section" aria-labelledby="marcas">
        <h2 id="marcas">Produtos de grandes marcas</h2>
        <p class="gs-lead">Busque ofertas Apple, Motorola e Samsung no catálogo.</p>
        <div class="gs-brands">
          <CardBrand brand="Apple" route="/products/q/Apple" />
          <CardBrand brand="Motorola" route="/products/q/Motorola" />
          <CardBrand brand="Samsung" route="/products/q/Samsung" />
        </div>
      </section>

      <section class="gs-section" aria-labelledby="parceiros">
        <h2 id="parceiros">
          <Icon name="escudo" size={24} /> Somos afiliados de grandes lojas
        </h2>
        <p class="gs-lead">
          Reunimos ofertas de e-commerces reconhecidos e confiáveis, para que você
          encontre tudo em um só lugar. Ao clicar em nossos links, você é direcionado
          diretamente para as lojas parceiras, garantindo segurança e praticidade na
          sua compra.
        </p>
        <div class="gs-partners">
          <CardPartner partner="shopee" />
          <CardPartner partner="lomadee" />
          <CardPartner partner="awin" />
        </div>
      </section>

      <section class="gs-section" aria-labelledby="servicos">
        <h2 id="servicos">O que oferecemos</h2>
        <div class="gs-services">
          <DivOurService icon="busca" title="Variedade em um só lugar" text="Compare ofertas de diversas lojas online confiáveis, reunidas em um só espaço." />
          <DivOurService icon="escudo" title="Privacidade garantida" text="Navegue sem cookies de rastreamento ou coleta invasiva de dados." />
          <DivOurService icon="sino" title="Sem spam" text="Mostramos apenas ofertas relevantes, sem excesso de mensagens ou e-mails indesejados." />
          <DivOurService icon="lua" title="Modo escuro disponível" text="Experiência confortável para os olhos, com design moderno e acessível." />
          <DivOurService icon="proibido" title="Sem anúncios invasivos" text="Ambiente limpo e focado apenas nos produtos que você procura." />
          <DivOurService icon="sino" title="Sem pop-ups ou notificações" text="Navegue sem interrupções, com total tranquilidade." />
        </div>
      </section>
    </div>
  );
}

export function HomeContainer() {
  const [products, setProducts] = useState<ProdutoAfiliadoForList[]>([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    let alive = true;
    fetchProductsRandoms()
      .then((data) => {
        if (alive) setProducts(data);
      })
      .catch(() => {
        if (alive) setProducts([]);
      })
      .finally(() => {
        if (alive) setLoading(false);
      });
    return () => {
      alive = false;
    };
  }, []);

  return <HomeContainerView products={products} loading={loading} />;
}
