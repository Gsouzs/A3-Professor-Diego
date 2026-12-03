import { useEffect, useRef, useState } from "react";
import { Link } from "react-router-dom";
import "./Products.css";
import cartIcon from "../assets/icons/cart.svg";

const API_PRECOS = "/precos-pr/produtos";
const API_IMAGENS = "https://world.openfoodfacts.org/api/v2/search";

const CHAVE_LISTA = "comparai:lista";

const LOCAL = "-25.4284,-49.2733";
const RAIO_KM = 15;
const DIAS = 3;
const POR_PAGINA = 12;
const SUGESTOES = ["arroz", "feijão", "café", "leite", "açúcar"];

function formatarPreco(valor) {
  if (typeof valor !== "number") return "";
  return new Intl.NumberFormat("pt-BR", {
    style: "currency",
    currency: "BRL",
  }).format(valor);
}

function formatarDistancia(km) {
  if (!Number.isFinite(km)) return "";
  if (km < 1) return `${Math.round(km * 1000)} m`;
  return `${km.toFixed(1).replace(".", ",")} km`;
}

function tempoRelativo(iso) {
  if (!iso) return "";
  const data = new Date(iso);
  if (Number.isNaN(data.getTime())) return "";

  const horas = Math.floor((Date.now() - data.getTime()) / 3600000);
  if (horas < 1) return "agora há pouco";
  if (horas < 24) return horas === 1 ? "há 1 hora" : `há ${horas} horas`;

  const dias = Math.floor(horas / 24);
  return dias === 1 ? "há 1 dia" : `há ${dias} dias`;
}

function nomeApresentavel(texto) {
  const limpo = texto.trim().toLowerCase();
  if (limpo === "") return "Produto sem nome";
  return limpo.charAt(0).toUpperCase() + limpo.slice(1);
}

