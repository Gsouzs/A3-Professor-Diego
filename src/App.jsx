
import { Routes, Route, Navigate } from "react-router-dom";

import Login from "./pages/Login";
import Home from "./pages/Home";
import MinhaLista from "./pages/minha-lista/page.jsx";

function Placeholder({ title }) {
  return (
    <div className="container py-5">
      <h2>{title}</h2>
      <p className="text-muted">
        Esta funcionalidade será desenvolvida em breve.
      </p>
      <a href="/inicio" className="btn btn-outline-primary">
        Voltar ao início
      </a>
    </div>
  );
}

function App() {
  return (
    <Routes>
      <Route path="/" element={<Login />} />
      <Route path="/inicio" element={<Home />} />

      <Route
        path="/minha-lista"
        element={<MinhaLista />} />

      <Route
        path="/produtos"
        element={<Placeholder title="Buscar Produtos" />}
      />

      <Route
        path="/mercados"
        element={<Placeholder title="Mercados Próximos" />}
      />

      <Route
        path="/comparar"
        element={<Placeholder title="Comparar Preços" />}
      />

      <Route
        path="/enderecos"
        element={<Placeholder title="Meus Endereços" />}
      />

      <Route path="*" element={<Navigate to="/" replace />} />
    </Routes>
  );
}

export default App;
