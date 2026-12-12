// src/components/HomeContainer.tsx
import { h } from "preact";
import { Carousel } from "./Carousel";
import { CardProduct } from "./CardProduct";
import { CardPartner } from "./CardPartner";
import { DivOurService } from "./DivOurService";
import banner3 from "../assets/carosel/3.jpg";
import { useEffect, useState } from "preact/hooks";
import { fetchProductsRandoms } from "../services/ServiceProdutosAfiliadosRandomized";
import { ProdutoAfiliadoForList } from "../types/TypeProduct";
import { CardBrand } from "./CardBrand";

export function HomeContainer() {

  let [products, setProducts] = useState<ProdutoAfiliadoForList[]>([]);
  let [firstPart, setFirstPart] = useState<ProdutoAfiliadoForList[]>([]);
  let [secondPart, setSecondPart] = useState<ProdutoAfiliadoForList[]>([]);

  
  useEffect(() => {
    let data: ProdutoAfiliadoForList[] = [];
    async function load() {
      try {
        data = await fetchProductsRandoms()
        setProducts(data)
      } catch (error) {
        console.log(error);
      } finally {        
        let fp = data.slice(0,3); // pega do índice 0 até 2 
        setFirstPart(fp)
        let sp = data.slice(-3, 6); // pega do índice 3 até 5
        setSecondPart(sp)
        return data
      }
    }
    load();  



  },[]) 
  // O useEffect com [] roda uma vez quando o componente é montado.
  // Se a página for recarregada, o componente monta de novo → o efeito dispara novamente.
  // Isso é o padrão para “executar algo ao carregar a página”.

  return (
    <div class="">
      <div class="container-fluid">
        <div class="col-12 col-md-12 col-sm-12">
          <div class="row">
            <Carousel />
          </div>
        </div>

        <div class="row">
          <h3> 🔥 Nossos destaques</h3>
          <h4>Confira três ofertas selecionadas especialmente para você, direto das melhores lojas online!</h4>
          {firstPart.map((fpr) => (            
          <CardProduct
            key={fpr.Uuid}
            id={fpr.Uuid}
            title={fpr.TituloProduto}
            description={fpr.CategoriaProduto}
            image={fpr.LinkImagemProduto}
          />
          ))}
        </div>
        <hr />

        <div class="row">
          <h3> ⭐ Os favoritos</h3>
          <h4>Confira os produtos mais clicados e desejados pelos nossos usuários, direto das melhores lojas online!</h4>
          {secondPart.map((spr) => (            
          <CardProduct
            key={spr.Uuid}
            id={spr.Uuid}
            title={spr.TituloProduto}
            description={spr.CategoriaProduto}
            image={spr.LinkImagemProduto}
          />
          ))}
        </div>
        <hr />

        <div class="row">
          <h3> ⭐ Veja produtos de grandes marcas </h3>
          <h4>Explore os favoritos dos nossos usuários: Apple, Motorola e Samsung. Três gigantes da tecnologia com ofertas imperdíveis!</h4>

          <CardBrand image="src/assets/brands/apple.jpg" route={`/products/q/Apple`}/>
          <CardBrand image="src/assets/brands/moto.jpg" route={`/products/q/Motorola`}/>
          <CardBrand image="src/assets/brands/sam.jpg" route={`/products/q/Samsung`}/>
        </div>
        <hr />
        
        <div class="row">
          <h3> 🤝 Somos afiliados de grandes lojas</h3>
          <h4>
            Reunimos ofertas de e‑commerces reconhecidos e confiáveis, para que você encontre tudo em um só lugar. Ao clicar em nossos links, você é direcionado diretamente para as lojas parceiras, garantindo segurança e praticidade na sua compra.
          </h4>

          <CardPartner image="./src/assets/partners/5.jpg" />
          <CardPartner image="./src/assets/partners/8.jpg" />
          <CardPartner image="./src/assets/partners/9.jpg" />
        </div>
        <hr />

<div class="row">
  <h2> O que oferecemos </h2>

  <DivOurService
    emoji="🔎"
    title="Variedade em um só lugar"
    text="Compare ofertas de diversas lojas online confiáveis, reunidas em um só espaço"
  />

  <DivOurService
    emoji="🛡️"
    title="Privacidade garantida"
    text="Navegue sem cookies de rastreamento ou coleta invasiva de dados"
  />

  <DivOurService
    emoji="📭"
    title="Sem spam"
    text="Mostramos apenas ofertas relevantes, sem excesso de mensagens ou e-mails indesejados"
  />

  <DivOurService
    emoji="🌙"
    title="Modo escuro disponível"
    text="Experiência confortável para os olhos, com design moderno e acessível"
  />

  <DivOurService
    emoji="🚫"
    title="Sem anúncios invasivos"
    text="Ambiente limpo e focado apenas nos produtos que você procura"
  />

  <DivOurService
    emoji="🔕"
    title="Sem pop-ups ou notificações"
    text="Navegue sem interrupções, com total tranquilidade"
  />
</div>

      </div>
    </div>
  );
}
