import { Header } from "../../components/Header";
import { HomeContainer } from "../../components/HomeContainer";

export function Home() {
  return (
    <div class="container container-fluid">
      {/* Header global com menu e busca */}
      <Header />

      {/* Conteúdo principal da Home */}
      <HomeContainer />
    </div>
  );
}

function Resource(props) {
  return (
    <a href={props.href} target="_blank" class="resource">
      <h2>{props.title}</h2>
      <p>{props.description}</p>
    </a>
  );
}
