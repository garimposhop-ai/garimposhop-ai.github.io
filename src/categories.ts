// [GARIMPO SHOP] Categorias canonicas do catalogo (todas as categorias).
//
// Causa raiz do bug "clicar numa categoria nao retorna produtos":
// os atalhos apontavam para nomes longos estilo marketplace
// (ex.: "/products/Beleza e Cuidado Pessoal") e o filtro comparava esse
// texto, por igualdade exata, com o campo `categoria` do db.json — que
// hoje vem generico ("geral" no db.json servido). Nenhum produto casava.
//
// Correcao no front (sem alterar o db.json): slug canonico curto na rota,
// alias dos nomes longos antigos, e derivacao da categoria a partir do
// titulo quando o db.json traz categoria generica. Categorizacao fina
// continua sendo responsabilidade do DEN na origem.

export interface Category {
  slug: string;
  label: string;
  /** Nomes alternativos aceitos (rotas antigas e valores do db.json). */
  aliases: string[];
  /** Palavras do titulo que indicam a categoria (sem acento, minusculas). */
  keywords: string[];
}

export const CATEGORIES: Category[] = [
  { slug: "agro", label: "Agro", aliases: ["agropecuaria", "agricultura"], keywords: ["trator", "semente", "racao bovina", "ordenha", "pulverizador agricola"] },
  { slug: "veiculos", label: "Veículos", aliases: ["acessorios para veiculos", "automotivo", "carros", "motos"], keywords: ["pneu", "capacete", "retrovisor", "farol automotivo", "oleo motor"] },
  { slug: "beleza", label: "Beleza", aliases: ["beleza e cuidado pessoal", "cuidado pessoal", "cosmeticos", "perfumaria"], keywords: ["perfume", "maquiagem", "batom", "shampoo", "condicionador", "skincare", "hidratante", "protetor solar", "esmalte", "secador de cabelo", "chapinha", "barbeador"] },
  { slug: "bebes", label: "Bebês", aliases: ["bebe", "infantil bebe"], keywords: ["fralda", "mamadeira", "chupeta", "carrinho de bebe", "berco", "body bebe"] },
  { slug: "brinquedos", label: "Brinquedos", aliases: ["brinquedos e hobbies", "hobbies"], keywords: ["brinquedo", "carrinho", "boneca", "lego", "quebra-cabeca", "pelucia", "caminhao cegonheiro"] },
  { slug: "casa", label: "Casa", aliases: ["casa, moveis e decoracao", "casa e decoracao", "moveis", "decoracao", "cozinha", "utilidades domesticas"], keywords: ["panela", "tapete", "sofa", "mesa", "cadeira", "luminaria", "cortina", "jogo de cama", "toalha", "fervedor", "utensilio", "organizador", "air fryer anti"] },
  { slug: "vestuario", label: "Vestuário", aliases: ["calcados, roupas e bolsas", "roupas", "calcados", "bolsas", "moda"], keywords: ["tenis", "sapato", "sandalia", "camiseta", "calca", "vestido", "bolsa", "mochila", "croche", "clutch", "alca para bolsa", "jaqueta", "bone"] },
  { slug: "celulares", label: "Celulares", aliases: ["celulares e telefones", "telefones", "smartphones"], keywords: ["celular", "smartphone", "iphone", "capinha", "pelicula celular"] },
  { slug: "construcao", label: "Construção", aliases: ["construcao e reforma", "reforma"], keywords: ["cimento", "tinta parede", "torneira", "chuveiro", "piso", "argamassa"] },
  { slug: "eletrodomesticos", label: "Eletrodomésticos", aliases: ["eletrodomestico", "eletroportateis"], keywords: ["air fryer", "fritadeira", "geladeira", "fogao", "micro-ondas", "microondas", "maquina de lavar", "aspirador", "liquidificador", "cafeteira", "forno eletrico", "ventilador", "ar condicionado"] },
  { slug: "eletronicos", label: "Eletrônicos", aliases: ["eletronicos, audio e video", "audio e video", "audio", "tv"], keywords: ["fone de ouvido", "caixa de som", "smart tv", "televisao", "camera", "drone", "smartwatch", "carregador"] },
  { slug: "fitness", label: "Fitness", aliases: ["esportes e fitness", "esportes", "academia"], keywords: ["haltere", "anilha", "colchonete", "bicicleta", "esteira", "whey", "garrafa termica academia"] },
  { slug: "ferramentas", label: "Ferramentas", aliases: ["ferramenta"], keywords: ["furadeira", "parafusadeira", "chave de fenda", "martelo", "serra eletrica", "kit ferramentas"] },
  { slug: "games", label: "Games", aliases: ["jogos", "videogame", "consoles"], keywords: ["console", "controle ps5", "controle xbox", "jogo ps5", "jogo xbox", "nintendo"] },
  { slug: "comercio", label: "Comércio", aliases: ["industria e comercio", "industria"], keywords: ["balanca comercial", "impressora termica", "leitor codigo de barras"] },
  { slug: "informatica", label: "Informática", aliases: ["computadores", "notebooks"], keywords: ["notebook", "mouse", "teclado", "monitor", "ssd", "placa de video", "roteador"] },
  { slug: "instrumentos-musicais", label: "Instrumentos Musicais", aliases: ["instrumentos", "musica"], keywords: ["violao", "guitarra", "teclado musical", "bateria musical", "flauta"] },
  { slug: "joias-relogios", label: "Joias e Relógios", aliases: ["joias", "relogios", "relogio"], keywords: ["relogio", "anel", "colar", "brinco", "pulseira", "alianca"] },
  { slug: "pet", label: "Pet", aliases: ["pet shop", "animais"], keywords: ["racao cachorro", "racao gato", "coleira", "arranhador", "aquario"] },
  { slug: "saude", label: "Saúde", aliases: ["saude e bem-estar", "bem-estar"], keywords: ["termometro", "oximetro", "massageador", "vitamina", "suplemento"] },
];

