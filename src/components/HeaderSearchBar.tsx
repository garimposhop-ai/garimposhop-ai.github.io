// src/components/SearchBar.tsx
import { h } from "preact";
import { route } from "preact-router";
import { useState } from "preact/hooks";

interface SearchBarProps {
  placeholder?: string;
  onSearch?: (query: string) => void;
}

export function HeaderSearchBar({
  placeholder = "Buscar...",
  onSearch,
}: SearchBarProps) {
  const [query, setQuery] = useState("");

  function handleSubmit(e: Event) {
    e.preventDefault();
    console.log(query);
    if (query.trim()) {
      // redireciona para http://localhost:5173/products?query=<valor-digitado>
      // navega sem reload
      if (typeof window !== "undefined") {
        window.location.href = `/products/q/${query}`;
      }
    }
  }

  return (
    <div class="col-10 col-md-10 col-sm-10">
      <form class="d-flex" role="search" onSubmit={handleSubmit}>
        <input
          class="col-10 col-md-10 col-sm-10 form-control bg-dark me-2"
          type="search"
          placeholder="Buscar..."
          aria-label="Search"
          onInput={(e) => setQuery((e.target as HTMLInputElement).value)}
          value={query}
        />
        <button class="col-2 col-sm-2 btn btn-dark" type="submit">
          🔍
        </button>
      </form>
    </div>
  );
}
