import { useEffect, useState } from "react";
import { Link } from "react-router-dom";
import "./Products.css";
import cartIcon from "../assets/icons/cart.svg";

const API_PRECOS_LOCAL = "/api-precos/shopping";
const API_PRECOS_DIRETA = "https://grocery-pricing-api.p.rapidapi.com/shopping";

const CHAVE_LISTA = "comparai:lista";
const CHAVE_CACHE = "comparai:cache-precos";
const CHAVE_CONSUMO = "comparai:consumo";
const CHAVE_API_KEY = "comparai:rapidapi-key";

const PAIS = "br";
const LIMITE_MENSAL = 20;
const MOSTRAR_CONSUMO = true;
const VALIDADE_CACHE = 7 * 24 * 60 * 60 * 1000;
const MAXIMO_CACHE = 40;
const SUGESTOES = ["arroz", "feijão", "café", "leite", "açúcar"];

function formatarPreco(valor) {
  if (typeof valor !== "number") return "";
  return new Intl.NumberFormat("pt-BR", {
    style: "currency",
    currency: "BRL",
  }).format(valor);
}

function paraNumero(texto) {
  if (typeof texto === "number") return texto;
  if (typeof texto !== "string") return null;

  const limpo = texto.replace(/[^\d,.]/g, "");
  if (limpo === "") return null;

  let normalizado;
  if (limpo.includes(",")) {
    normalizado = limpo.replace(/\./g, "").replace(",", ".");
  } else if (/\.\d{3}$/.test(limpo) && limpo.replace(".", "").length > 3) {
    normalizado = limpo.replace(/\./g, "");
  } else {
    normalizado = limpo;
  }

  const valor = Number(normalizado);
  return Number.isFinite(valor) && valor > 0 ? valor : null;
}

function nomeApresentavel(texto) {
  const limpo = (texto || "").trim();
  if (limpo === "") return "Produto sem nome";
  if (limpo === limpo.toUpperCase()) {
    const minusculo = limpo.toLowerCase();
    return minusculo.charAt(0).toUpperCase() + minusculo.slice(1);
  }
  return limpo;
}

function extrairUnidade(texto) {
  const achado = (texto || "").match(
    /(\d+(?:[.,]\d+)?)\s*(kg|g|ml|l|un|pct|cx|dz)\b/i
  );
  if (!achado) return "";
  return `${achado[1].replace(".", ",")} ${achado[2].toLowerCase()}`;
}

function lerLista() {
  try {
    const bruto = window.localStorage.getItem(CHAVE_LISTA);
    const dados = bruto ? JSON.parse(bruto) : [];
    return Array.isArray(dados) ? dados : [];
  } catch {
    return [];
  }
}

function gravarLista(itens) {
  try {
    window.localStorage.setItem(CHAVE_LISTA, JSON.stringify(itens));
  } catch {
    return;
  }
}

function lerJson(chave, padrao) {
  try {
    const bruto = window.localStorage.getItem(chave);
    return bruto ? JSON.parse(bruto) : padrao;
  } catch {
    return padrao;
  }
}

function gravarJson(chave, valor) {
  try {
    window.localStorage.setItem(chave, JSON.stringify(valor));
  } catch {
    return;
  }
}

function obterApiKey() {
  try {
    let chave = window.localStorage.getItem(CHAVE_API_KEY) || "";
    if (!chave && !import.meta.env.DEV) {
      const digitada = window.prompt(
        "Cole sua chave de autorização"
      );
      if (digitada && digitada.trim()) {
        chave = digitada.trim();
        window.localStorage.setItem(CHAVE_API_KEY, chave);
      }
    }
    return chave;
  } catch {
    return "";
  }
}

function chaveDaBusca(termo, pagina) {
  return `${termo.toLowerCase()}|${pagina}`;
}

function lerCache(termo, pagina) {
  const cache = lerJson(CHAVE_CACHE, {});
  const entrada = cache[chaveDaBusca(termo, pagina)];
  if (!entrada) return null;
  if (Date.now() - entrada.em > VALIDADE_CACHE) return null;
  return entrada;
}

function gravarCache(termo, pagina, produtos) {
  const cache = lerJson(CHAVE_CACHE, {});
  cache[chaveDaBusca(termo, pagina)] = { produtos, em: Date.now() };

  const chaves = Object.keys(cache);
  if (chaves.length > MAXIMO_CACHE) {
    chaves
      .sort((a, b) => cache[a].em - cache[b].em)
      .slice(0, chaves.length - MAXIMO_CACHE)
      .forEach((chave) => delete cache[chave]);
  }

  gravarJson(CHAVE_CACHE, cache);
}

function mesAtual() {
  const agora = new Date();
  return `${agora.getFullYear()}-${String(agora.getMonth() + 1).padStart(2, "0")}`;
}