function extrairUnidade(texto) {
  const achado = texto.match(/(\d+(?:[.,]\d+)?)\s*(kg|g|ml|l|un|pct|cx|dz)\b/i);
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

async function buscarPrecos(termo) {
  const url =
    `${API_PRECOS}?local=${LOCAL}` +
    `&termo=${encodeURIComponent(termo)}` +
    `&raio=${RAIO_KM}&dias=${DIAS}`;

  const resposta = await fetch(url);
  if (!resposta.ok) throw new Error("A busca de preços não respondeu");

  const dados = await resposta.json();
  return dados.produtos || [];
}

function agruparPorProduto(registros) {
  const mapa = new Map();

  for (const registro of registros) {
    const valor = Number(registro.valor);
    if (!Number.isFinite(valor) || valor <= 0) continue;

    const id = registro.gtin || registro.desc;
    if (!id) continue;

    const estabelecimento = registro.estabelecimento || {};
    const oferta = {
      valor,
      mercado:
        estabelecimento.nm_fan ||
        estabelecimento.nm_emp ||
        "Estabelecimento não informado",
      bairro: estabelecimento.bairro || "",
      cidade: estabelecimento.mun || "",
      distancia: Number(registro.distkm),
      data: registro.datahora || "",
    };

    const atual = mapa.get(id);
    if (atual) {
      atual.ofertas.push(oferta);
      continue;
    }

    mapa.set(id, {
      id,
      gtin: registro.gtin || "",
      desc: registro.desc || "Produto sem nome",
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

async function buscarImagens(gtins) {
  const codigos = gtins.filter(Boolean);
  if (codigos.length === 0) return {};

  try {
    const resposta = await fetch(
      `${API_IMAGENS}?code=${codigos.join(",")}` +
        `&fields=code,image_url&page_size=${codigos.length}`
    );
    if (!resposta.ok) return {};

    const dados = await resposta.json();
    const mapa = {};
    for (const produto of dados.products || []) {
      if (produto.image_url) mapa[produto.code] = produto.image_url;
    }
    return mapa;
  } catch {
    return {};
  }
}

function Products() {
  const [termo, setTermo] = useState("");
  const [produtos, setProdutos] = useState([]);
  const [imagens, setImagens] = useState({});
  const [lista, setLista] = useState([]);
  const [formAberto, setFormAberto] = useState("");
  const [rascunhoQuantidade, setRascunhoQuantidade] = useState("1");
  const [rascunhoPreco, setRascunhoPreco] = useState("");
  const [rascunhoMercado, setRascunhoMercado] = useState("");
  const [pagina, setPagina] = useState(1);
  const [carregando, setCarregando] = useState(false);
  const [erro, setErro] = useState("");
  const [buscou, setBuscou] = useState(false);

  const pedidos = useRef(new Set());

  useEffect(() => {
    setLista(lerLista());
  }, []);

  const paginas = Math.ceil(produtos.length / POR_PAGINA);
  const visiveis = produtos.slice(
    (pagina - 1) * POR_PAGINA,
    pagina * POR_PAGINA
  );

  useEffect(() => {
    const itens = produtos.slice(
      (pagina - 1) * POR_PAGINA,
      pagina * POR_PAGINA
    );

    const pendentes = itens
      .map((produto) => produto.gtin)
      .filter((gtin) => gtin && !pedidos.current.has(gtin));

    if (pendentes.length === 0) return;
    pendentes.forEach((gtin) => pedidos.current.add(gtin));

    let ativo = true;
    buscarImagens(pendentes).then((novas) => {
      if (ativo) setImagens((antigas) => ({ ...antigas, ...novas }));
    });

    return () => {
      ativo = false;
    };
  }, [pagina, produtos]);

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
    setRascunhoMercado(existente?.market || produto.menor.mercado);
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

    const preco = Number(rascunhoPreco.trim().replace(",", "."));
    if (!Number.isFinite(preco) || preco <= 0) return;

    const novo = {
      id: produto.id,
      name: nomeApresentavel(produto.desc),
      unit: extrairUnidade(produto.desc),
      quantity: quantidade,
      unitPrice: Number(preco.toFixed(2)),
      market: rascunhoMercado.trim(),
      image: imagens[produto.gtin] || "",
    };

    const semEle = lista.filter((item) => item.id !== produto.id);
    atualizarLista([...semEle, novo]);
    fecharForm();
  }

  function removerDaLista(id) {
    atualizarLista(lista.filter((item) => item.id !== id));
    if (formAberto === id) fecharForm();
  }

  async function pesquisar(valor) {
    const limpo = valor.trim();
    if (limpo.length < 2) return;

    setCarregando(true);
    setErro("");
    setProdutos([]);
    setPagina(1);
    fecharForm();

    try {
      const registros = await buscarPrecos(limpo);
      setProdutos(agruparPorProduto(registros));
      setBuscou(true);
    } catch {
      setErro(
        "Não foi possível consultar os preços agora. Tente de novo em instantes."
      );
    } finally {
      setCarregando(false);
    }
  }

  function aoEnviar(evento) {
    evento.preventDefault();
    pesquisar(termo);
  }

  function usarSugestao(sugestao) {
    setTermo(sugestao);
    pesquisar(sugestao);
  }

  function irParaPagina(numero) {
    if (numero < 1 || numero > paginas || numero === pagina) return;
    setPagina(numero);
    fecharForm();
    window.scrollTo({ top: 0, behavior: "smooth" });
  }

  return (
    <div className="buscar">
      <main className="container buscar-main">
        <Link to="/inicio" className="buscar-voltar">
          Voltar
        </Link>

        <section className="buscar-cabecalho">
          <h1 className="buscar-titulo">Buscar Produtos</h1>
          <p className="buscar-subtitulo">
            Preços de notas fiscais emitidas nos últimos {DIAS} dias, em
            estabelecimentos num raio de {RAIO_KM} km de Curitiba.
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

        {carregando && <p className="buscar-aviso">Consultando preços...</p>}

        {!carregando && buscou && produtos.length === 0 && !erro && (
          <p className="buscar-aviso">
            Nenhuma nota fiscal com esse produto nos últimos {DIAS} dias.
          </p>
        )}

        {!carregando && produtos.length > 0 && (
          <p className="buscar-total">
            {produtos.length === 1
              ? "1 produto encontrado"
              : `${produtos.length} produtos encontrados`}
            {paginas > 1 ? ` · página ${pagina} de ${paginas}` : ""}
          </p>
        )}

        <div className="row g-4 buscar-resultados">
          {visiveis.map((produto) => {
            const item = naLista(produto.id);
            const imagem = imagens[produto.gtin];
            const menor = produto.menor;
            const unidade = extrairUnidade(produto.desc);

            return (
              <div className="col-12 col-md-6 col-lg-4" key={produto.id}>
                <article className="produto">
                  <div className="produto-imagem">
                    {imagem ? (
                      <img src={imagem} alt={produto.desc} />
                    ) : (
                      <span className="produto-sem-imagem" aria-hidden="true">
                        <img src={cartIcon} className="produto-sem-imagem-icon" alt="" width="70" height="70" />
                      </span>
                    )}
                  </div>

                  <h2 className="produto-nome">
                    {nomeApresentavel(produto.desc)}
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

                    <span className="produto-loja">{menor.mercado}</span>

                    <span className="produto-registros">
                      {[
                        menor.bairro,
                        menor.cidade,
                        formatarDistancia(menor.distancia),
                      ]
                        .filter(Boolean)
                        .join(" · ")}
                    </span>

                    <span className="produto-registros">
                      Nota emitida {tempoRelativo(menor.data)}
                    </span>

                    {produto.ofertas.length > 1 && (
                      <span className="produto-comparacao">
                        {produto.ofertas.length} estabelecimentos · mais caro{" "}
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

                  {produto.gtin && (
                    <span className="produto-codigo">{produto.gtin}</span>
                  )}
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
              disabled={pagina === 1}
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
                aria-current={numero === pagina ? "page" : undefined}
              >
                {numero}
              </button>
            ))}

            <button
              type="button"
              className="buscar-pagina buscar-pagina-passo"
              onClick={() => irParaPagina(pagina + 1)}
              disabled={pagina === paginas}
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
