import { useState } from "react";
import { Link } from "react-router-dom";
import { useAuth } from "../context/AuthContext";
import "./Products.css";
import cartIcon from "../assets/icons/cart.svg";

const API_BUSCA = "https://search.openfoodfacts.org/search";
const API_PRECOS = "https://prices.openfoodfacts.org/api/v1/prices";

const POR_PAGINA = 12;
const SUGESTOES = ["arroz", "feijão", "café", "leite", "macarrão"];

function limparMarca(marcas) {
  if (!marcas || marcas.length === 0) return "";
  return marcas[0].replace(/^[a-z]{2}:/, "");
}

function formatarPreco(valor, moeda) {
  if (typeof valor !== "number") return "";
  if (!moeda) return valor.toFixed(2).replace(".", ",");
  return new Intl.NumberFormat("pt-BR", {
    style: "currency",
    currency: moeda,
  }).format(valor);
}

function paginasVisiveis(atual, total) {
  const janela = 5;
  const fim = Math.min(total, Math.max(1, atual - 2) + janela - 1);
  const inicio = Math.max(1, fim - janela + 1);

  const lista = [];
  for (let numero = inicio; numero <= fim; numero += 1) {
    lista.push(numero);
  }
  return lista;
}

async function buscarProdutos(termo, pagina) {
  const consulta = `${termo} AND countries:"en:brazil"`;
  const url =
    `${API_BUSCA}?q=${encodeURIComponent(consulta)}` +
    `&page_size=${POR_PAGINA}&page=${pagina}` +
    `&fields=code,product_name,brands,image_url,quantity`;

  const resposta = await fetch(url);
  console.log(resposta)
  if (!resposta.ok) throw new Error("A busca não respondeu");

  const dados = await resposta.json();
  return {
    produtos: dados.hits || [],
    total: dados.count || 0,
    paginas: dados.page_count || 0,
  };
}

async function buscarMenorPreco(codigo) {
  try {
    const resposta = await fetch(
      `${API_PRECOS}?product_code=${codigo}&size=20&order_by=-date`
    );
    if (!resposta.ok) return null;

    const dados = await resposta.json();
    const itens = dados.items || [];
    if (itens.length === 0) return null;

    const barato = itens.reduce((menor, atual) =>
      atual.price < menor.price ? atual : menor
    );

    return {
      valor: barato.price,
      moeda: barato.currency,
      loja: barato.location?.osm_name || "Estabelecimento não informado",
      cidade: barato.location?.osm_address_city || "",
      quantos: itens.length,
    };
  } catch {
    return null;
  }
}

