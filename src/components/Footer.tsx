import { CATEGORIES } from "../categories";
import { Logo } from "./icons";

// [GARIMPO SHOP] Footer no padrao estrutural de marketplace (Shopee):
// colunas de links, faixa de parceiros e barra legal inferior.
// Brand, tipografia e cores proprios.
export function Footer() {
  return (
    <footer class="gs-footer">
      <div class="gs-container">
        <div class="gs-footer-columns">
          <section class="gs-footer-col gs-footer-brand" aria-label="Garimpo Shop AI">
            <Logo />
            <p>
              <strong>Garimpo Shop AI</strong>
            </p>
            <p>Curadoria inteligente de produtos verificados — ofertas de todas as categorias.</p>
            <p class="gs-footer-social">
              <a
                href="https://www.instagram.com/garimposhop_ai"
                target="_blank"
                rel="noopener noreferrer"
              >
                Instagram @garimposhop_ai
              </a>
              <a
                href="https://www.threads.net/@garimposhop_ai"
                target="_blank"
                rel="noopener noreferrer"
              >
                Threads @garimposhop_ai
              </a>
            </p>
          </section>

          <nav class="gs-footer-col" aria-label="Institucional">
            <h2>Institucional</h2>
            <a href="/sobre.html">Sobre</a>
            <a href="/contato.html">Contato</a>
            <a href="/privacidade.html">Privacidade</a>
            <a href="/termos.html">Termos</a>
          </nav>

          <nav class="gs-footer-col" aria-label="Categorias em destaque">
            <h2>Categorias</h2>
            {CATEGORIES.slice(0, 8).map((cat) => (
              <a key={cat.slug} href={`/products/${cat.slug}`}>
                {cat.label}
              </a>
            ))}
          </nav>

          <section class="gs-footer-col" aria-label="Como funciona">
            <h2>Como funciona</h2>
            <p>Reunimos ofertas de lojas parceiras reconhecidas.</p>
            <p>Ao clicar, você compra direto na loja parceira, com a segurança dela.</p>
            <p>Preço e estoque são conferidos na coleta e podem mudar na loja.</p>
          </section>
        </div>

        <div class="gs-footer-partners" aria-label="Lojas parceiras">
          <span>Somos afiliados de grandes lojas:</span>
          <strong>Shopee</strong>
          <strong>Lomadee</strong>
          <strong>Awin</strong>
        </div>

        <div class="gs-footer-legal">
          <span>© Garimpo Shop AI — curadoria de ofertas de afiliados.</span>
          <nav aria-label="Links legais">
            <a href="/privacidade.html">Privacidade</a>
            <a href="/termos.html">Termos</a>
            <a href="/contato.html">Contato</a>
          </nav>
        </div>
      </div>
    </footer>
  );
}
