import { Logo } from "./icons";

// [GARIMPO SHOP] Bloco institucional somente no footer da pagina.
export function Footer() {
  return (
    <footer class="gs-footer">
      <div class="gs-container">
        <Logo />
        <p>
          <strong>Garimpo Shop AI</strong>
        </p>
        <p>Curadoria inteligente de produtos verificados — ofertas de todas as categorias.</p>
        <p class="gs-footer-links">
          <a href="https://www.instagram.com/garimposhop_ai" target="_blank" rel="noopener noreferrer">
            Instagram @garimposhop_ai
          </a>
          <a href="https://www.threads.net/@garimposhop_ai" target="_blank" rel="noopener noreferrer">
            Threads @garimposhop_ai
          </a>
        </p>
        <nav class="gs-footer-links" aria-label="Links institucionais">
          <a href="/sobre.html">Sobre</a>
          <a href="/contato.html">Contato</a>
          <a href="/privacidade.html">Privacidade</a>
          <a href="/termos.html">Termos</a>
        </nav>
      </div>
    </footer>
  );
}
