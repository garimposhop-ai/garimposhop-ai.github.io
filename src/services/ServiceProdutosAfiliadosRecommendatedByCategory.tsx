import { loadCatalog, shuffle } from "./dbCatalog";
import { filterProducts } from "../categories";

// [GARIMPO SHOP] Recomendados da mesma categoria (slug ou label).
export async function fetchProductsRecommendatedByCategory(category: string) {
  const all = await loadCatalog();
  return shuffle(filterProducts(all, { category }));
}
