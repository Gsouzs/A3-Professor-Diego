import { Link, NavLink } from "react-router-dom";
import { useAuth } from "../../context/AuthContext";
import { Logo } from "./Logo";
import "./Header.css";

export function Header() {
  const { logout } = useAuth();

  return (
    <header className="app-topbar">
      <div className="container app-topbar-inner">
        <Link to="/inicio" className="app-brand">
          <Logo variant="symbol" height={30} />
          Comparaí
        </Link>

        <nav className="app-nav">
          <NavLink
            to="/inicio"
            className={({ isActive }) =>
              `app-nav-link ${isActive ? "is-active" : ""}`
            }
          >
            Início
          </NavLink>

          <NavLink
            to="/minha-lista"
            className={({ isActive }) =>
              `app-nav-link ${isActive ? "is-active" : ""}`
            }
          >
            Minha Lista
          </NavLink>

          <NavLink
            to="/mercados"
            className={({ isActive }) =>
              `app-nav-link ${isActive ? "is-active" : ""}`
            }
          >
            Mercados
          </NavLink>

          <button type="button" className="app-nav-exit" onClick={logout}>
            Sair
          </button>
        </nav>
      </div>
    </header>
  );
}