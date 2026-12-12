// types.ts
export type Product = {
  id: number;
  name: string;
  category: string;
};

export type ProdutoAfiliadoForList = {
  Uuid: string;
  TituloProduto: string;
  PrecoProduto: number;
  LinkImagemProduto: string;
  CategoriaProduto: string;
  CategoriaSlug: string;
  IdOrigemPlataformaProduto: string;
  Ativo: boolean;
  CreatedAt: string;
  UpdatedAt: string;
  Comissao: number;
};

export type ProdutoAfiliadoForDetail = {
  Id: number;
  Uuid: string;
  UserModelID: number;
  TituloProduto: string;
  DescricaoProduto: string;
  PrecoProduto: number;
  LinkImagemProduto: string;
  LinkAfiliadoProduto: string;
  CategoriaProduto: string;
  CategoriaSlug: string;
  IdOrigemPlataformaProduto: string;
  Ativo: boolean;
  CreatedAt: string;
  UpdatedAt: string;
  Comissao: number;
};
