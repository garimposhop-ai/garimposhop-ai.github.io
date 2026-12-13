import { useLocation } from "preact-iso";
import { useState } from "preact/hooks";
import { Icon } from "./icons";

// Busca local sobre o db.json. Dentro de uma categoria, a busca combina
// com o filtro da categoria (?q=); fora dela, busca no catalogo todo.
// Retorna null para busca vazia (nao navega).
export function searchRoute(url: string, rawQuery: string): string | null {
  const q = rawQuery.trim();
  if (!q) return null;
  const path = url.split("?")[0];
  const match = path.match(/^\/products\/(?!q\/)([^/]+)$/);
  if (match) return `/products/${match[1]}?q=${encodeURIComponent(q)}`;
  return `/products/q/${encodeURIComponent(q)}`;
}
export function HeaderSearchBar({
  placeholder = "Buscar ofertas de todas as categorias...",
}: {
  placeholder?: string;
}) {
  const { url, route } = useLocation();
  const [query, setQuery] = useState("");

  function handleSubmit(e: Event) {
    e.preventDefault();
    const target = searchRoute(url, query);
    if (target) route(target);
  }

  return (
    <form class="gs-search" role="search" onSubmit={handleSubmit}>
      <label class="visually-hidden" htmlFor="gs-busca">
        Buscar ofertas
      </label>
      <input
        id="gs-busca"
        class="gs-search-input"
        type="search"
        placeholder={placeholder}
        autoComplete="off"
        onInput={(e) => setQuery((e.target as HTMLInputElement).value)}
        value={query}
      />
      <button class="gs-search-btn" type="submit" aria-label="Buscar">
        <Icon name="busca" size={20} />
        <span class="gs-search-btn-text">Buscar</span>
      </button>
    </form>
  );
}
