import { loadCatalog } from "./dbCatalog";

// [GARIMPO SHOP] antes: GET na API por uuid. Agora: busca no db.json.
// Mantem o retorno em lista (1 item) que a tela de detalhe ja consumia.
// Aceita Uuid cru ou escapado da rota (encodeURIComponent).
export async function fetchProductBy(uuid: string) {
  const all = await loadCatalog();
  let decoded = uuid;
  try {
    decoded = decodeURIComponent(uuid);
  } catch {
    /* % solto: compara como veio */
  }
  return all.filter((p) => p.Uuid === uuid || p.Uuid === decoded);
}
