export function CategoryListView({
  category,
  query,
  products,
  loading,
}: {
  category: string;
  query: string;
  products: ProdutoAfiliadoForList[];
  loading: boolean;
}) {
  const cat = resolveCategory(category);
  const label = cat?.label ?? categoryLabel(category);
  return (
    <>
      <Header />
      <div class="gs-container gs-main">
        <h1>
          <Icon name={cat?.slug ?? "geral"} size={28} /> {label}
        </h1>
        {query && (
          <p>
            Busca dentro de {label}: <strong>“{query}”</strong>{" "}
            <a href={`/products/${safeEncodeURIComponent(cat?.slug ?? category)}`}>limpar busca</a>
          </p>
        )}
        {loading ? (
          <p>Carregando produtos...</p>
        ) : products.length === 0 ? (
          <div class="gs-empty" role="status">
            <p>
              Nenhuma oferta de {label}
              {query ? ` para “${query}”` : ""} no catálogo de hoje.
            </p>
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
import { useLocation } from "preact-iso";
import { Header } from "../../components/Header";
import { Icon } from "../../components/icons";
import { ProductGrid } from "./ProductGrid";
import { categoryLabel, resolveCategory } from "../../categories";
import { safeEncodeURIComponent } from "../../product";
import { fetchProductsByCategory } from "../../services/ServiceProdutosAfiliadosByCategory";
import type { ProdutoAfiliadoForList } from "../../types/TypeProduct";

export function ListProdutosAfiliadosPorCategoriaRender({
  category,
}: {
  category: string;
}) {
  const { url } = useLocation();
  const query = new URLSearchParams(url.split("?")[1] ?? "").get("q") ?? "";
  const [products, setProducts] = useState<ProdutoAfiliadoForList[]>([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    let alive = true;
    setLoading(true);
    fetchProductsByCategory(category, 1, 200, query)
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
  }, [category, query]);

  return (
    <CategoryListView category={category} query={query} products={products} loading={loading} />
  );
}
