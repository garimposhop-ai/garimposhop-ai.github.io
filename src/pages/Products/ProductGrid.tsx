import type { ProdutoAfiliadoForList } from "../../types/TypeProduct";
import { CardProduct } from "../../components/CardProduct";

export function ProductGrid({ products }: { products: ProdutoAfiliadoForList[] }) {
  return (
    <div class="gs-grid">
      {products.map((p) => (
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
  );
}
