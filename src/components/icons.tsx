// [GARIMPO SHOP] Icones, logo e badges proprios em SVG (sem copiar logo
// oficial de terceiros, sem emoji como icone de UI). Todos acessiveis:
// decorativos levam aria-hidden; badges levam role="img" + aria-label.

const PATHS: Record<string, string[]> = {
  agro: ["M12 21v-8", "M12 13c0-3 2-5 6-5 0 4-2 6-6 5", "M12 13c0-3-2-5-6-5 0 4 2 6 6 5", "M5 21h14"],
  veiculos: ["M4 16l1.5-6A2 2 0 0 1 7.4 8.5h9.2a2 2 0 0 1 1.9 1.5L20 16", "M4 16h16v4h-2.5", "M4 20h2.5", "M7.5 20a1.8 1.8 0 1 0 0-.01", "M16.5 20a1.8 1.8 0 1 0 0-.01", "M4 13h16"],
  beleza: ["M10 3h4v4h-4z", "M9 7h6l1 3v10a1 1 0 0 1-1 1H9a1 1 0 0 1-1-1V10z", "M8 14h8"],
  bebes: ["M9 4a3 3 0 0 1 6 0v2H9z", "M9 6c-2 1-3 3-3 6a6 6 0 0 0 12 0c0-3-1-5-3-6", "M9.5 13h.01", "M14.5 13h.01", "M10 16c1.2 1 2.8 1 4 0"],
  brinquedos: ["M12 3l2.5 5.3 5.5.7-4 4 1 5.7L12 16l-5 2.7 1-5.7-4-4 5.5-.7z"],
  casa: ["M4 11l8-7 8 7", "M6 9.5V20h12V9.5", "M10 20v-5h4v5"],
  vestuario: ["M8 4L3 8l3 3 2-1v10h8V10l2 1 3-3-5-4a4 4 0 0 1-8 0z"],
  celulares: ["M8 3h8a1 1 0 0 1 1 1v16a1 1 0 0 1-1 1H8a1 1 0 0 1-1-1V4a1 1 0 0 1 1-1z", "M11 18h2"],
  construcao: ["M4 20h16", "M6 20v-6a6 6 0 0 1 4-5.7V5h4v3.3A6 6 0 0 1 18 14v6", "M3 20h18"],
  eletrodomesticos: ["M7 3h10v18H7z", "M7 10h10", "M15 6h.01", "M15 14v3"],
  eletronicos: ["M4 14v-2a8 8 0 0 1 16 0v2", "M4 14h3v6H5a1 1 0 0 1-1-1z", "M20 14h-3v6h2a1 1 0 0 0 1-1z", "M17 20a4 4 0 0 1-4 1"],
  fitness: ["M7 8v8", "M17 8v8", "M4 10v4", "M20 10v4", "M7 12h10"],
  ferramentas: ["M14.5 6.5a4 4 0 0 1 5.6-3.6l-3 3 1.4 2.4 3.4-.6a4 4 0 0 1-5.3 4.4L8 20.6a2 2 0 0 1-2.8-2.8l8.5-8.5a4 4 0 0 1 .8-2.8z"],
  games: ["M7 8h10a5 5 0 0 1 5 5c0 2.2-1.8 4-4 4-1.2 0-2.3-.5-3-1.4L14 14h-4l-1 1.6C8.3 16.5 7.2 17 6 17a5 5 0 0 1-5-5c0-2.8 2.7-4 6-4z", "M8 11v4", "M6 13h4", "M16 11h.01", "M18.5 13.5h.01"],
  comercio: ["M4 7l1-3h14l1 3", "M4 7a3 3 0 0 0 6 0 3 3 0 0 0 4 0 3 3 0 0 0 6 0", "M5 12v8h14v-8", "M10 20v-5h4v5"],
  informatica: ["M4 5h16v11H4z", "M9 20h6", "M12 16v4"],
  "instrumentos-musicais": ["M9 18V6l10-2v11", "M9 18a3 3 0 1 1-6 0 3 3 0 0 1 6 0z", "M19 15a3 3 0 1 1-6 0 3 3 0 0 1 6 0z"],
  "joias-relogios": ["M12 21a8 8 0 1 1 0-16 8 8 0 0 1 0 16z", "M12 9v4l3 2", "M10 2h4"],
  pet: ["M7 10a2 2 0 1 1 0-4 2 2 0 0 1 0 4z", "M17 10a2 2 0 1 1 0-4 2 2 0 0 1 0 4z", "M4.5 14a2 2 0 1 1 0-4 2 2 0 0 1 0 4z", "M19.5 14a2 2 0 1 1 0-4 2 2 0 0 1 0 4z", "M12 12c3 0 5.5 2.4 5.5 5 0 1.7-1.3 3-3 3-1 0-1.6-.4-2.5-.4s-1.5.4-2.5.4c-1.7 0-3-1.3-3-3 0-2.6 2.5-5 5.5-5z"],
  saude: ["M12 20s-7-4.3-9-9a5 5 0 0 1 9-3 5 5 0 0 1 9 3c-2 4.7-9 9-9 9z", "M4 12h4l2-3 3 6 2-3h5"],
  geral: ["M4 5h16v14H4z", "M4 10h16"],
  busca: ["M11 5a6 6 0 1 0 0 12 6 6 0 0 0 0-12z", "M16 16l5 5"],
  escudo: ["M12 3l7 3v6c0 4.5-3 7.5-7 9-4-1.5-7-4.5-7-9V6z", "M9 12l2 2 4-4"],
  lua: ["M20 14A8 8 0 1 1 10 4a6.5 6.5 0 0 0 10 10z"],
  sino: ["M6 16v-5a6 6 0 0 1 12 0v5l1.5 3h-15z", "M10 21a2.2 2.2 0 0 0 4 0"],
  proibido: ["M12 21a9 9 0 1 1 0-18 9 9 0 0 1 0 18z", "M6 6l12 12"],
  pausa: ["M9 5v14", "M15 5v14"],
  play: ["M8 5l11 7-11 7z"],
  anterior: ["M15 5l-7 7 7 7"],
  proximo: ["M9 5l7 7-7 7"],
  etiqueta: ["M4 4h7l9 9-7 7-9-9z", "M8 8h.01"],
};

