import { loadCatalog, paginate } from "./dbCatalog";
import { filterProducts } from "../categories";

// [GARIMPO SHOP] Busca textual no db.json, sem acento/caixa.
export async function fetchProductsByTitle(
  title_like: string,
  page: number,
  size: number,
) {
  const all = await loadCatalog();
  return paginate(filterProducts(all, { query: title_like }), page, size);
}