/** Categorias genericas do db.json: nao filtram nada, pedem derivacao. */
const GENERIC = new Set(["", "geral", "tech", "todas", "todos", "outros", "outro", "sem categoria", "ofertas"]);

export function normalizeText(value: string): string {
  let v = value ?? "";
  try {
    v = decodeURIComponent(v);
  } catch {
    /* rota ja decodificada ou com % solto: usa como veio */
  }
  // NFKD dobra fullwidth/ligadura (Ａ, ﬀ, K); letras de qualquer
  // alfabeto e emoji sobrevivem (busca "中文"/"🔥" nao vira vazia),
  // pontuacao/regex ("...", "%", ".*") some — quem chama trata o
  // resultado vazio como "sem termo", nunca como "tudo".
  return v
    .normalize("NFKD")
    .replace(/[̀-ͯ]/g, "")
    .toLowerCase()
    .replace(/[^\p{L}\p{N}\p{Extended_Pictographic}]+/gu, " ")
    .replace(/\s+/g, " ")
    .trim();
}

export function slugify(value: string): string {
  return normalizeText(value).replace(/[^a-z0-9 ]/g, "").replace(/ /g, "-");
}

/** Resolve slug, label ou alias antigo para a categoria canonica. */
export function resolveCategory(input: string): Category | null {
  const norm = normalizeText(input);
  if (!norm || GENERIC.has(norm)) return null;
  for (const cat of CATEGORIES) {
    if (norm === normalizeText(cat.slug) || norm === normalizeText(cat.label)) return cat;
    if (cat.aliases.some((a) => normalizeText(a) === norm)) return cat;
  }
  return null;
}

export function categoryLabel(input: string): string {
  return resolveCategory(input)?.label ?? decodeSafe(input);
}

function decodeSafe(value: string): string {
  try {
    return decodeURIComponent(value);
  } catch {
    return value;
  }
}

/**
 * Categoria efetiva de um produto: usa o campo do db.json quando ele e
 * especifico; quando vem generico ("geral"/"tech"), deriva das palavras
 * do titulo. Retorna null quando nada casa (produto so aparece na home
 * e na busca geral — nunca inventamos categoria).
 */
export function deriveCategory(rawCategory: string, title: string): Category | null {
  const fromField = resolveCategory(rawCategory);
  if (fromField) return fromField;
  if (!GENERIC.has(normalizeText(rawCategory))) {
    // Categoria especifica desconhecida: preserva como slug proprio.
    return null;
  }
  const haystack = ` ${normalizeText(title)} `;
  // Ordem importa: termos mais especificos primeiro (ex.: "tapete air
  // fryer" e casa, nao eletrodomestico; "caminhao cegonheiro" brinquedo).
  const priority = ["brinquedos", "casa", "beleza", "vestuario", "joias-relogios", "celulares", "eletrodomesticos"];
  const ordered = [...CATEGORIES].sort((a, b) => {
    const pa = priority.indexOf(a.slug);
    const pb = priority.indexOf(b.slug);
    return (pa === -1 ? 99 : pa) - (pb === -1 ? 99 : pb);
  });
  for (const cat of ordered) {
    if (cat.keywords.some((k) => haystack.includes(normalizeText(k)))) return cat;
  }
  return null;
}

export interface FilterableProduct {
  TituloProduto: string;
  CategoriaProduto: string;
  CategoriaSlug: string;
}

/** Filtro combinado categoria + busca textual (sem acento/caixa). */
export function filterProducts<T extends FilterableProduct>(
  products: T[],
  opts: { category?: string; query?: string },
): T[] {
  let out = products;
  if (opts.category) {
    const cat = resolveCategory(opts.category);
    const wanted = cat ? cat.slug : slugify(opts.category);
    // Slug malformado que normaliza para "" ("!!!", emoji, traversal
    // puro) nao casa com nada — nunca com produto de slug vazio.
    if (!wanted) return [];
    out = out.filter((p) => p.CategoriaSlug === wanted);
  }
  const q = normalizeText(opts.query ?? "");
  if ((opts.query ?? "").trim() && !q) {
    // Busca so de pontuacao/emoji-removido/regex ("...", "%", ".*"):
    // estado vazio honesto, nao o catalogo inteiro como "resultado".
    return [];
  }
  if (q) {
    // Busca por alias/label/slug da categoria ("cosmeticos",
    // "beleza e cuidado pessoal", "pet shop") retorna os produtos
    // da categoria mesmo se o titulo nao contem o termo.
    const aliasCat = resolveCategory(opts.query ?? "");
    const terms = [...new Set(q.split(" ").filter(Boolean))].slice(0, 20);
    out = out.filter((p) => {
      if (aliasCat && p.CategoriaSlug === aliasCat.slug) return true;
      // Sem expandir aliases no haystack: "bolsa" casaria com o alias
      // "bolsas" e poluiria a busca textual dentro da categoria.
      const hay = normalizeText(`${p.TituloProduto} ${p.CategoriaProduto}`);
      return terms.every((t) => hay.includes(t));
    });
  }
  return out;
}
