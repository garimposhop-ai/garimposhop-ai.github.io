// ProductService.tsx
import { Product } from "../types/TypeProduct";

// Nomes possiveis
const PRODUCT_NAMES = [
  "Celular",
  "Camiseta",
  "Geladeira",
  "Harry Potter",
  "Raquete",
];

// Categorias possíveis
const CATEGORIES = [
  "Eletrônicos",
  "Roupas",
  "Eletrodomésticos",
  "Livros",
  "Esportes",
];

// Função para gerar lista mockada
function generateMockProducts(total: number): Product[] {
  const products: Product[] = [];
  for (let i = 1; i <= total; i++) {
    const category = CATEGORIES[Math.floor(Math.random() * CATEGORIES.length)];
    const name = `${PRODUCT_NAMES[Math.floor(Math.random() * PRODUCT_NAMES.length)]}`;
    products.push({ id: i, name, category });
  }
  return products;
}

// Mock inicial
const MOCK_PRODUCTS: Product[] = generateMockProducts(200);

export const ProductServiceMock = {
  // Retorna todos os produtos, com filtro opcional
  getAll: (
    query: string,
    filterType: string,
    filterValue: string,
  ): Product[] => {
    let filtered = MOCK_PRODUCTS;
    let filteredByName = null;
    let filteredByCategory = null;

    // arrow function sem {} o retorno e implicito
    if (query.length > 0) {
      filteredByName = filtered.filter((p) =>
        p.name.toLowerCase().includes(query.toLowerCase()),
      );
      return filteredByName;
    }

    // arrow function com {} o retorno e explicito
    if (filterType.toLowerCase() === "category" && filterValue.length > 0) {
      filteredByCategory = filtered.filter((p) => {
        return (
          p.category.trim().toLowerCase() === filterValue.trim().toLowerCase()
        );
      });
      return filteredByCategory;
    }

    return MOCK_PRODUCTS;
  },

  // Busca produto por ID
  getById: (id: number): Product | undefined => {
    return MOCK_PRODUCTS.find((p) => p.id === id);
  },
};
