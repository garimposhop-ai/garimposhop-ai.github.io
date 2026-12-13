// [GARIMPO SHOP] Regras puras de exibicao de produto: link afiliado,
// preco e rota de detalhe. Sem DOM, testavel isolado.

/**
 * encodeURIComponent que nunca lanca: surrogate solitário (ex.: id
 * "\ud800" vindo de JSON malformado) vira U+FFFD em vez de derrubar
 * a renderizacao inteira com URIError.
 */
export function toWellFormedString(value: string): string {
  return value.replace(
    /[\uD800-\uDBFF](?![\uDC00-\uDFFF])|(?<![\uD800-\uDBFF])[\uDC00-\uDFFF]/g,
    "\uFFFD",
  );
}

export function safeEncodeURIComponent(value: string): string {
  // "." tambem escapado: segmento "."/".." (Uuid ou categoria
  // malformados) seria resolvido pelo navegador como traversal e a
  // rota sumiria; "%2E%2E" continua sendo um segmento comum.
  return encodeURIComponent(toWellFormedString(value)).replace(/\./g, "%2E");
}

/** Host local/privado nunca e loja parceira (link/imagem do db.json). */
function isLocalOrPrivateHost(hostname: string): boolean {
  const host = hostname.toLowerCase().replace(/\.$/, "");
  if (
    host === "localhost" ||
    host.endsWith(".localhost") ||
    host.endsWith(".local") ||
    host.endsWith(".internal")
  ) {
    return true;
  }
  const v4 = host.match(/^(\d{1,3})\.(\d{1,3})\.(\d{1,3})\.(\d{1,3})$/);
  if (!v4) return false;
  const [a, b] = [Number(v4[1]), Number(v4[2])];
  return (
    a === 0 ||
    a === 10 ||
    a === 127 ||
    (a === 169 && b === 254) ||
    (a === 172 && b >= 16 && b <= 31) ||
    (a === 192 && b === 168) ||
    (a === 198 && (b === 18 || b === 19)) ||
    a >= 240
  );
}

/**
 * Link afiliado so vira href clicavel se for https valido e publico.
 * javascript:, data:, http:, relativo, host local/privado ou lixo
 * retornam null — o chamador mostra estado honesto em vez de link.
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
  if (isLocalOrPrivateHost(url.hostname)) return null;
  return url.toString();
}

/** Imagem do produto: mesmo crivo https publico; invalida -> logo. */
export const PRODUCT_IMAGE_FALLBACK = "/logo.svg";
export function safeProductImage(raw: unknown): string {
  return safeHttpsUrl(raw) ?? PRODUCT_IMAGE_FALLBACK;
}

/**
 * Preco exibivel: finito, pelo menos meio centavo (abaixo disso o
 * formato BRL arredonda para "R$ 0,00" indevido) e sem valor absurdo
 * de db malformado (1e308 viraria rotulo de centenas de digitos).
 */
export function isValidPrice(value: unknown): value is number {
  return (
    typeof value === "number" &&
    Number.isFinite(value) &&
    value >= 0.005 &&
    value <= 1_000_000_000_000
  );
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
  return `/view-product/${safeEncodeURIComponent(uuid)}`;
}
