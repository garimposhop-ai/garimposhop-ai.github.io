import { Icon } from "./icons";
import { priceLabel, productRoute, safeProductImage } from "../product";

interface ProductProps {
  id: string;
  title: string;
  description: string;
  categorySlug?: string;
  price?: number;
  image: string;
}

export function CardProduct({ id, title, description, categorySlug, price, image }: ProductProps) {
  return (
    <article class="gs-card">
      <img src={safeProductImage(image)} alt={`Foto do produto: ${title}`} loading="lazy" />
      <div class="gs-card-body">
        <h3 class="gs-card-title">{title}</h3>
        <span class="gs-card-cat">
          <Icon name={categorySlug ?? "geral"} size={16} />
          {description}
        </span>
        <p class="gs-price">{priceLabel(price)}</p>
        <a href={productRoute(id)} class="gs-btn" aria-label={`Ver detalhes de ${title}`}>
          Ver detalhes
        </a>
      </div>
    </article>
  );
}
