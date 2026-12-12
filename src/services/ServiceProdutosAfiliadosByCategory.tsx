import { loadCatalog, paginate } from "./dbCatalog";

// [GARIMPO SHOP] antes: GET na API por categoria. Agora: filtro no db.json.
export async function fetchProductsByCategory(
  category: string,
  page: number,
  size: number,
) {
  const all = await loadCatalog();
  const filtered = all.filter(
    (p) => p.CategoriaProduto.toLowerCase() === category.toLowerCase(),
  );
  return paginate(filtered, page, size);
}
