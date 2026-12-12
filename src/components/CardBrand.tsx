// src/components/PartnerCard.tsx
import { h } from "preact";
import { Link } from "preact-router";

interface BrandProps {
  image: string;
  route: string;
}

export function CardBrand({ image, route }: BrandProps) {
  return (
    <div class="col-md-4 col-sm-4 mb-1">
      <div class="card-img p-0">
        {/* Imagem circular centralizada */}
        <Link href={route}>
          <img
            src={image}
            class="card-img-top"
            style="width: 250px; height: 50px; object-fit: cover;"
          />
        </Link>
      </div>
    </div>
  );
}
