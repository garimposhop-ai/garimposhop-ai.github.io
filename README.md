# Garimpo Shop AI — SPA (garimposhop-ai.github.io)

Site público do **[GARIMPO SHOP]**: ofertas de afiliados verificadas de
**todas as categorias**. Instagram/Threads: **@garimposhop_ai**.
Curadoria inteligente de produtos verificados.

## Origem

SPA copiada em 2026-12-12 do repo `ila-spa-produtos-afiliados-customer-public-catalog`
(transferido para a org `garimposhop-ai`; repo de origem só leitura, não apagar),
com brand atualizado e as adaptações abaixo. Páginas legais (`sobre/contato/
privacidade/termos.html` em `public/`) adaptadas do site do [GARIMPO], sanitizadas.

## Produtos via db.json (sem API)

- Removida a recuperação de produtos via API (`VITE_API_*` não existe mais).
- Os serviços em `src/services/` leem **`/db.json`** uma vez e filtram no cliente
  (categoria, título, detalhe, recomendados, destaques).
- O `db.json` é publicado pela cadeia DEN/DEV nos caminhos `db.json`,
  `docs/db.json` (servido pelo Pages) e `public/db.json` (fonte do build).
- Schema aceito: o da cadeia (`produtos[].nome/preco/categoria/link_afiliado/imagem`)
  e o `ProdutoAfiliado` original (`TituloProduto/PrecoProduto/...`).

## Build e Pages

- `bun install && bun run build` gera `dist/`.
- Na replicação, o build pré-gerado foi commitado em `docs/` e o GitHub Pages
  serve branch `main`, pasta `/docs` — assim o site funciona com os workflows
  desabilitados. O workflow `.github/workflows/deploy.yml` (build + deploy via
  Actions) nasce desabilitado; habilitar e trocar a fonte do Pages é passo do
  Eduardo após instalar os Secrets/IDs próprios.

## Pendências

GA4/GTM/Meta Pixel/AdSense próprios (nenhum ID do [GARIMPO] foi reutilizado),
`ads.txt` com o pub próprio e bio de `@garimposhop_ai` apontando para
https://garimposhop-ai.github.io/ . Detalhes em `garimposhop-ai-docs`
(doc `20-pendencias-garimpo-shop.md`).

## Testes

Comando único de reprodução da suíte do front (na raiz do repo):

```sh
bun test --coverage
```

Sem rede, sem timer e sem snapshot: os testes renderizam para string e
disparam handlers puros; `db.json` entra só como fixture em memória.
