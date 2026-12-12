// src/components/ProductCard.tsx
import { h } from "preact";

interface ProductProps {
  id: string;
  title: string;
  description: string;
  image: string;
}

export function CardProduct({ id, title, description, image }: ProductProps) {
  return (
    <div class="col-md-4 col-sm-4 mb-2">
      <div class="card">
        <img src={image} class="card-img-top" width="90px" height="325px" />
        <div class="card-body">
          <h5 class="card-title">{title}</h5>
          <p class="card-text">{description}</p>
          <a href={`/view-product/${id}`} class="btn btn-primary">
            Ver detalhes
          </a>
        </div>
      </div>
    </div>
  );
}
