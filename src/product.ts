// [GARIMPO SHOP] Regras puras de exibicao de produto: link afiliado,
// preco e rota de detalhe. Sem DOM, testavel isolado.

/**
 * Link afiliado so vira href clicavel se for https valido.
 * javascript:, data:, http:, relativo ou lixo retornam null — o
 * chamador mostra estado honesto em vez de link clicavel.
 */
export function safeHttpsUrl(raw: unknown): string | null {
  if (typeof raw !== "string") return null;
  const value = raw.trim();
  if (!value) return null;
  let url: URL;
  try {
    url = new URL(value);
  } catch {
    return null;
  }
  if (url.protocol !== "https:") return null;
  if (!url.hostname || !url.hostname.includes(".")) return null;
  if (url.username || url.password) return null;
  return url.toString();
}

/** Preco exibivel: numero finito maior que zero. 0/negativo/NaN nao. */
export function isValidPrice(value: unknown): value is number {
  return typeof value === "number" && Number.isFinite(value) && value > 0;
}

export const PRICE_UNAVAILABLE = "Preço indisponível — confira na loja parceira";

/** "R$ 1.234,56" para preco valido; null para 0/invalido/NaN. */
export function formatPrice(value: unknown): string | null {
  if (!isValidPrice(value)) return null;
  return value.toLocaleString("pt-BR", { style: "currency", currency: "BRL" });
}

/** Rotulo de preco sempre honesto: nunca "R$ 0,00" nem "R$ NaN". */
export function priceLabel(value: unknown): string {
  return formatPrice(value) ?? PRICE_UNAVAILABLE;
}

/** Rota de detalhe com Uuid escapado (/, ?, #, espacos, acentos). */
export function productRoute(uuid: string): string {
  return `/view-product/${encodeURIComponent(uuid)}`;
}
