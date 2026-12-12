import { useEffect, useRef, useState } from "preact/hooks";
import { fetchProductsRandoms } from "../services/ServiceProdutosAfiliadosRandomized";
import type { ProdutoAfiliadoForList } from "../types/TypeProduct";
import { Icon, PartnerBadge } from "./icons";
import "./Carousel.css";

// [GARIMPO SHOP] Carrossel com artes proprias (CSS/SVG) montadas a partir
// dos produtos reais do db.json: imagem do proprio produto afiliado,
// titulo, categoria derivada e preco exatamente como estao no db.json.
// Nada de banner/logo de terceiros, nenhum preco/desconto inventado.
// Acessivel: pausa/play, anterior/proximo, indicadores, teclado via
// botoes focaveis, sem autoplay para prefers-reduced-motion.
const MAX_SLIDES = 5;
const INTERVAL_MS = 6000;

function formatPrice(value: number): string {
  return value.toLocaleString("pt-BR", { style: "currency", currency: "BRL" });
}

export function Carousel() {
  const [slides, setSlides] = useState<ProdutoAfiliadoForList[]>([]);
  const [index, setIndex] = useState(0);
  // Pausa do usuario (botao) separada da pausa transitoria de
  // hover/foco: focar o controle nao vira o rotulo para "Retomar"
  // antes do clique; o primeiro clique sempre pausa.
  const [pausedByUser, setPausedByUser] = useState(false);
  const [pausedTransient, setPausedTransient] = useState(false);
  const paused = pausedByUser || pausedTransient;
  const timer = useRef<number | null>(null);

  useEffect(() => {
    let alive = true;
    fetchProductsRandoms()
      .then((all) => {
        if (!alive) return;
        // Um slide por categoria quando possivel, para mostrar a
        // variedade do catalogo (todas as categorias).
        const seen = new Set<string>();
        const picked: ProdutoAfiliadoForList[] = [];
        for (const p of all) {
          if (picked.length >= MAX_SLIDES) break;
          if (seen.has(p.CategoriaSlug)) continue;
          seen.add(p.CategoriaSlug);
          picked.push(p);
        }
        for (const p of all) {
          if (picked.length >= MAX_SLIDES) break;
          if (!picked.includes(p)) picked.push(p);
        }
        setSlides(picked);
      })
      .catch(() => setSlides([]));
    return () => {
      alive = false;
    };
  }, []);

  useEffect(() => {
    if (paused || slides.length < 2) return;
    if (typeof window !== "undefined" &&
        window.matchMedia("(prefers-reduced-motion: reduce)").matches) return;
    timer.current = window.setInterval(
      () => setIndex((i) => (i + 1) % slides.length),
      INTERVAL_MS,
    );
    return () => {
      if (timer.current) window.clearInterval(timer.current);
    };
  }, [paused, slides.length]);

  if (slides.length === 0) return null;
  const product = slides[Math.min(index, slides.length - 1)];
  const go = (next: number) =>
    setIndex(((next % slides.length) + slides.length) % slides.length);

  return (
    <section
      class="gs-carousel"
      aria-roledescription="carrossel"
      aria-label="Ofertas em destaque do Garimpo Shop AI"
      onMouseEnter={() => setPausedTransient(true)}
      onMouseLeave={() => setPausedTransient(false)}
      onFocusIn={() => setPausedTransient(true)}
      onFocusOut={(e) => {
        if (!e.currentTarget.contains(e.relatedTarget as Node | null)) {
          setPausedTransient(false);
        }
      }}
    >
      <div
        class="gs-slide"
        role="group"
        aria-roledescription="slide"
        aria-label={`${index + 1} de ${slides.length}: ${product.TituloProduto}`}
      >
        <div class="gs-slide-text">
          <span class="gs-slide-kicker">
            <Icon name={product.CategoriaSlug} size={18} />
            {product.CategoriaProduto} · oferta verificada
          </span>
          <h2 class="gs-slide-title">{product.TituloProduto}</h2>
          <p class="gs-slide-price">{formatPrice(product.PrecoProduto)}</p>
          <p class="gs-slide-note">
            Preço do catálogo Garimpo Shop AI — confira o valor final na loja parceira.
          </p>
          <a class="gs-btn gs-slide-cta" href={`/view-product/${product.Uuid}`}>
            Ver oferta
          </a>
          {["shopee","lomadee","awin"].includes(product.IdOrigemPlataformaProduto.toLowerCase()) && (
            <PartnerBadge partner={product.IdOrigemPlataformaProduto.toLowerCase()} />
          )}
        </div>
        <div class="gs-slide-media">
          <img
            src={product.LinkImagemProduto}
            alt={`Foto do produto: ${product.TituloProduto}`}
            loading={index === 0 ? "eager" : "lazy"}
          />
        </div>
      </div>

      <div class="gs-carousel-controls">
        <button
          type="button"
          class="gs-carousel-btn"
          aria-label="Slide anterior"
          onClick={() => go(index - 1)}
        >
          <Icon name="anterior" size={20} />
        </button>
        <button
          type="button"
          class="gs-carousel-btn"
          aria-label={pausedByUser ? "Retomar rotação automática" : "Pausar rotação automática"}
          aria-pressed={pausedByUser}
          onClick={() => setPausedByUser((p) => !p)}
        >
          <Icon name={pausedByUser ? "play" : "pausa"} size={20} />
        </button>
        <button
          type="button"
          class="gs-carousel-btn"
          aria-label="Próximo slide"
          onClick={() => go(index + 1)}
        >
          <Icon name="proximo" size={20} />
        </button>
        <div class="gs-carousel-dots">
          {slides.map((s, i) => (
            <button
              key={s.Uuid}
              type="button"
              class="gs-carousel-dot"
              aria-label={`Ir para o slide ${i + 1}: ${s.CategoriaProduto}`}
              aria-current={i === index ? "true" : undefined}
              onClick={() => go(i)}
            />
          ))}
        </div>
        <span class="gs-carousel-status" aria-hidden="true">
          {index + 1} / {slides.length}
        </span>
      </div>
    </section>
  );
}
