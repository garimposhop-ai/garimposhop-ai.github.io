export function TitleListView({
  term,
  products,
  loading,
}: {
  term: string;
  products: ProdutoAfiliadoForList[];
  loading: boolean;
}) {
  return (
    <>
      <Header />
      <div class="gs-container gs-main">
        <h1>Você buscou por: {term}</h1>
        {loading ? (
          <p>Carregando produtos...</p>
        ) : products.length === 0 ? (
          <div class="gs-empty" role="status">
            <p>Nenhuma oferta encontrada para “{term}” no catálogo de hoje.</p>
            <p>
              <a href="/">Ver todas as ofertas</a>
            </p>
          </div>
        ) : (
          <>
            <p>
              {products.length} {products.length === 1 ? "oferta encontrada" : "ofertas encontradas"}
            </p>
            <ProductGrid products={products} />
          </>
        )}
      </div>
    </>
  );
}

import { useEffect, useState } from "preact/hooks";
import { Header } from "../../components/Header";
import { ProductGrid } from "./ProductGrid";
import { fetchProductsByTitle } from "../../services/ServiceProdutosAfiliadosByTitle";
import type { ProdutoAfiliadoForList } from "../../types/TypeProduct";

export function ListProdutosAfiliadosPorTituloRender({
  title_like,
}: {
  title_like: string;
}) {
  const term = (() => {
    try {
      return decodeURIComponent(title_like);
    } catch {
      return title_like;
    }
  })();
  const [products, setProducts] = useState<ProdutoAfiliadoForList[]>([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    let alive = true;
    setLoading(true);
    fetchProductsByTitle(term, 1, 200)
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
  }, [term]);

  return <TitleListView term={term} products={products} loading={loading} />;
}