function Products() {
  const { logout } = useAuth();

  const [termo, setTermo] = useState("");
  const [termoBuscado, setTermoBuscado] = useState("");
  const [produtos, setProdutos] = useState([]);
  const [precos, setPrecos] = useState({});
  const [pagina, setPagina] = useState(1);
  const [paginas, setPaginas] = useState(0);
  const [total, setTotal] = useState(0);
  const [carregando, setCarregando] = useState(false);
  const [erro, setErro] = useState("");
  const [buscou, setBuscou] = useState(false);

  async function pesquisar(valor, numeroPagina) {
    const limpo = valor.trim();
    if (limpo.length < 2) return;

    setCarregando(true);
    setErro("");
    setProdutos([]);
    setPrecos({});

    try {
      const resultado = await buscarProdutos(limpo, numeroPagina);

      setProdutos(resultado.produtos);
      setTotal(resultado.total);
      setPaginas(resultado.paginas);
      setPagina(numeroPagina);
      setTermoBuscado(limpo);
      setBuscou(true);

      const resultados = await Promise.all(
        resultado.produtos.map(async (produto) => [
          produto.code,
          await buscarMenorPreco(produto.code),
        ])
      );

      setPrecos(Object.fromEntries(resultados));
    } catch {
      setErro("Não foi possível buscar agora. Tente de novo em instantes.");
    } finally {
      setCarregando(false);
    }
  }

  function aoEnviar(evento) {
    evento.preventDefault();
    pesquisar(termo, 1);
  }

  function usarSugestao(sugestao) {
    setTermo(sugestao);
    pesquisar(sugestao, 1);
  }

  function irParaPagina(numero) {
    if (carregando) return;
    if (numero < 1 || numero > paginas || numero === pagina) return;

    pesquisar(termoBuscado, numero);
    window.scrollTo({ top: 0, behavior: "smooth" });
  }

  return (
    <div className="buscar">
      <header className="buscar-topbar">
        <div className="container buscar-topbar-inner">
          <Link to="/inicio" className="buscar-brand">
            Comparaí
            <span className="buscar-brand-dot" aria-hidden="true" />
          </Link>

          <nav className="buscar-nav">
            <Link to="/inicio" className="buscar-nav-link">
              Início
            </Link>

            <Link to="/produtos" className="buscar-nav-link is-active">
              Buscar Produtos
            </Link>

            <button type="button" className="buscar-nav-exit" onClick={logout}>
              Sair
            </button>
          </nav>
        </div>
      </header>

      <main className="container buscar-main">
        <Link to="/inicio" className="buscar-voltar">
          Voltar
        </Link>

        <section className="buscar-cabecalho">
          <h1 className="buscar-titulo">Buscar Produtos</h1>
          <p className="buscar-subtitulo">
            Pesquise um produto e veja o menor preço já registrado para ele.
          </p>
        </section>

        <form className="buscar-form" onSubmit={aoEnviar}>
          <input
            type="search"
            className="buscar-campo"
            placeholder="Digite o nome do produto, por exemplo: arroz"
            value={termo}
            onChange={(evento) => setTermo(evento.target.value)}
            aria-label="Nome do produto"
          />

          <button
            type="submit"
            className="buscar-botao"
            disabled={carregando || termo.trim().length < 2}
          >
            {carregando ? "Buscando..." : "Buscar"}
          </button>
        </form>

        <div className="buscar-sugestoes">
          <span className="buscar-sugestoes-rotulo">Sugestões:</span>
          {SUGESTOES.map((sugestao) => (
            <button
              key={sugestao}
              type="button"
              className="buscar-sugestao"
              onClick={() => usarSugestao(sugestao)}
            >
              {sugestao}
            </button>
          ))}
        </div>

        {erro && <p className="buscar-erro">{erro}</p>}

        {carregando && <p className="buscar-aviso">Procurando produtos...</p>}

        {!carregando && buscou && produtos.length === 0 && !erro && (
          <p className="buscar-aviso">
            Nenhum produto encontrado para esse termo.
          </p>
        )}

        {!carregando && buscou && produtos.length > 0 && (
          <p className="buscar-total">
            {total === 1
              ? "1 produto encontrado"
              : `${total} produtos encontrados`}
            {paginas > 1 ? ` · página ${pagina} de ${paginas}` : ""}
          </p>
        )}

        <div className="row g-4 buscar-resultados">
          {produtos.map((produto) => {
            const preco = precos[produto.code];
            const marca = limparMarca(produto.brands);

            return (
              <div className="col-12 col-md-6 col-lg-4" key={produto.code}>
                <article className="produto">
                  <div className="produto-imagem">
                    {produto.image_url ? (
                      <img src={produto.image_url} alt={produto.product_name} />
                    ) : (
                      <span className="produto-sem-imagem" aria-hidden="true">
                        <img src={cartIcon} className="produto-sem-imagem-icon" alt="" width="70" height="70" />
                      </span>
                    )}
                  </div>

                  <h2 className="produto-nome">
                    {produto.product_name || "Produto sem nome"}
                  </h2>

                  {marca && <p className="produto-marca">{marca}</p>}

                  {produto.quantity && (
                    <p className="produto-quantidade">{produto.quantity}</p>
                  )}

                  <div className="produto-preco">
                    {preco ? (
                      <>
                        <span className="produto-valor">
                          {formatarPreco(preco.valor, preco.moeda)}
                        </span>
                        <span className="produto-loja">
                          {preco.loja}
                          {preco.cidade ? ` · ${preco.cidade}` : ""}
                        </span>
                        <span className="produto-registros">
                          {preco.quantos === 1
                            ? "1 preço registrado"
                            : `${preco.quantos} preços registrados`}
                        </span>
                      </>
                    ) : (
                      <span className="produto-sem-preco">
                        Sem preço registrado
                      </span>
                    )}
                  </div>

                  <span className="produto-codigo">{produto.code}</span>
                </article>
              </div>
            );
          })}
        </div>

        {paginas > 1 && (
          <nav className="buscar-paginacao" aria-label="Páginas de resultados">
            <button
              type="button"
              className="buscar-pagina buscar-pagina-passo"
              onClick={() => irParaPagina(pagina - 1)}
              disabled={carregando || pagina === 1}
            >
              Anterior
            </button>

            {paginasVisiveis(pagina, paginas).map((numero) => (
              <button
                key={numero}
                type="button"
                className={
                  numero === pagina ? "buscar-pagina is-atual" : "buscar-pagina"
                }
                onClick={() => irParaPagina(numero)}
                disabled={carregando}
                aria-current={numero === pagina ? "page" : undefined}
              >
                {numero}
              </button>
            ))}

            <button
              type="button"
              className="buscar-pagina buscar-pagina-passo"
              onClick={() => irParaPagina(pagina + 1)}
              disabled={carregando || pagina === paginas}
            >
              Próxima
            </button>
          </nav>
        )}
      </main>
    </div>
  );
}

export default Products;
