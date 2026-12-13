import { CATEGORIES } from "../categories";

// [GARIMPO SHOP] 404 em pt-BR com saida: home + categorias.
export function NotFound() {
  return (
    <section class="gs-container gs-main">
      <h1>Página não encontrada</h1>
      <p>Esta página não existe ou a oferta saiu do catálogo de hoje.</p>
      <p>
        <a href="/">Ver todas as ofertas</a>
      </p>
      <nav aria-label="Categorias de produtos">
        <h2>Navegue por categoria</h2>
        <ul>
          {CATEGORIES.map((cat) => (
            <li key={cat.slug}>
              <a href={`/products/${cat.slug}`}>{cat.label}</a>
            </li>
          ))}
        </ul>
      </nav>
    </section>
  );
}
