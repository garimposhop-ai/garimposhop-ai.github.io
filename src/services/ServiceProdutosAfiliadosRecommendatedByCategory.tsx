import { loadCatalog, shuffle } from "./dbCatalog";

// [GARIMPO SHOP] antes: GET na API de recomendados. Agora: db.json.
export async function fetchProductsRecommendatedByCategory(category: string) {
  const all = await loadCatalog();
  return shuffle(
    all.filter(
      (p) => p.CategoriaProduto.toLowerCase() === category.toLowerCase(),
    ),
  );
}
