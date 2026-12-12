import { CATEGORIES } from "../categories";
import { Icon } from "./icons";

// Atalhos de categoria: slug canonico na rota e um icone SVG proprio,
// coerente e distinto por categoria (sem emoji repetido).
export function HeaderShortcutList() {
  return (
    <nav class="gs-shortcuts" aria-label="Categorias de produtos">
      {CATEGORIES.map((cat) => (
        <a
          key={cat.slug}
          href={`/products/${cat.slug}`}
          class="gs-shortcut"
          aria-label={`Ver ofertas de ${cat.label}`}
        >
          <Icon name={cat.slug} size={20} />
          <span>{cat.label}</span>
        </a>
      ))}
    </nav>
  );
}
