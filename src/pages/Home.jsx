import { useEffect, useState } from "react";
import { Link } from "react-router-dom";
import { useAuth } from "../context/AuthContext";
import { fetchListEstimates, loadShoppingList } from "../services/shoppingListService";
import { formatBRL } from "../utils/formatters";
import "./Home.css";

const destinos = [
  {
    title: "Minha Lista",
    description: "Criar, editar e organizar listas",
    icon: "V",
    path: "/minha-lista",
  },
  {
    title: "Buscar Produtos",
    description: "Pesquisar produtos em um catálogo",
    icon: "W",
    path: "/produtos",
  },
  {
    title: "Mercados Próximos",
    description: "Encontrar supermercados próximos",
    icon: "X",
    path: "/mercados",
  },
];

function Home() {
  const { logout } = useAuth();
  const [items] = useState(() => loadShoppingList());
  const [estimates, setEstimates] = useState({
    totalEstimated: 0,
    remainingTotal: 0,
    bestMarket: null,
  });

  useEffect(() => {
    let active = true;

    fetchListEstimates(items).then((data) => {
      if (active) {
        setEstimates(data);
      }
    });

    return () => {
      active = false;
    };
  }, [items]);

  const totalItems = items.length;
  const checkedCount = items.filter((item) => item.checked).length;

  return (
    <div className="home">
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
            A
          </span>

          <div>
            <h2 className="home-summary-title">Resumo das compras</h2>

            {totalItems === 0 ? (
              <p className="home-summary-text">
                Sua lista está vazia.{" "}
                <Link to="/minha-lista" className="home-summary-link">
                  Adicione o primeiro produto
                </Link>{" "}
                para ver o resumo aqui.
              </p>
            ) : (
              <p className="home-summary-text">
                Você tem{" "}
                <strong>
                  {totalItems} {totalItems === 1 ? "item" : "itens"}
                </strong>{" "}
                na lista ({checkedCount}{" "}
                {checkedCount === 1 ? "comprado" : "comprados"}) · Total
                estimado de{" "}
                <strong>{formatBRL(estimates.totalEstimated)}</strong>.{" "}
                <Link to="/minha-lista" className="home-summary-link">
                  Ver minha lista
                </Link>
              </p>
            )}
          </div>
        </section>
      </main>
    </div>
  );
}

export default Home;