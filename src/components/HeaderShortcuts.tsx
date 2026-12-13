import { useEffect, useRef } from "preact/hooks";
import { CATEGORIES } from "../categories";
import { Icon } from "./icons";
import { attachHorizontalStrip, type StripElement } from "../horizontalStripScroll";

// Atalhos de categoria: slug canonico na rota e um icone SVG proprio,
// coerente e distinto por categoria (sem emoji repetido). Faixa
// rolavel sobre o proprio elemento: touch nativo, roda vertical,
// arrastar com o mouse e teclado, sem barra visivel (Header.css).
export function HeaderShortcutList() {
  const ref = useRef<HTMLElement | null>(null);
  useEffect(() => {
    if (!ref.current) return;
    return attachHorizontalStrip(ref.current as unknown as StripElement);
  }, []);
  return (
    <nav
      ref={ref}
      class="gs-shortcuts"
      aria-label="Categorias de produtos"
      tabIndex={0}
    >
      {CATEGORIES.map((cat) => (
        <a
          key={cat.slug}
          href={`/products/${cat.slug}`}
          class="gs-shortcut"
          aria-label={`Ver ofertas de ${cat.label}`}
          draggable={false}
        >
          <Icon name={cat.slug} size={20} />
          <span>{cat.label}</span>
        </a>
      ))}
    </nav>
  );
}
