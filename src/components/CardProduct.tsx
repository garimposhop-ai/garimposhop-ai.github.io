import { Icon } from "./icons";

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
      <img src={image} alt={`Foto do produto: ${title}`} loading="lazy" />
      <div class="gs-card-body">
        <h3 class="gs-card-title">{title}</h3>
        <span class="gs-card-cat">
          <Icon name={categorySlug ?? "geral"} size={16} />
          {description}
        </span>
        {typeof price === "number" && price > 0 && (
          <p class="gs-price">
            {price.toLocaleString("pt-BR", { style: "currency", currency: "BRL" })}
          </p>
        )}
        <a href={`/view-product/${id}`} class="gs-btn" aria-label={`Ver detalhes de ${title}`}>
          Ver detalhes
        </a>
      </div>
    </article>
  );
}
