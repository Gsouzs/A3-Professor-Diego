import { Routes, Route, Navigate, Link } from "react-router-dom";
import { useAuth } from "./context/AuthContext";

import Login from "./pages/Login";
import Home from "./pages/Home";
import Products from "./pages/Products";
import Markets from "./pages/Markets";

import "./App.css";

function PrivateRoute({ children }) {
  const { isAuthenticated } = useAuth();
  return isAuthenticated ? children : <Navigate to="/" replace />;
}

function PublicRoute({ children }) {
  const { isAuthenticated } = useAuth();
  return isAuthenticated ? <Navigate to="/inicio" replace /> : children;
}

function Placeholder({ title }) {
  const { logout } = useAuth();

  return (
    <div className="placeholder-container">
      <h2>{title}</h2>
      <p className="placeholder-description">
        Esta funcionalidade será desenvolvida em breve.
      </p>
      <div className="placeholder-actions">
        <Link to="/inicio" className="placeholder-btn-primary">
          Voltar ao início
        </Link>
        <button
          type="button"
          onClick={logout}
          className="placeholder-btn-secondary"
        >
          Sair
        </button>
      </div>
    </div>
  );
}

function App() {
  return (
    <Routes>
      <Route
        path="/"
        element={
          <PublicRoute>
            <Login />
          </PublicRoute>
        }
      />

      <Route
        path="/inicio"
        element={
          <PrivateRoute>
            <Home />
          </PrivateRoute>
        }
      />

      <Route
        path="/minha-lista"
        element={
          <PrivateRoute>
            <Placeholder title="Minha Lista" />
          </PrivateRoute>
        }
      />

      <Route
        path="/produtos"
        element={
          <PrivateRoute>
            <Products />
          </PrivateRoute>
        }
      />

      <Route
        path="/mercados"
        element={
          <PrivateRoute>
            <Markets />
          </PrivateRoute>
        }
      />

      <Route
        path="/comparar"
        element={
          <PrivateRoute>
            <Placeholder title="Comparar Preços" />
          </PrivateRoute>
        }
      />

      <Route
        path="/enderecos"
        element={
          <PrivateRoute>
            <Placeholder title="Meus Endereços" />
          </PrivateRoute>
        }
      />

      <Route path="*" element={<Navigate to="/" replace />} />
    </Routes>
  );
}

export default App;