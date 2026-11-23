
import { Link } from "react-router-dom";

const pages = [
  {
    title: "Minha Lista",
    description: "Organize os produtos que deseja comprar.",
    icon: "🛒",
    path: "/minha-lista",
  },
  {
    title: "Buscar Produtos",
    description: "Pesquise produtos e consulte informações.",
    icon: "🔎",
    path: "/produtos",
  },
  {
    title: "Mercados Próximos",
    description: "Encontre supermercados perto de você.",
    icon: "🏪",
    path: "/mercados",
  },
  {
    title: "Comparar Preços",
    description: "Compare valores entre estabelecimentos.",
    icon: "📊",
    path: "/comparar",
  },
  {
    title: "Meus Endereços",
    description: "Cadastre e gerencie seus endereços.",
    icon: "📍",
    path: "/enderecos",
  },
];

function Home() {
  return (
    <div className="container py-5">
      <header className="mb-5">
        <h1 className="fw-bold text-primary">Comparaí</h1>
        <p className="text-muted">
          O que você deseja fazer hoje?
        </p>
      </header>

      <div className="row g-4">
        {pages.map((page) => (
          <div className="col-12 col-md-6 col-lg-4" key={page.path}>
            <Link
              to={page.path}
              className="text-decoration-none text-dark"
            >
              <div className="card h-100 shadow-sm border-0 p-3">
                <div className="card-body">
                  <div className="fs-1 mb-3">{page.icon}</div>

                  <h5 className="fw-bold">{page.title}</h5>

                  <p className="text-muted mb-0">
                    {page.description}
                  </p>
                </div>
              </div>
            </Link>
          </div>
        ))}
      </div>
    </div>
  );
}

export default Home;
