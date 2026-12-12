// src/components/ShortcutList.tsx
import { h } from "preact";

interface Shortcut {
  label: string;
  icon?: string; // opcional: pode ser um emoji ou URL de imagem
  link: string;
}

const atalhos: Shortcut[] = [
  { label: "Agro", icon: "🚗", link: "/products/Agro" },
  { label: "Veículos", icon: "🚗", link: "/products/Acessórios para Veículos" },
  { label: "Beleza", icon: "💄", link: "/products/Beleza e Cuidado Pessoal" },
  { label: "Bebês", icon: "🚗", link: "/products/Bebês" },
  { label: "Brinquedos", icon: "🚗", link: "/products/Brinquedos e Hobbies" },
  { label: "Casa", icon: "🛋️", link: "/products/Casa, Móveis e Decoração" },
  {
    label: "Vestuário",
    icon: "🛋️",
    link: "/products/Calçados, Roupas e Bolsas",
  },
  { label: "Celulares", icon: "📱", link: "/products/Celulares e Telefones" },
  { label: "Construção", icon: "🏗️", link: "/products/Construção" },
  { label: "Eletrodomésticos", icon: "🔌", link: "/products/Eletrodomésticos" },
  {
    label: "Eletrônicos",
    icon: "🎧",
    link: "/products/Eletrônicos, Áudio e Vídeo",
  },
  { label: "Fitness", icon: "🏋️", link: "/products/Esportes e Fitness" },
  { label: "Ferramentas", icon: "🛠️", link: "/products/Ferramentas" },
  { label: "Games", icon: "🎮", link: "/products/Games" },
  { label: "Comércio", icon: "🏭", link: "/products/Indústria e Comércio" },
  { label: "Informática", icon: "💻", link: "/products/Informática" },
  {
    label: "Instrumentos Musicais",
    icon: "💻",
    link: "/products/Instrumentos Musicais",
  },
  { label: "Joias", icon: "💻", link: "/products/Joias e Relógios" },
  { label: "Pet", icon: "💻", link: "/products/Pet Shop" },
  { label: "Saúde", icon: "⚕️", link: "/products/Saúde" },
];

export function HeaderShortcutList() {
  return (
    <div class="row w-50">
      <div class="col-12 col-md-12 col-sm-12 bg-dark text-light py-0">
        <div
          class="d-flex flex-row overflow-auto px-0 mx-0 p-0"
          style="white-space: nowrap; scrollbar-width: none;"
        >
          {atalhos.map((item) => (
            <a
              href={item.link}
              class="d-flex align-items-center mx-0 p-2 bg-dark rounded text-light"
              style="flex: 0 0 auto; cursor: pointer; text-decoration: none;"
            >
              <span style="font-size: 20px;" class="me-2">
                {item.icon}
              </span>
              <span>{item.label}</span>
            </a>
          ))}
        </div>
      </div>
    </div>
  );
}
