import { HeaderSearchBar } from "./HeaderSearchBar";
import { HeaderShortcutList } from "./HeaderShortcuts";
import { HeaderLogo } from "./HeaderLogo";

import "./Header.css";

// [GARIMPO SHOP] Header sticky (nao fixed): ocupa o proprio espaco no
// fluxo, logo e busca nunca se sobrepoem, em nenhum viewport.
export function Header() {
  return (
    <header class="gs-header">
      <div class="gs-container">
        <div class="gs-header-top">
          <HeaderLogo />
          <HeaderSearchBar />
        </div>
        <HeaderShortcutList />
      </div>
    </header>
  );
}
