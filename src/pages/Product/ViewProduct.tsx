import { useEffect, useState } from "preact/hooks";
import { Header } from "../../components/Header";
import { Icon, PartnerBadge } from "../../components/icons";
import { ProductGrid } from "../Products/ProductGrid";
import { fetchProductBy } from "../../services/ServiceProdutoAfiliadoById";
import { fetchProductsRecommendatedByCategory } from "../../services/ServiceProdutosAfiliadosRecommendatedByCategory";
import type {
  ProdutoAfiliadoForDetail,
  ProdutoAfiliadoForList,
} from "../../types/TypeProduct";
import { priceLabel, safeEncodeURIComponent, safeHttpsUrl, safeProductImage } from "../../product";

export function ViewProductView({
  loading,
  product: p,
  recommended,
}: {
  loading: boolean;
  product: ProdutoAfiliadoForDetail | undefined;
  recommended: ProdutoAfiliadoForList[];
}) {
  // Link afiliado so vira href se https valido; senao, estado honesto
  // sem link clicavel (javascript:/http/invalido nunca renderiza).
  const affiliateUrl = p ? safeHttpsUrl(p.LinkAfiliadoProduto) : null;
  return (
    <>
      <Header />
      <div class="gs-container gs-main">
        {loading ? (
          <p>Carregando produto...</p>
        ) : !p ? (
          <div class="gs-empty" role="status">
            <p>Produto não encontrado no catálogo de hoje.</p>
            <p>
              <a href="/">Ver todas as ofertas</a>
            </p>
          </div>
        ) : (
          <>
            <article class="gs-product">
              <div class="gs-product-media">
                <img src={safeProductImage(p.LinkImagemProduto)} alt={`Foto do produto: ${p.TituloProduto}`} />
              </div>
              <div class="gs-product-info">
                <span class="gs-card-cat">
                  <Icon name={p.CategoriaSlug} size={18} />
                  {p.CategoriaSlug ? (
                    <a href={`/products/${safeEncodeURIComponent(p.CategoriaSlug)}`}>
                      {p.CategoriaProduto}
                    </a>
                  ) : (
                    <span>{p.CategoriaProduto}</span>
                  )}
                </span>
                <h1>{p.TituloProduto}</h1>
                {p.DescricaoProduto && <p>{p.DescricaoProduto}</p>}
                <p class="gs-price">{priceLabel(p.PrecoProduto)}</p>
                <p class="gs-slide-note">
                  Preço do catálogo Garimpo Shop AI — confira o valor final na loja parceira.
                </p>
                {affiliateUrl ? (
                  <a
                    href={affiliateUrl}
                    target="_blank"
                    rel="noopener noreferrer sponsored"
                    class="gs-btn"
                  >
                    Ir para a loja parceira
                  </a>
                ) : (
                  <span class="gs-btn" aria-disabled="true">
                    Link da loja indisponível no momento
                  </span>
                )}
                {["shopee", "lomadee", "awin"].includes(
                  p.IdOrigemPlataformaProduto.toLowerCase(),
                ) && <PartnerBadge partner={p.IdOrigemPlataformaProduto.toLowerCase()} />}
              </div>
            </article>

            {recommended.length > 0 && (
              <section class="gs-section" aria-labelledby="relacionados">
                <h2 id="relacionados">Você também pode gostar</h2>
                <ProductGrid products={recommended} />
              </section>
            )}
          </>
        )}
      </div>
    </>
  );
}

export function ViewProduct({ id }: { id: string }) {
  const [product, setProduct] = useState<ProdutoAfiliadoForDetail[]>([]);
  const [recommended, setRecommended] = useState<ProdutoAfiliadoForList[]>([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    let alive = true;
    setLoading(true);
    fetchProductBy(id)
      .then(async (found) => {
        if (!alive) return;
        setProduct(found);
        const cat = found[0]?.CategoriaSlug ?? "";
        if (cat) {
          const recs = await fetchProductsRecommendatedByCategory(cat);
          if (alive) setRecommended(recs.filter((r) => r.Uuid !== id).slice(0, 3));
        }
      })
      .catch(() => {
        if (alive) setProduct([]);
      })
      .finally(() => {
        if (alive) setLoading(false);
      });
    return () => {
      alive = false;
    };
  }, [id]);

  return (
    <ViewProductView loading={loading} product={product[0]} recommended={recommended} />
  );
}
