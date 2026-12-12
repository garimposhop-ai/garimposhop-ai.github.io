// Wordmark tipografico proprio da marca buscada (sem imagem/logo oficial).
export function CardBrand({ brand, route }: { brand: string; route: string }) {
  return (
    <a class="gs-brand-card" href={route} aria-label={`Buscar ofertas ${brand}`}>
      <span>
        {brand}
        <small>ver ofertas</small>
      </span>
    </a>
  );
}
