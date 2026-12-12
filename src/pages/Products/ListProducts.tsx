import { useEffect, useRef, useState } from "preact/hooks";
import { ProductServiceMock } from "../../services/ServiceProductMock";
import { Product } from "../../types/TypeProduct";
import { Link } from "preact-router/match";
import { Header } from "../../components/Header";

type ProductsProps = {
  query?: string;
  filterType?: string;
  filterValue?: string;
};

const PAGE_SIZE = 20;

export function ListProducts({
  query,
  filterType,
  filterValue,
}: ProductsProps) {
  const [allProducts, setAllProducts] = useState<Product[]>([]);
  const [visibleProducts, setVisibleProducts] = useState<Product[]>([]);
  const [page, setPage] = useState(0);
  const [hasMore, setHasMore] = useState(true);
  const [loading, setLoading] = useState(false);
  const sentinelRef = useRef<HTMLDivElement>(null);

  // (build)
  // durante o prerender/SSR o código roda em Node.js,
  // e lá não existe window nem document.
  // Por isso o trecho:
  if (typeof window !== "undefined") {    
    const params = new URLSearchParams(window.location.search);
    query = params.get("query") || "";
    filterType = params.get("filterType") || "";
    filterValue = params.get("filterValue") || "";
  }

  // Carrega produtos via Service
  useEffect(() => {
    const filtered = ProductServiceMock.getAll(query, filterType, filterValue);
    setAllProducts(filtered);
    setVisibleProducts(filtered.slice(0, PAGE_SIZE));
    setPage(1);
    setHasMore(filtered.length > PAGE_SIZE);
  }, [query, filterType, filterValue]);

  // Scroll infinito
  useEffect(() => {
    if (!hasMore || loading) return;
    const node = sentinelRef.current;
    if (!node) return;

    const observer = new IntersectionObserver(
      (entries) => {
        const [entry] = entries;
        if (entry.isIntersecting && !loading && hasMore) {
          setLoading(true);
          setTimeout(() => {
            const nextPageProducts = allProducts.slice(
              page * PAGE_SIZE,
              (page + 1) * PAGE_SIZE,
            );
            setVisibleProducts((prev) => [...prev, ...nextPageProducts]);
            setPage((prev) => prev + 1);
            setHasMore((page + 1) * PAGE_SIZE < allProducts.length);
            setLoading(false);
          }, 500);
        }
      },
      { rootMargin: "200px" },
    );

    observer.observe(node);
    return () => observer.disconnect();
  }, [page, hasMore, loading, allProducts]);

  return (
    <div class="container container-fluid">
      {/* Header global com menu e busca */}
      <Header />

      <div class="">
        <div class="container-fluid">
          <div class="col-12 col-md-12 col-sm-12">
            <div class="row">
              <h2>Lista de Produtos</h2>

              {filterType != undefined &&
                filterType != "" &&
                filterValue != undefined && (
                  <p>Filtro por categoria: {filterValue}</p>
                )}

              {query.length > 0 && <p>Busca por: {query}</p>}

              {/* GRID DE CARDS */}
              <div class="container mt-4">
                <div class="row">
                  {visibleProducts.map((p) => (
                    <div class="col-12 col-md-4 mb-3">
                      <div class="card h-100">
                        <div class="card-body">
                          <h5 class="card-title" key={p.id}>
                            {p.name}
                          </h5>
                          <p class="card-text">
                            <Link
                              href={`/view-product/${p.id}`}
                              style={{
                                textDecoration: "none",
                                color: "inherit",
                              }}
                            >
                              {p.name} <small>({p.category})</small>
                            </Link>
                          </p>
                        </div>
                      </div>
                    </div>
                  ))}
                </div>
              </div>
              {/* GRID DE CARDS */}

              <div ref={sentinelRef} style={{ height: 1 }} />
              {loading && <p>Carregando mais produtos...</p>}
              {!hasMore && <p>Você chegou ao final da lista.</p>}
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
