import { Logo } from "./icons";

export function HeaderLogo() {
  return (
    <a class="gs-header-logo" href="/" aria-label="Garimpo Shop AI — página inicial">
      <Logo tagline={false} />
    </a>
  );
}
