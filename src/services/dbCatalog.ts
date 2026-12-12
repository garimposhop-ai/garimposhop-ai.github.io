// [GARIMPO SHOP] Catalogo estatico: produtos vem do db.json publicado pela
// cadeia DEN/DEV (sem recuperacao de produtos via API no navegador).
import { ProdutoAfiliadoForDetail } from "../types/TypeProduct";
import { deriveCategory, slugify } from "../categories";

type DbProduto = Record<string, unknown>;

let cache: Promise<ProdutoAfiliadoForDetail[]> | null = null;

function mapProduto(p: DbProduto, i: number): ProdutoAfiliadoForDetail {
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
  return {
    Id: num("Id", "id") || i + 1,
    Uuid: str("Uuid", "id", "slug") || String(i + 1),
    UserModelID: 0,
    TituloProduto: titulo,
    DescricaoProduto: str("DescricaoProduto", "descricao_curta", "descricao"),
    PrecoProduto: num("PrecoProduto", "preco"),
    LinkImagemProduto: str("LinkImagemProduto", "imagem", "image"),
    LinkAfiliadoProduto: str("LinkAfiliadoProduto", "link_afiliado", "link"),
    CategoriaProduto: derivada?.label ?? categoriaBruta,
    CategoriaSlug: derivada?.slug ?? slugify(categoriaBruta),
    IdOrigemPlataformaProduto: str("IdOrigemPlataformaProduto", "marketplace"),
    Ativo: p["Ativo"] !== false && p["em_estoque"] !== false,
    CreatedAt: str("CreatedAt"),
    UpdatedAt: str("UpdatedAt"),
    Comissao: num("Comissao", "comissao"),
  };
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
        return list.map(mapProduto).filter((p) => p.Ativo && p.TituloProduto);
      })
      .catch(() => []);
  }
  return cache;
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
