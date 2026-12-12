// src/components/PartnerCard.tsx
import { h } from "preact";

interface PartnerProps {
  image: string;
}

export function CardPartner({ image }: PartnerProps) {
  return (
    <div class="col-md-4 col-sm-4 mb-3">
      <div class="card text-center p-1">
        {/* Imagem circular centralizada */}        
        <img
          src={image}
          class="mx-auto d-block rounded-circle"
          style="width: 50px; height: 50px; object-fit: cover;"
        />
      </div>
    </div>
  );
}
