import {
  LocationProvider,
  Router,
  Route,
  hydrate,
  prerender as ssr,
} from "preact-iso";

import { Home } from "./pages/Home/index.jsx";
import { NotFound } from "./pages/_404.jsx";

import "bootstrap/dist/css/bootstrap.min.css";
//import 'bootstrap/dist/js/bootstrap.bundle.min.js';
import "bootstrap/dist/css/bootstrap.min.css";
//import "bootstrap/dist/js/bootstrap.bundle.min.js";



import "./style.css";
import "./webapp.css";

import { ListProducts } from "./pages/Products/ListProducts.js";
import { ViewProduct } from "./pages/Product/ViewProduct.js";
import { ListProdutosAfiliadosPorCategoriaRender } from "./pages/Products/ListProdutosAfiliadosPorCategoriaRender.js";
import { ListProdutosAfiliadosPorTituloRender } from "./pages/Products/ListProdutosAfiliadosPorTituloRender.js";
import { useEffect } from "preact/hooks";
import { Footer } from "./components/Footer.js";

export function App() {
  // para nao executar o bootstrap na fase de build, e causar o erro de document
  useEffect(() => { if (typeof window !== "undefined") { import("bootstrap/dist/js/bootstrap.bundle.min.js"); } }, []);
  return (
    <LocationProvider>
      <main>
        <Router>
          {/* rota para página inicial */}
          <Route path="/" component={Home} />

          {/* rota dinâmica para produtos
           * com suporte a query e filter
           */}
          <Route
            path="/products/:category"
            component={ListProdutosAfiliadosPorCategoriaRender}
          />
          <Route
            path="/products/q/:title_like"
            component={ListProdutosAfiliadosPorTituloRender}
          />

          {/* rota dinâmica para detalhes do produto */}
          <Route path="/view-product/:id" component={ViewProduct} />

          <Route default component={NotFound} />
        </Router>
        <Footer />
      </main>
    </LocationProvider>
  );
}

if (typeof window !== "undefined") {
  hydrate(<App />, document.getElementById("app"));
}

export async function prerender(data) {
  return await ssr(<App {...data} />);
}
