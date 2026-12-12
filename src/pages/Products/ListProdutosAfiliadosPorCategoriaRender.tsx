import { useEffect, useState } from "preact/hooks";
import { Link } from "preact-router/match";
import { fetchProductsByCategory } from "../../services/ServiceProdutosAfiliadosByCategory";
import { Header } from "../../components/Header";
import { ProdutoAfiliadoForList } from "../../types/TypeProduct";

type CategoryParameter = {
  category: string;
};

export function ListProdutosAfiliadosPorCategoriaRender({
  category,
}: CategoryParameter) {
  let [category_prop, setCategory] = useState(category);
  let [products, setProducts] = useState<ProdutoAfiliadoForList[]>([]);
  const [loading, setLoading] = useState(true);
  let [page, setPage] = useState(1);
  let [size, setSize] = useState(10);

  /*
    o useEffect já observa page e dispara o load sempre que ele muda.
    */
  useEffect(() => {
    async function load() {
      setLoading(true);
      try {
        let data = await fetchProductsByCategory(category, page, size);
        setProducts((prev) => [...prev, ...data]);
      } catch (error) {
        console.log(error);
      } finally {
        setLoading(false);
      }
    }
    load();
  }, [page, size, category]);

  /* QUANDO A CATEGORIA MUDAR, RESETA LISTA E PAGINAÇAO */
  useEffect(() => {
    setProducts([]);
    setPage(1);
  }, [category]);

  /* SCROLL INFINITO, E CARREGAMENTO DE PRODUTOS VIA PAGINACAO */
  useEffect(() => {
    function handleScrollPage() {
if (typeof window !== "undefined") {
      const nearBottomPage =
        window.innerHeight + window.scrollY >= document.body.offsetHeight - 200;
      if (nearBottomPage && !loading) {
        // usa forma funcional para garantir incremento correto
        setPage((prev) => prev + 1); // incrementa
      }
    }
  }
if (typeof window !== "undefined") {
    window.addEventListener("scroll", handleScrollPage);
    return () => removeEventListener("scroll", handleScrollPage);
}
  }, [loading]);

  return (
    <div class="container container-fluid">
      {/* Header global com menu e busca */}
      <Header />

      <div class="">
        <div class="container-fluid">
          <div class="col-12 col-md-12 col-sm-12">
            <div class="row">
              {category != undefined && category != "" && (
                <h2>{category}</h2>

                /*<p>Filtro por categoria: {category}</p>
                 */
              )}

              {/* GRID DE CARDS */}
              <div class="container mt-4">
                <div class="row">
                  {products.map((product) => (
                    <div class="col-12 col-md-4 mb-3">
                      <div class="card h-100">
                        {/* Imagem do produto */}
                        <img
                          src={product.LinkImagemProduto}
                          class="card-img-top"
                          alt={product.TituloProduto}
                          style={{ objectFit: "cover", height: "220px" }}
                        />
                        <div class="card-body d-flex flex-column">
                          {/* Título */}
                          <h5 class="card-title text-truncate">
                            {product.TituloProduto}
                          </h5>

                          {/* Categoria */}
                          <p class="text-muted mb-2">
                            <small>{product.CategoriaProduto}</small>
                          </p>

                          {/* Preço */}
                          <p class="card-text fs-5 fw-bold text-success mb-3">
                            R$ {product.PrecoProduto.toFixed(2)}
                          </p>

                          {/* Botão de ação */}
                          <Link
                            href={`/view-product/${product.Uuid}`}
                            class="btn btn-primary mt-auto"
                          >
                            Ver detalhes
                          </Link>
                        </div>
                      </div>
                    </div>
                  ))}
                </div>
              </div>
              {/* GRID DE CARDS */}

              {loading && <p>Carregando mais produtos...</p>}
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
