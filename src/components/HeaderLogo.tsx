import { LogoMark } from "./icons";

// Header sem texto: somente a marca grafica, ao lado do input de busca.
export function HeaderLogo() {
  return (
    <a class="gs-header-logo" href="/" aria-label="Garimpo Shop AI — página inicial">
      <LogoMark size={46} />
    </a>
  );
}