function lerConsumo() {
  const dados = lerJson(CHAVE_CONSUMO, null);
  if (!dados || dados.mes !== mesAtual()) return { mes: mesAtual(), usadas: 0 };
  return dados;
}

function somarConsumo() {
  const atual = lerConsumo();
  const novo = { mes: atual.mes, usadas: atual.usadas + 1 };
  gravarJson(CHAVE_CONSUMO, novo);
  return novo;
}

async function buscarPrecos(termo, pagina) {
  const parametros = new URLSearchParams({
    query: termo,
    page: String(pagina),
    country: PAIS,
  });

  const corpo = new FormData();
  corpo.append("query", termo);
  corpo.append("page", String(pagina));
  corpo.append("country", PAIS);

  const apiKey = obterApiKey();
  const url = apiKey
    ? `${API_PRECOS_DIRETA}?${parametros}`
    : `${API_PRECOS_LOCAL}?${parametros}`;

  const opcoes = {
    method: "POST",
    body: corpo,
  };

  if (apiKey) {
    opcoes.headers = {
      "x-rapidapi-key": apiKey,
      "x-rapidapi-host": "grocery-pricing-api.p.rapidapi.com",
    };
  }

  const resposta = await fetch(url, opcoes);

  if (resposta.status === 401 || resposta.status === 403) {
    window.localStorage.removeItem(CHAVE_API_KEY);
    throw new Error("Chave de autorização inválida.");
  }

  if (!resposta.ok) throw new Error("A busca de preços não respondeu");

  const dados = await resposta.json();
  return dados.products || [];
}

function agruparPorProduto(registros) {
  const mapa = new Map();

  for (const registro of registros) {
    const valor = paraNumero(registro.price);
    if (valor === null) continue;

    const id = registro.productId || registro.title;
    if (!id) continue;

    const oferta = {
      valor,
      loja: registro.source || "Loja não informada",
      link: registro.link || "",
      nota: typeof registro.rating === "number" ? registro.rating : null,
      avaliacoes:
        typeof registro.ratingCount === "number" ? registro.ratingCount : null,
    };

    const atual = mapa.get(id);
    if (atual) {
      atual.ofertas.push(oferta);
      if (!atual.imagem && registro.imageUrl) atual.imagem = registro.imageUrl;
      continue;
    }

    mapa.set(id, {
      id: String(id),
      titulo: registro.title || "Produto sem nome",
      imagem: registro.imageUrl || "",
      ofertas: [oferta],
    });
  }

  const lista = [...mapa.values()];

  for (const produto of lista) {
    produto.ofertas.sort((a, b) => a.valor - b.valor);
    produto.menor = produto.ofertas[0];
    produto.maior = produto.ofertas[produto.ofertas.length - 1];
    produto.economia = produto.maior.valor - produto.menor.valor;
  }

  lista.sort((a, b) => a.menor.valor - b.menor.valor);
  return lista;
}

