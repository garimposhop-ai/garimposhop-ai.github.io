import { loadCatalog } from "./dbCatalog";

// [GARIMPO SHOP] antes: GET na API por uuid. Agora: busca no db.json.
// Mantem o retorno em lista (1 item) que a tela de detalhe ja consumia.
export async function fetchProductBy(uuid: string) {
  const all = await loadCatalog();
  return all.filter((p) => p.Uuid === uuid);
}
