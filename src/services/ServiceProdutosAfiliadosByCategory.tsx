import { loadCatalog, paginate } from "./dbCatalog";
import { filterProducts } from "../categories";

// [GARIMPO SHOP] Filtro no db.json por slug canonico de categoria
// (aceita tambem os nomes longos antigos) + busca textual opcional
// combinada (?q=). Ver src/categories.ts para a causa raiz do bug.
export async function fetchProductsByCategory(
  category: string,
  page: number,
  size: number,
  query = "",
) {
  const all = await loadCatalog();
  return paginate(filterProducts(all, { category, query }), page, size);
}

export async function countProductsByCategory(category: string, query = "") {
  const all = await loadCatalog();
  return filterProducts(all, { category, query }).length;
}
