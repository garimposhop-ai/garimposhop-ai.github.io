import { HeaderSearchBar } from "./HeaderSearchBar";
import { HeaderShortcutList } from "./HeaderShortcuts";
import { HeaderLogo } from "./HeaderLogo";

import "./Header.css";

// [GARIMPO SHOP] Header no padrao estrutural de marketplace (Shopee):
// faixa superior utilitaria, linha principal logo + busca central +
// acoes sociais e faixa de atalhos de categorias. Brand, tipografia
// e cores proprios, sem copiar assets de terceiros. Sticky, sem
// sobreposicao em nenhum viewport.
export function Header() {
  return (
    <header class="gs-header">
      <div class="gs-header-utility">
        <div class="gs-container gs-header-utility-inner">
          <span>Curadoria de ofertas verificadas</span>
          <nav aria-label="Links rápidos">
            <a href="/sobre.html">Sobre</a>
            <a href="/contato.html">Contato</a>
            <a
              href="https://www.instagram.com/garimposhop_ai"
              target="_blank"
              rel="noopener noreferrer"
            >
              Instagram
            </a>
            <a
              href="https://www.threads.net/@garimposhop_ai"
              target="_blank"
              rel="noopener noreferrer"
            >
              Threads
            </a>
          </nav>
        </div>
      </div>
      <div class="gs-container">
        <div class="gs-header-top">
          <HeaderLogo />
          <HeaderSearchBar />
          <nav class="gs-header-actions" aria-label="Redes sociais">
            <a
              href="https://www.instagram.com/garimposhop_ai"
              target="_blank"
              rel="noopener noreferrer"
              aria-label="Instagram @garimposhop_ai"
            >
              Instagram
            </a>
            <a
              href="https://www.threads.net/@garimposhop_ai"
              target="_blank"
              rel="noopener noreferrer"
              aria-label="Threads @garimposhop_ai"
            >
              Threads
            </a>
          </nav>
        </div>
        <HeaderShortcutList />
      </div>
    </header>
  );
}
