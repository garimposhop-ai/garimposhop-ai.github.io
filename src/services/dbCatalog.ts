// [GARIMPO SHOP] Catalogo estatico: produtos vem do db.json publicado pela
// cadeia DEN/DEV (sem recuperacao de produtos via API no navegador).
import { ProdutoAfiliadoForDetail } from "../types/TypeProduct";
import { deriveCategory, slugify } from "../categories";
import { isValidPrice, safeHttpsUrl } from "../product";

type DbProduto = Record<string, unknown>;

let cache: Promise<ProdutoAfiliadoForDetail[]> | null = null;

export function mapProduto(p: DbProduto, i: number): ProdutoAfiliadoForDetail {
  // Aceita o schema da cadeia (nome/preco/categoria/link_afiliado/imagem)
  // e o schema ProdutoAfiliado (TituloProduto/PrecoProduto/...).
  const str = (...ks: string[]) => {
    for (const k of ks) if (typeof p[k] === "string" && p[k]) return p[k] as string;
    return "";
  };
  const num = (...ks: string[]) => {
    for (const k of ks) if (typeof p[k] === "number") return p[k] as number;
    return 0;
  };
  const titulo = str("TituloProduto", "nome", "titulo");
  const categoriaBruta = str("CategoriaProduto", "categoria", "category") || "geral";
  // db.json hoje traz categoria generica ("geral"): deriva do titulo no
  // front, sem alterar o db.json. Categoria fina depende do DEN.
  const derivada = deriveCategory(categoriaBruta, titulo);
  const preco = num("PrecoProduto", "preco");
  // Uuid aceita string ou numero do db.json; vazio cai para o indice.
  const uuidBruto = str("Uuid", "id", "slug") ||
    (typeof p["id"] === "number" && Number.isFinite(p["id"]) ? String(p["id"]) : "") ||
    String(i + 1);
  return {
    Id: num("Id", "id") || i + 1,
    Uuid: uuidBruto.trim() || String(i + 1),
    UserModelID: 0,
    TituloProduto: titulo,
    DescricaoProduto: str("DescricaoProduto", "descricao_curta", "descricao"),
    // Preco 0/invalido/NaN vira sentinela 0; exibicao honesta via
    // priceLabel, nunca "R$ 0,00".
    PrecoProduto: isValidPrice(preco) ? preco : 0,
    LinkImagemProduto: str("LinkImagemProduto", "imagem", "image"),
    // Link afiliado so https valido; javascript:/http/invalido vira ""
    // e o detalhe nao renderiza href clicavel.
    LinkAfiliadoProduto: safeHttpsUrl(str("LinkAfiliadoProduto", "link_afiliado", "link")) ?? "",
    CategoriaProduto: derivada?.label ?? categoriaBruta,
    CategoriaSlug: derivada?.slug ?? slugify(categoriaBruta),
    IdOrigemPlataformaProduto: str("IdOrigemPlataformaProduto", "marketplace"),
    Ativo: p["Ativo"] !== false && p["em_estoque"] !== false,
    CreatedAt: str("CreatedAt"),
    UpdatedAt: str("UpdatedAt"),
    Comissao: num("Comissao", "comissao"),
  };
}

/**
 * Normaliza a lista do db.json: mapeia, descarta inativo/sem titulo e
 * garante Uuid unico — colisao ganha sufixo deterministico "-2", "-3"
 * (o primeiro mantem o Uuid original, rotas existentes nao quebram).
 */
export function normalizeCatalog(list: DbProduto[]): ProdutoAfiliadoForDetail[] {
  const seen = new Map<string, number>();
  return list
    .map(mapProduto)
    .filter((p) => p.Ativo && p.TituloProduto)
    .map((p) => {
      const count = (seen.get(p.Uuid) ?? 0) + 1;
      seen.set(p.Uuid, count);
      return count === 1 ? p : { ...p, Uuid: `${p.Uuid}-${count}` };
    });
}

export function loadCatalog(): Promise<ProdutoAfiliadoForDetail[]> {
  if (!cache) {
    cache = fetch("/db.json")
      .then((r) => (r.ok ? r.json() : { produtos: [] }))
      .then((data) => {
        const list: DbProduto[] = Array.isArray(data)
          ? data
          : Array.isArray(data?.produtos)
            ? data.produtos
            : [];
        return normalizeCatalog(list);
      })
      .catch(() => []);
  }
  return cache;
}

/** So para testes: limpa o cache do catalogo entre casos. */
export function resetCatalogCache(): void {
  cache = null;
}

export function paginate<T>(list: T[], page: number, size: number): T[] {
  const start = Math.max(0, (page - 1) * size);
  return list.slice(start, start + size);
}

export function shuffle<T>(list: T[]): T[] {
  const a = [...list];
  for (let i = a.length - 1; i > 0; i--) {
    const j = Math.floor(Math.random() * (i + 1));
    [a[i], a[j]] = [a[j], a[i]];
  }
  return a;
}
