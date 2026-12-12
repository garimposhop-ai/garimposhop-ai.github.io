import { loadCatalog, shuffle } from "./dbCatalog";

// [GARIMPO SHOP] antes: GET na API (VITE_API_PATH_RANDOMS). Agora: db.json.
export async function fetchProductsRandoms() {
  return shuffle(await loadCatalog());
}
