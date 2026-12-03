import { Routes, Route, Navigate, Link } from "react-router-dom";
import { useAuth } from "./context/AuthContext";
import { MainLayout } from "./layouts/MainLayout";

import Login from "./pages/Login";
import Home from "./pages/Home";
import Products from "./pages/Products";
import Markets from "./pages/Markets";
import ShoppingList from "./pages/ShoppingList";

import "./App.css";

function PublicRoute({ children }) {
  const { isAuthenticated } = useAuth();
  return isAuthenticated ? <Navigate to="/inicio" replace /> : children;
}

function Placeholder({ title }) {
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

      <Route element={<MainLayout />}>
        <Route path="/inicio" element={<Home />} />
        <Route path="/minha-lista" element={<ShoppingList />} />
        <Route path="/produtos" element={<Products />} />
        <Route path="/mercados" element={<Markets />} />
        <Route path="/comparar" element={<Placeholder title="Comparar Preços" />} />
        <Route path="/enderecos" element={<Placeholder title="Meus Endereços" />} />
      </Route>

      <Route path="*" element={<Navigate to="/" replace />} />
    </Routes>
  );
}

export default App;