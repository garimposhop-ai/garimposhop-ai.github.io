export interface CarouselViewProps {
  slides: ProdutoAfiliadoForList[];
  index: number;
  pausedByUser: boolean;
  onGo(next: number): void;
  onTogglePause(): void;
  onTransientPause(paused: boolean): void;
}

/** Apresentacao do carrossel (testavel sem efeitos). */
export function CarouselView({ slides, index, pausedByUser, onGo, onTogglePause, onTransientPause }: CarouselViewProps) {
  if (slides.length === 0) return null;
  const product = slides[Math.min(index, slides.length - 1)];
  const go = onGo;
  return (
    <section
      class="gs-carousel"
      aria-roledescription="carrossel"
      aria-label="Ofertas em destaque do Garimpo Shop AI"
      onMouseEnter={() => onTransientPause(true)}
      onMouseLeave={() => onTransientPause(false)}
      onFocusIn={() => onTransientPause(true)}
      onFocusOut={(e) => {
        if (!e.currentTarget.contains(e.relatedTarget as Node | null)) {
          onTransientPause(false);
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
          <p class="gs-slide-price">{priceLabel(product.PrecoProduto)}</p>
          <p class="gs-slide-note">
            Preço do catálogo Garimpo Shop AI — confira o valor final na loja parceira.
          </p>
          <a class="gs-btn gs-slide-cta" href={productRoute(product.Uuid)}>
            Ver oferta
          </a>
          {["shopee","lomadee","awin"].includes(product.IdOrigemPlataformaProduto.toLowerCase()) && (
            <PartnerBadge partner={product.IdOrigemPlataformaProduto.toLowerCase()} />
          )}
        </div>
        <div class="gs-slide-media">
          <img
            src={safeProductImage(product.LinkImagemProduto)}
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
          onClick={onTogglePause}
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

import { useEffect, useRef, useState } from "preact/hooks";
import { fetchProductsRandoms } from "../services/ServiceProdutosAfiliadosRandomized";
import type { ProdutoAfiliadoForList } from "../types/TypeProduct";
import { Icon, PartnerBadge } from "./icons";
import "./Carousel.css";
import { priceLabel, productRoute, safeProductImage } from "../product";

// [GARIMPO SHOP] Carrossel com artes proprias (CSS/SVG) montadas a partir
// dos produtos reais do db.json: imagem do proprio produto afiliado,
// titulo, categoria derivada e preco exatamente como estao no db.json.
// Nada de banner/logo de terceiros, nenhum preco/desconto inventado.
// Acessivel: pausa/play, anterior/proximo, indicadores, teclado via
// botoes focaveis, sem autoplay para prefers-reduced-motion.
const MAX_SLIDES = 5;
const INTERVAL_MS = 6000;

/** Um slide por categoria quando possivel; completa com os demais. */
export function pickSlides<T extends { CategoriaSlug: string }>(all: T[], max = MAX_SLIDES): T[] {
  const seen = new Set<string>();
  const picked: T[] = [];
  for (const p of all) {
    if (picked.length >= max) break;
    if (seen.has(p.CategoriaSlug)) continue;
    seen.add(p.CategoriaSlug);
    picked.push(p);
  }
  for (const p of all) {
    if (picked.length >= max) break;
    if (!picked.includes(p)) picked.push(p);
  }
  return picked;
}

export function nextIndex(current: number, delta: number, total: number): number {
  if (total <= 0) return 0;
  return (((current + delta) % total) + total) % total;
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
        setSlides(pickSlides(all));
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

  return (
    <CarouselView
      slides={slides}
      index={index}
      pausedByUser={pausedByUser}
      onGo={(next) => setIndex(nextIndex(next, 0, slides.length))}
      onTogglePause={() => setPausedByUser((p) => !p)}
      onTransientPause={setPausedTransient}
    />
  );
}
