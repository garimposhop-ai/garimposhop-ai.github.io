import { useEffect, useState } from "preact/hooks";
import { Link } from "preact-router/match";
import { fetchProductsByTitle } from "../../services/ServiceProdutosAfiliadosByTitle";
import { Header } from "../../components/Header";
import { ProdutoAfiliadoForList } from "../../types/TypeProduct";

type TitleLikeParameter = {
  title_like: string;
};

export function ListProdutosAfiliadosPorTituloRender({
  title_like,
}: TitleLikeParameter) {
  let [title_prop, setTitle] = useState(title_like);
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
        console.log(title_like);
        let data = await fetchProductsByTitle(title_like, page, size);
        console.log(data);
        setProducts((prev) => [...prev, ...data]);
      } catch (error) {
        console.log(error);
      } finally {
        setLoading(false);
      }
    }
    load();
  }, [page, size, title_like]);

  /* QUANDO A CATEGORIA MUDAR, RESETA LISTA E PAGINAÇAO */
  useEffect(() => {
    setProducts([]);
    setPage(1);
  }, [title_like]);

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
              {title_like != undefined && title_like != "" && (
                <h2>Vocẽ buscou por: {title_like}</h2>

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
