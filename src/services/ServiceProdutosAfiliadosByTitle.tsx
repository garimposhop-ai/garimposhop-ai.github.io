import { loadCatalog, paginate } from "./dbCatalog";

// [GARIMPO SHOP] antes: POST na API por titulo. Agora: busca no db.json.
export async function fetchProductsByTitle(
  title_like: string,
  page: number,
  size: number,
) {
  const all = await loadCatalog();
  const q = title_like.toLowerCase();
  const filtered = all.filter((p) =>
    p.TituloProduto.toLowerCase().includes(q),
  );
  return paginate(filtered, page, size);
}
