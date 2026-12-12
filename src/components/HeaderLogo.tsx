// src/components/HeaderLogo.tsx
import { h } from "preact";

import logo from "../assets/logo.jpg";

interface LogoProps {
  image?: string; // URL da imagem da logo
  text?: string; // Texto alternativo ou nome da marca
  link?: string; // Link para onde a logo aponta
}

export function HeaderLogo({
  image = "",
  text = "Garimpo Shop AI",
  link = "/",
}: LogoProps) {
  return (
    <div class="col-1">
      <a class="navbar-brand d-flex align-items-center" href="/">
        <img
          class="rounded-circle"
          width="90px"
          height="90px"
          src={logo}
          alt="Garimpo Shop AI"
        />
      <span class="text-light ms-2 fw-bold">Garimpo Shop AI<br /><small class="fw-normal">@garimposhop_ai</small></span></a>
    </div>
  );
}
