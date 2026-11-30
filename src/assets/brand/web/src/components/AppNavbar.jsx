import BrandLogo from './BrandLogo';

/** Exemplo: navbar responsiva do Bootstrap 5 com a logo da marca. */
export default function AppNavbar() {
  return (
    <nav className="navbar navbar-expand-lg bg-body border-bottom sticky-top">
      <div className="container">
        <a className="navbar-brand py-0" href="/" aria-label="Comparaí — página inicial">
          {/* Celular: só o símbolo · Desktop: logo horizontal */}
          <BrandLogo variant="symbol-compact" height={34} className="d-lg-none" />
          <BrandLogo variant="horizontal" height={36} className="d-none d-lg-block" />
        </a>
        <button className="navbar-toggler" type="button" data-bs-toggle="collapse" data-bs-target="#nav"
                aria-controls="nav" aria-expanded="false" aria-label="Abrir menu">
          <span className="navbar-toggler-icon" />
        </button>
        <div className="collapse navbar-collapse" id="nav">
          <ul className="navbar-nav ms-auto align-items-lg-center gap-lg-2">
            <li className="nav-item"><a className="nav-link" href="/comparar">Comparar preços</a></li>
            <li className="nav-item"><a className="nav-link" href="/listas">Minhas listas</a></li>
            <li className="nav-item"><a className="nav-link" href="/mercados">Mercados próximos</a></li>
            <li className="nav-item"><a className="btn btn-primary ms-lg-2" href="/entrar">Entrar</a></li>
          </ul>
        </div>
      </div>
    </nav>
  );
}
