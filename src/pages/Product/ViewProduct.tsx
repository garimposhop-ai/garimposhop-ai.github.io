import { useEffect, useState } from "preact/hooks";
import { ProductServiceMock } from "../../services/ServiceProductMock";
import { Product, ProdutoAfiliadoForDetail, ProdutoAfiliadoForList } from "../../types/TypeProduct";
import { Header } from "../../components/Header";
import { fetchProductBy } from "../../services/ServiceProdutoAfiliadoById";
import { fetchProductsRecommendatedByCategory } from "../../services/ServiceProdutosAfiliadosRecommendatedByCategory";
import { Link } from "preact-router/match";


type ProductDetailProps = {
  id: string; // id vem como string da rota
};

export function ViewProduct({ id }: ProductDetailProps) {
  let [product, setProduct] = useState<ProdutoAfiliadoForDetail[]>([]);
  let [products_recommendated, setProductsRecommendated] = useState<ProdutoAfiliadoForList[]>([]);

  useEffect(() => {
    async function load(id: string) {
      product = await fetchProductBy(id);
      console.log(product)
      setProduct(product);

      let cat = "";
      product.map((p) => {
        console.log(p)
        console.log(p.CategoriaProduto)
        cat = p.CategoriaProduto
      })
      console.log("categoria",cat)
      products_recommendated = await fetchProductsRecommendatedByCategory(cat);      
      console.log("products_recommendated",products_recommendated);
      setProductsRecommendated(products_recommendated)
    }

    load(id);
  }, [id]);
  
  if (!product) {
    return <p>Produto não encontrado.</p>;
  }

  return (
    <div class="container container-fluid">
      {/* Header global com menu e busca */}
      <Header />
      <div class="">
        <div class="container-fluid">
          <div class="col-12 col-md-12 col-sm-12">
            <div class="row">
              {product.map((p) => (
                <div class="container my-5">
                  <div class="row">
                    {/* Imagem do produto */}
                    <div class="col-md-6">
                      <div class="border rounded shadow-sm p-3 bg-white">
                        <img
                          src={p.LinkImagemProduto}
                          alt={p.TituloProduto}
                          class="img-fluid"
                          style={{ objectFit: "cover", maxHeight: "400px" }}
                        />
                      </div>
                    </div>
                    {/* Informações do produto */}
                    <div class="col-md-6 d-flex flex-column">
                      <h2 class="mb-3">{p.TituloProduto}</h2>
                      <p class="text-muted mb-2">
                        {" "}
                        Categoria:
                        <strong>{p.CategoriaProduto}</strong>
                      </p>
                      <p class="mb-3">{p.DescricaoProduto}</p>

                      {/* Preço destacado */}
                      <h3 class="text-success fw-bold mb-4">
                        {" "}
                        R$ {p.PrecoProduto.toFixed(2)}{" "}
                      </h3>

                      {/* Botão de ação */}
                      <a
                        href={p.LinkAfiliadoProduto}
                        target="_blank"
                        rel="noopener noreferrer"
                        class="btn btn-primary btn-lg mb-3"
                      >
                        {" "}
                        Ir para anunciante ↗️{" "}
                      </a>

                      {/* Informações adicionais */}
                      <div class="mt-3">
                        <small class="text-muted d-block">
                          UID:
                          {p.Uuid}
                        </small>
                        <small class="text-muted d-block">
                          {" "}
                          WID: {p.IdOrigemPlataformaProduto}
                        </small>

                        <small class="text-muted d-block">
                          {" "}
                          Comissão: {p.Comissao}%{" "}
                        </small>

                        <small class="text-muted d-block">
                          {" "}
                          Criado em:{" "}
                          {new Date(p.CreatedAt).toLocaleDateString()}
                        </small>

                        <small class="text-muted d-block">
                          {" "}
                          Atualizado em:{" "}
                          {new Date(p.UpdatedAt).toLocaleDateString()}
                        </small>
                      </div>
                    </div>
                  </div>
                </div>
              ))}
              ;
            </div>
          </div>
          <div class="col-12 col-md-12 col-sm-12">
            <div class="row">
              <h4 class="mb-3">Clientes que viram este produto também viram</h4>
              <div class="container mt-3">
                <div class="row">
                  {products_recommendated.map((pr)=>(
                    <div class="col-12 col-md-4 mb-3">
                      <div class="card h-100">
                        {/* Imagem do produto */}
                        <img
                          src={pr.LinkImagemProduto}
                          class="card-img-top"
                          alt={pr.TituloProduto}
                          style={{ objectFit: "cover", height: "220px" }}
                        />
                        <div class="card-body d-flex flex-column">
                          {/* Título */}
                          <h5 class="card-title text-truncate">
                            {pr.TituloProduto}
                          </h5>

                          {/* Categoria */}
                          <p class="text-muted mb-2">
                            <small>{pr.CategoriaProduto}</small>
                          </p>

                          {/* Preço */}
                          <p class="card-text fs-5 fw-bold text-success mb-3">
                            R$ {pr.PrecoProduto.toFixed(2)}
                          </p>

                          {/* Botão de ação */}
                          <Link
                            href={`/view-product/${pr.Uuid}`}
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
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