function Products() {
  const [termo, setTermo] = useState("");
  const [termoBuscado, setTermoBuscado] = useState("");
  const [produtos, setProdutos] = useState([]);
  const [lista, setLista] = useState([]);
  const [formAberto, setFormAberto] = useState("");
  const [rascunhoQuantidade, setRascunhoQuantidade] = useState("1");
  const [rascunhoPreco, setRascunhoPreco] = useState("");
  const [rascunhoMercado, setRascunhoMercado] = useState("");
  const [pagina, setPagina] = useState(1);
  const [temProxima, setTemProxima] = useState(false);
  const [carregando, setCarregando] = useState(false);
  const [erro, setErro] = useState("");
  const [buscou, setBuscou] = useState(false);
  const [doCache, setDoCache] = useState(null);
  const [consumo, setConsumo] = useState({ mes: "", usadas: 0 });

  useEffect(() => {
    setLista(lerLista());
    setConsumo(lerConsumo());
  }, []);

  function naLista(id) {
    return lista.find((item) => item.id === id);
  }

  function atualizarLista(itens) {
    setLista(itens);
    gravarLista(itens);
  }

  function abrirForm(produto) {
    const existente = naLista(produto.id);
    setFormAberto(produto.id);
    setRascunhoQuantidade(String(existente?.quantity || 1));
    setRascunhoPreco(
      typeof existente?.unitPrice === "number"
        ? existente.unitPrice.toFixed(2).replace(".", ",")
        : produto.menor.valor.toFixed(2).replace(".", ",")
    );
    setRascunhoMercado(existente?.market || produto.menor.loja);
  }

  function fecharForm() {
    setFormAberto("");
    setRascunhoQuantidade("1");
    setRascunhoPreco("");
    setRascunhoMercado("");
  }

  function salvarNaLista(produto) {
    const quantidade = Number(rascunhoQuantidade);
    if (!Number.isInteger(quantidade) || quantidade < 1) return;

    const preco = paraNumero(rascunhoPreco);
    if (preco === null) return;

    const novo = {
      id: produto.id,
      name: nomeApresentavel(produto.titulo),
      unit: extrairUnidade(produto.titulo),
      quantity: quantidade,
      unitPrice: Number(preco.toFixed(2)),
      market: rascunhoMercado.trim(),
      image: produto.imagem,
    };

    const semEle = lista.filter((item) => item.id !== produto.id);
    atualizarLista([...semEle, novo]);
    fecharForm();
  }

  function removerDaLista(id) {
    atualizarLista(lista.filter((item) => item.id !== id));
    if (formAberto === id) fecharForm();
  }

  function aplicarResultado(brutos, limpo, numeroPagina, salvo) {
    setProdutos(agruparPorProduto(brutos));
    setTemProxima(brutos.length > 0);
    setPagina(numeroPagina);
    setTermoBuscado(limpo);
    setDoCache(salvo);
    setBuscou(true);
  }

  async function pesquisar(valor, numeroPagina, forcar) {
    const limpo = valor.trim();
    if (limpo.length < 2 || carregando) return;

    fecharForm();
    setErro("");

    if (!forcar) {
      const guardado = lerCache(limpo, numeroPagina);
      if (guardado) {
        aplicarResultado(guardado.produtos, limpo, numeroPagina, guardado.em);
        return;
      }
    }

    setCarregando(true);
    setProdutos([]);

    try {
      const brutos = await buscarPrecos(limpo, numeroPagina);

      gravarCache(limpo, numeroPagina, brutos);
      setConsumo(somarConsumo());
      aplicarResultado(brutos, limpo, numeroPagina, null);
    } catch {
      setErro(
        "Não foi possível consultar os preços agora. Pode ser a chave de autorização ou o limite mensal de consultas da API."
      );
      setConsumo(somarConsumo());
      setTemProxima(false);
    } finally {
      setCarregando(false);
    }
  }

  function aoEnviar(evento) {
    evento.preventDefault();
    pesquisar(termo, 1, false);
  }

  function usarSugestao(sugestao) {
    setTermo(sugestao);
    pesquisar(sugestao, 1, false);
  }

  function irParaPagina(numero) {
    if (carregando || numero < 1) return;
    pesquisar(termoBuscado, numero, false);
    window.scrollTo({ top: 0, behavior: "smooth" });
  }

  const restantes = Math.max(0, LIMITE_MENSAL - consumo.usadas);

  return (
    <div className="buscar">
      <main className="container buscar-main">
        <Link to="/inicio" className="buscar-voltar">
          Voltar
        </Link>

        <section className="buscar-cabecalho">
          <h1 className="buscar-titulo">Buscar Produtos</h1>
          <p className="buscar-subtitulo">
            Compare o preço do mesmo produto em supermercados de todo o Brasil e
            guarde na sua lista de compras.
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

        {carregando && (
          <p className="buscar-aviso">
            Consultando preços nos supermercados... isso costuma levar alguns
            segundos.
          </p>
        )}

        {!carregando && buscou && produtos.length === 0 && !erro && (
          <p className="buscar-aviso">
            {pagina > 1
              ? "Não há mais resultados para esse termo."
              : "Nenhum produto encontrado para esse termo."}
          </p>
        )}

        {!carregando && produtos.length > 0 && (
          <p className="buscar-total">
            {produtos.length === 1
              ? "1 produto encontrado"
              : `${produtos.length} produtos encontrados`}
            {` · página ${pagina}`}
            {doCache && (
              <>
                {" · "}
                <span className="buscar-cache">
                  resultado guardado de{" "}
                  {new Date(doCache).toLocaleDateString("pt-BR")}
                </span>{" "}
                <button
                  type="button"
                  className="buscar-atualizar"
                  onClick={() => pesquisar(termoBuscado, pagina, true)}
                  disabled={carregando}
                >
                  Atualizar preços
                </button>
              </>
            )}
          </p>
        )}

        {MOSTRAR_CONSUMO && (
          <p
            className={
              restantes <= 5 ? "buscar-consumo is-pouco" : "buscar-consumo"
            }
          >
            {restantes === 0
              ? "As consultas do mês acabaram. Buscas já feitas continuam abrindo pelo histórico guardado."
              : `${consumo.usadas} de ${LIMITE_MENSAL} consultas usadas neste mês. Repetir uma busca já feita não gasta.`}
          </p>
        )}

        <div className="row g-4 buscar-resultados">
          {produtos.map((produto) => {
            const item = naLista(produto.id);
            const menor = produto.menor;
            const unidade = extrairUnidade(produto.titulo);

            return (
              <div className="col-12 col-md-6 col-lg-4" key={produto.id}>
                <article className="produto">
                  <div className="produto-imagem">
                    {produto.imagem ? (
                      <img src={produto.imagem} alt={produto.titulo} />
                    ) : (
                      <span className="produto-sem-imagem" aria-hidden="true">
                        <img
                          src={cartIcon}
                          className="produto-sem-imagem-icon"
                          alt=""
                          width="70"
                          height="70"
                        />
                      </span>
                    )}
                  </div>

                  <h2 className="produto-nome">
                    {nomeApresentavel(produto.titulo)}
                  </h2>

                  {unidade && <p className="produto-unidade">{unidade}</p>}

                  <div className="produto-preco">
                    <span className="produto-linha-valor">
                      <span className="produto-valor">
                        {formatarPreco(menor.valor)}
                      </span>
                      {produto.ofertas.length > 1 && (
                        <span className="produto-tag-meu">menor preço</span>
                      )}
                    </span>

                    <span className="produto-loja">{menor.loja}</span>

                    {menor.nota !== null && (
                      <span className="produto-registros">
                        Nota {menor.nota.toFixed(1).replace(".", ",")}
                        {menor.avaliacoes
                          ? ` · ${menor.avaliacoes} avaliações`
                          : ""}
                      </span>
                    )}

                    {menor.link && (
                      <a
                        className="produto-link"
                        href={menor.link}
                        target="_blank"
                        rel="noopener noreferrer"
                      >
                        Ver na loja
                      </a>
                    )}

                    {produto.ofertas.length > 1 && (
                      <span className="produto-comparacao">
                        {produto.ofertas.length} lojas · mais caro{" "}
                        {formatarPreco(produto.maior.valor)}
                        {produto.economia > 0
                          ? ` · economia de ${formatarPreco(produto.economia)}`
                          : ""}
                      </span>
                    )}
                  </div>

                  {formAberto === produto.id ? (
                    <div className="produto-form">
                      <div className="produto-form-dupla">
                        <div>
                          <label
                            className="produto-rotulo"
                            htmlFor={`q-${produto.id}`}
                          >
                            Quantidade
                          </label>
                          <input
                            id={`q-${produto.id}`}
                            type="number"
                            min="1"
                            step="1"
                            className="produto-input"
                            value={rascunhoQuantidade}
                            onChange={(e) =>
                              setRascunhoQuantidade(e.target.value)
                            }
                          />
                        </div>

                        <div>
                          <label
                            className="produto-rotulo"
                            htmlFor={`p-${produto.id}`}
                          >
                            Preço unitário
                          </label>
                          <input
                            id={`p-${produto.id}`}
                            type="text"
                            inputMode="decimal"
                            className="produto-input"
                            placeholder="Ex.: 24,90"
                            value={rascunhoPreco}
                            onChange={(e) => setRascunhoPreco(e.target.value)}
                          />
                        </div>
                      </div>

                      <label
                        className="produto-rotulo"
                        htmlFor={`m-${produto.id}`}
                      >
                        Mercado
                      </label>
                      <input
                        id={`m-${produto.id}`}
                        type="text"
                        className="produto-input"
                        placeholder="Ex.: Atacadão"
                        value={rascunhoMercado}
                        onChange={(e) => setRascunhoMercado(e.target.value)}
                      />

                      <div className="produto-form-acoes">
                        <button
                          type="button"
                          className="produto-salvar"
                          onClick={() => salvarNaLista(produto)}
                        >
                          Salvar
                        </button>
                        <button
                          type="button"
                          className="produto-cancelar"
                          onClick={fecharForm}
                        >
                          Cancelar
                        </button>
                      </div>
                    </div>
                  ) : (
                    <div className="produto-acoes">
                      <button
                        type="button"
                        className={
                          item ? "produto-add is-na-lista" : "produto-add"
                        }
                        onClick={() => abrirForm(produto)}
                      >
                        {item
                          ? `Na lista · ${item.quantity} · editar`
                          : "Adicionar à lista"}
                      </button>

                      {item && (
                        <button
                          type="button"
                          className="produto-remover"
                          onClick={() => removerDaLista(produto.id)}
                        >
                          Remover
                        </button>
                      )}
                    </div>
                  )}
                </article>
              </div>
            );
          })}
        </div>

        {buscou && (pagina > 1 || temProxima) && (
          <nav className="buscar-paginacao" aria-label="Páginas de resultados">
            <button
              type="button"
              className="buscar-pagina buscar-pagina-passo"
              onClick={() => irParaPagina(pagina - 1)}
              disabled={carregando || pagina === 1}
            >
              Anterior
            </button>

            <span className="buscar-pagina is-atual">{pagina}</span>

            <button
              type="button"
              className="buscar-pagina buscar-pagina-passo"
              onClick={() => irParaPagina(pagina + 1)}
              disabled={carregando || !temProxima}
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