import { Routes, Route, Navigate, Link } from "react-router-dom";
import { useAuth } from "./context/AuthContext";

import Login from "./pages/Login";
import Home from "./pages/Home";
import MinhaLista from "./pages/minha-lista/page.jsx";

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
    <div
      style={{
        minHeight: "100vh",
        display: "flex",
        flexDirection: "column",
        alignItems: "center",
        justifyContent: "center",
        gap: "12px",
        padding: "24px",
        backgroundColor: "var(--color-paper)",
        textAlign: "center",
      }}
    >
      <h2>{title}</h2>
      <p style={{ color: "var(--color-slate)" }}>
        Esta funcionalidade será desenvolvida em breve.
      </p>
      <div style={{ display: "flex", gap: "12px", marginTop: "8px" }}>
        <Link
          to="/inicio"
          style={{
            padding: "10px 20px",
            backgroundColor: "var(--color-emerald-deep)",
            color: "var(--color-white)",
            borderRadius: "10px",
            fontFamily: "var(--font-display)",
            fontWeight: 600,
            fontSize: "14px",
          }}
        >
          Voltar ao início
        </Link>
        <button
          type="button"
          onClick={logout}
          style={{
            padding: "10px 20px",
            backgroundColor: "var(--color-white)",
            color: "var(--color-graphite)",
            border: "1px solid var(--color-mist)",
            borderRadius: "10px",
            fontSize: "14px",
            cursor: "pointer",
          }}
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
            <MinhaLista />          </PrivateRoute>
        }
      />
git add src/App.jsx
git commit --no-edit
npm run dev
      <Route
        path="/produtos"
        element={
          <PrivateRoute>
            <Placeholder title="Buscar Produtos" />
          </PrivateRoute>
        }
      />

      <Route
        path="/mercados"
        element={
          <PrivateRoute>
            <Placeholder title="Mercados Próximos" />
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