// [GARIMPO SHOP] Catalogo estatico: produtos vem do db.json publicado pela
// cadeia DEN/DEV (sem recuperacao de produtos via API no navegador).
import { ProdutoAfiliadoForDetail } from "../types/TypeProduct";
import { deriveCategory, slugify } from "../categories";
import { isValidPrice, safeHttpsUrl, toWellFormedString } from "../product";

type DbProduto = Record<string, unknown>;

let cache: Promise<ProdutoAfiliadoForDetail[]> | null = null;

export function mapProduto(raw: DbProduto, i: number): ProdutoAfiliadoForDetail {
  // Item malformado do db.json (null, string, numero, array) nao pode
  // derrubar o catalogo inteiro: vira produto vazio e o filtro de
  // titulo do normalizeCatalog descarta so ele.
  const p: DbProduto =
    raw && typeof raw === "object" && !Array.isArray(raw) ? raw : {};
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
  const titulo = str("TituloProduto", "nome", "titulo").trim();
  const categoriaBruta = str("CategoriaProduto", "categoria", "category") || "geral";
  // db.json hoje traz categoria generica ("geral"): deriva do titulo no
  // front, sem alterar o db.json. Categoria fina depende do DEN.
  const derivada = deriveCategory(categoriaBruta, titulo);
  const preco = num("PrecoProduto", "preco");
  // Uuid aceita string ou numero do db.json; vazio cai para o indice.
  const uuidBruto = toWellFormedString(str("Uuid", "id", "slug")) ||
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
    // Imagem so https publico; javascript:/data:/http/vazia vira ""
    // e a tela usa o logo como fallback (nunca src inseguro/vazio).
    LinkImagemProduto: safeHttpsUrl(str("LinkImagemProduto", "imagem", "image")) ?? "",
    // Link afiliado so https valido; javascript:/http/invalido vira ""
    // e o detalhe nao renderiza href clicavel.
    LinkAfiliadoProduto: safeHttpsUrl(str("LinkAfiliadoProduto", "link_afiliado", "link")) ?? "",
    // Categoria so de simbolos/traversal/script ("!!!", "../../etc",
    // "javascript:...") nao vira rotulo, slug vazio nem link: cai
    // para "Geral"/"geral" honesto (produto segue na home/busca).
    CategoriaProduto:
      derivada?.label ??
      (slugify(categoriaBruta) && !/[/\\:<>\u0000-\u001f]/.test(categoriaBruta)
        ? categoriaBruta
        : "Geral"),
    CategoriaSlug:
      derivada?.slug ??
      (slugify(categoriaBruta) && !/[/\\:<>\u0000-\u001f]/.test(categoriaBruta)
        ? slugify(categoriaBruta)
        : "geral"),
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
  const mapped = list.map(mapProduto).filter((p) => p.Ativo && p.TituloProduto);
  // Sufixo de colisao pula Uuids que ja existem no catalogo: com
  // ["dup", "dup", "dup-2"] o segundo vira "dup-3" e o "dup-2"
  // original mantem a rota — nenhum Uuid final se repete.
  const reserved = new Set(mapped.map((p) => p.Uuid));
  const used = new Set<string>();
  return mapped.map((p) => {
    if (!used.has(p.Uuid)) {
      used.add(p.Uuid);
      return p;
    }
    let n = 2;
    while (used.has(`${p.Uuid}-${n}`) || reserved.has(`${p.Uuid}-${n}`)) n++;
    const uuid = `${p.Uuid}-${n}`;
    used.add(uuid);
    return { ...p, Uuid: uuid };
  });
}

export function loadCatalog(): Promise<ProdutoAfiliadoForDetail[]> {
  if (!cache) {
    cache = fetch("/db.json")
      .then((r) => {
        if (!r.ok) throw new Error(`db.json HTTP ${r.status}`);
        return r.json();
      })
      .then((data) => {
        const list: DbProduto[] | null = Array.isArray(data)
          ? data
          : Array.isArray(data?.produtos)
            ? data.produtos
            : null;
        if (!list) throw new Error("db.json sem lista de produtos");
        return normalizeCatalog(list);
      })
      .catch(() => {
        // Falha transitoria (rede/HTTP/JSON) nao cacheia vazio p/
        // sempre (monkey 2026-12-13): limpa o cache p/ a proxima
        // navegacao/busca tentar de novo; esta chamada retorna [].
        cache = null;
        return [];
      });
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
