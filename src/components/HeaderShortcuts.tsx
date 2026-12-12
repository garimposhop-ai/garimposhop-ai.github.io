import { useEffect, useRef } from "preact/hooks";
import { CATEGORIES } from "../categories";
import { Icon } from "./icons";
import { attachHorizontalStripScroll } from "./horizontalStripScroll";

// Atalhos de categoria: slug canonico na rota e um icone SVG proprio,
// coerente e distinto por categoria (sem emoji repetido).
// A faixa rola sem barra visivel: touch nativo, roda vertical e
// arrastar com o mouse sobre a propria faixa (horizontalStripScroll),
// teclado/foco nos links intactos.
export function HeaderShortcutList() {
  const navRef = useRef<HTMLElement>(null);

  useEffect(() => {
    if (!navRef.current) return;
    return attachHorizontalStripScroll(navRef.current);
  }, []);

  return (
    <nav
      ref={navRef}
      class="gs-shortcuts"
      aria-label="Categorias de produtos"
    >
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
