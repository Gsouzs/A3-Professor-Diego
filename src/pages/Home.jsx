import { Link } from "react-router-dom";
import { useAuth } from "../context/AuthContext";
import "./Home.css";

const destinos = [
  {
    title: "Minha Lista",
    description: "Criar, editar e organizar listas",
    icon: "🛒",
    path: "/minha-lista",
  },
  {
    title: "Buscar Produtos",
    description: "Pesquisar produtos em um catálogo",
    icon: "🔎",
    path: "/produtos",
  },
  {
    title: "Mercados Próximos",
    description: "Encontrar supermercados próximos",
    icon: "🏪",
    path: "/mercados",
  },
  {
    title: "Comparar Preços",
    description: "Comparar valores entre estabelecimentos",
    icon: "📊",
    path: "/comparar",
  },
  {
    title: "Meus Endereços",
    description: "Cadastrar e gerenciar endereços",
    icon: "📍",
    path: "/enderecos",
  },
];

function Home() {
  const { logout } = useAuth();

  return (
    <div className="home">
      <header className="home-topbar">
        <div className="container home-topbar-inner">
          <Link to="/inicio" className="home-brand">
            Comparaí
            <span className="home-brand-dot" aria-hidden="true" />
          </Link>

          <nav className="home-nav">
            <Link to="/inicio" className="home-nav-link is-active">
              Início
            </Link>

            <Link to="/minha-lista" className="home-nav-link">
              Minha Lista
            </Link>

            <button type="button" className="home-nav-exit" onClick={logout}>
              Sair
            </button>
          </nav>
        </div>
      </header>

      <main className="container home-main">
        <section className="home-hero">
          <div className="home-hero-content">
            <h1 className="home-hero-title">Comparaí</h1>

            <p className="home-hero-text">
              Monte sua lista, veja os preços e descubra onde comprar mais perto.
            </p>
          </div>
        </section>

        <div className="home-section-head">
          <p className="home-section-label">O que você deseja fazer hoje?</p>
          <span className="home-section-rule" />
        </div>

        <div className="row g-4 justify-content-center">
          {destinos.map((destino) => (
            <div className="col-12 col-md-6 col-lg-4" key={destino.path}>
              <Link to={destino.path} className="home-card">
                <span className="home-card-icon" aria-hidden="true">
                  {destino.icon}
                </span>

                <h3 className="home-card-title">{destino.title}</h3>

                <p className="home-card-text">{destino.description}</p>

                <span className="home-card-open">Abrir</span>
              </Link>
            </div>
          ))}
        </div>

        <section className="home-summary">
          <span className="home-summary-icon" aria-hidden="true">
            🧾
          </span>

          <div>
            <h2 className="home-summary-title">Resumo das compras</h2>

            <p className="home-summary-text">
              Sua lista está vazia.{" "}
              <Link to="/minha-lista" className="home-summary-link">
                Adicione o primeiro produto
              </Link>{" "}
              para ver o resumo aqui.
            </p>
          </div>
        </section>
      </main>
    </div>
  );
}

export default Home;