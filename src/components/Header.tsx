import { useLocation } from "preact-iso";
import { useState } from "preact/hooks";
import { HeaderSearchBar } from "./HeaderSearchBar";
import { HeaderShortcutList } from "./HeaderShortcuts";
import { HeaderLogo } from "./HeaderLogo";

import "./Header.css";

export function Header() {
  const { url } = useLocation();
  const [busca, setBusca] = useState("");

  function handleSearch(e: Event) {
    e.preventDefault();
    // Busca local sobre o db.json (sem API de produtos)
  }

  return (
    <div class="" id="header">
      <div class="container container-fluid">
        <nav class="navbar navbar-dark bg-dark fixed-top">
          <div class="container-fluid">
            <div class="row align-items-center">
              {/* Logo */}
              <div class="col-4 col-md-3 col-sm-3 mb-2 mb-md-0">
                <HeaderLogo />
              </div>
              {/* Barra de busca */}
              <div class="col-8 col-md-8 col-sm-8 mb-2 mb-md-0">
                <HeaderSearchBar />
              </div>
            </div>
            {/* Lista de atalhos horizontais */}
            <div class="row mt-0">
              <div class="col-12 col-md-12">
                <HeaderShortcutList />
              </div>
            </div>
          </div>
          <div class="container-fluid"></div>
        </nav>
      </div>
    </div>
  );
}
