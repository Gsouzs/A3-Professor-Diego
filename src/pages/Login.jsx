
import { useNavigate } from "react-router-dom";

function Login() {
  const navigate = useNavigate();

  return (
    <div className="container-fluid min-vh-100 d-flex align-items-center justify-content-center bg-light">
      <div className="card shadow border-0 p-4 text-center" style={{ width: "100%", maxWidth: "420px" }}>
        
        <div className="mb-4">
          <h1 className="fw-bold text-primary">Comparaí</h1>
          <p className="text-muted">
            Compare preços e economize nas suas compras.
          </p>
        </div>

        <button
          className="btn btn-primary btn-lg w-100"
          onClick={() => navigate("/inicio")}
        >
          Entrar
        </button>

        <small className="text-muted mt-3">
          Bem-vindo ao Comparaí!
        </small>

      </div>
    </div>
  );
}

export default Login;