export function Icon({ name, size = 20 }: { name: string; size?: number }) {
  const paths = PATHS[name] ?? PATHS.geral;
  return (
    <svg
      width={size}
      height={size}
      viewBox="0 0 24 24"
      fill="none"
      stroke="currentColor"
      strokeWidth="1.8"
      strokeLinecap="round"
      strokeLinejoin="round"
      aria-hidden="true"
      focusable="false"
      style="flex:0 0 auto"
    >
      {paths.map((d) => (
        <path d={d} />
      ))}
    </svg>
  );
}

/** Logo propria: lupa de garimpo + sacola de shop + faísca de AI. */
export function LogoMark({ size = 44 }: { size?: number }) {
  return (
    <svg
      width={size}
      height={size}
      viewBox="0 0 64 64"
      role="img"
      aria-label="Garimpo Shop AI"
      focusable="false"
      style="flex:0 0 auto"
    >
      <rect x="2" y="2" width="60" height="60" rx="14" fill="#000000" />
      <path d="M22 26h20l-2 22a4 4 0 0 1-4 3.6H28A4 4 0 0 1 24 48z" fill="#ee4d2d" />
      <path d="M27 26v-3a5 5 0 0 1 10 0v3" fill="none" stroke="#ffffff" strokeWidth="3.4" strokeLinecap="round" />
      <circle cx="41" cy="40" r="10" fill="#ee4d2d" fillOpacity="0.22" stroke="#ffffff" strokeWidth="3.4" />
      <path d="M48.5 47.5L56 55" stroke="#ffffff" strokeWidth="4" strokeLinecap="round" />
      <path d="M41 34.5l1.4 3.6 3.6 1.4-3.6 1.4L41 44.5l-1.4-3.6-3.6-1.4 3.6-1.4z" fill="#ffffff" />
    </svg>
  );
}

export function Logo({ compact = false, tagline = true }: { compact?: boolean; tagline?: boolean }) {
  return (
    <span class="gs-logo">
      <LogoMark size={compact ? 38 : 46} />
      <span class="gs-logo-text">
        <strong>
          Garimpo <span class="gs-logo-shop">Shop</span>{" "}
          <span class="gs-logo-ai">AI</span>
        </strong>
        {!compact && tagline && <small>@garimposhop_ai · todas as categorias</small>}
      </span>
    </span>
  );
}

const PARTNERS: Record<string, { name: string; tagline: string; color: string; glyph: string }> = {
  shopee: { name: "Shopee", tagline: "marketplace parceiro", color: "#ee4d2d", glyph: "S" },
  lomadee: { name: "Lomadee", tagline: "rede de afiliados", color: "#7c3aed", glyph: "L" },
  awin: { name: "Awin", tagline: "rede de afiliados", color: "#0f766e", glyph: "A" },
};

/** Badge/wordmark proprio do parceiro (sem copiar o logo oficial). */
export function PartnerBadge({ partner }: { partner: string }) {
  const p = PARTNERS[partner];
  if (!p) return null;
  return (
    <span
      class="gs-partner-badge"
      role="img"
      aria-label={`${p.name} — ${p.tagline} do Garimpo Shop AI`}
    >
      <svg width="44" height="44" viewBox="0 0 48 48" aria-hidden="true" focusable="false">
        <rect x="2" y="2" width="44" height="44" rx="11" fill={p.color} />
        <text
          x="24"
          y="32"
          textAnchor="middle"
          fontSize="24"
          fontWeight="700"
          fill="#ffffff"
          fontFamily="Inter, system-ui, Avenir, Helvetica, Arial, sans-serif"
        >
          {p.glyph}
        </text>
      </svg>
      <span>
        <strong>{p.name}</strong>
        <small>{p.tagline}</small>
      </span>
    </span>
  );
}
