
import { Link } from "react-router-dom";


export default function MinhaLista() {

    function listarProdutos() {
        console.log('chama api');
    }

  return (
    <div className="container py-5">
      <header className="mb-5">
        <h1 className="fw-bold text-primary">Comparaí</h1>
        <p className="text-muted">
          O que você deseja fazer hoje? dfdfd
        </p>
      </header>
      <button onClick={listarProdutos} className="btn btn-primary">Listar Produtos</button>
    </div>
  )
}