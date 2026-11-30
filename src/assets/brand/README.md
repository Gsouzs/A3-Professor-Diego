# Comparaí — Pacote de identidade visual

Pacote oficial da marca **Comparaí** (sempre com acento agudo no "í" final).
Todos os SVGs são vetoriais de verdade: formas e textos convertidos em curvas, sem imagens embutidas e sem dependência de fontes instaladas. Todos os PNGs de logo e favicon têm fundo transparente.

## Estrutura

```text
comparai-brand/
├── logo/
│   ├── horizontal/    símbolo + nome lado a lado (versão principal)
│   ├── vertical/      símbolo acima do nome
│   ├── symbol/        somente o símbolo C (3 desenhos, ver abaixo)
│   ├── wordmark/      somente o nome Comparaí (logotipo tipográfico)
│   └── monochrome/    preto, branco e verde de cada versão
├── favicon/           favicon.ico, favicon.svg, PNGs 16/32/48
├── app-icons/         PWA, Apple, maskable, 1024 px e site.webmanifest
├── social/            Open Graph, post quadrado e capa de apresentação
├── typography/        fontes (licença OFL) e typography.css
├── brand-guide/       manual em PDF e brand-tokens.json
├── web/               pronto para React + Vite + Bootstrap 5
└── README.md
```

## Qual arquivo usar

| Situação | Arquivo |
|---|---|
| Cabeçalho do site (desktop), documentos, e-mails | `logo/horizontal/comparai-horizontal.svg` |
| Cabeçalho no celular, avatar, espaço quadrado pequeno | `logo/symbol/comparai-symbol-compact.svg` |
| Telas de login, splash, capas, espaços quadrados | `logo/vertical/comparai-vertical.svg` |
| Rodapé escuro, modo escuro | arquivos `*-dark-bg.svg` |
| Sobre o verde da marca ou fotos escuras | `logo/monochrome/*-white.svg` |
| Impressão em 1 cor, carimbos, notas fiscais | `logo/monochrome/*-black.svg` |
| Peças só em verde sobre fundo claro (brindes, sacolas) | `logo/monochrome/*-green.svg` |
| Quando o símbolo já aparece por perto | `logo/wordmark/comparai-wordmark.svg` |
| Avatar de redes sociais | `app-icons/app-icon-1024x1024.png` |
| Link compartilhado (WhatsApp, LinkedIn, X…) | `social/og-image-1200x630.png` |
| Post / divulgação | `social/social-square-1080x1080.png` |
| Primeiro slide de apresentações | `social/presentation-1920x1080.png` |

**Regra geral:** prefira sempre SVG na web. Use PNG quando a plataforma não aceitar SVG (e-mail, redes sociais, editores de slide).

### Sufixos dos PNGs
- sem sufixo → tamanho de tela comum (horizontal 480 px de largura)
- `@2x` → telas retina
- `-hires` → alta resolução para impressão e edição (horizontal 3000 px)
- `-256 / -512 / -1024` → tamanhos do símbolo

### Os três desenhos do símbolo
- `comparai-symbol` — completo, com as linhas de velocidade. Use acima de ~64 px.
- `comparai-symbol-compact` — só o C com o carrinho. Para ícones e avatares.
- `comparai-symbol-small` — redesenhado para 16–48 px (anel mais grosso, cesto sólido). Base dos favicons.

## Cores

| Nome | HEX | Uso |
|---|---|---|
| Esmeralda Comparaí | `#0B9A63` | cor principal da marca |
| Esmeralda profundo | `#067A4E` | botões com texto branco (contraste AA), links |
| Esmeralda luminoso | `#2ED193` | símbolo e acento sobre fundos escuros |
| Grafite | `#15191E` | textos e nome sobre fundo claro |
| Menta | `#E7F7F0` | superfícies e seções |
| Âmbar economia | `#FFB224` | apenas destaques de preço/oferta |
| Ardósia / Névoa / Papel | `#5A6472` / `#E4E8EC` / `#F7F8FA` | textos secundários, bordas, fundos |

Texto branco sobre `#0B9A63` só passa no WCAG em textos grandes/negrito; para botões use `#067A4E`. RGB, CMYK e regras completas estão no manual (`brand-guide/comparai-manual-de-marca.pdf`).

## Tipografia
- **Poppins** (500/600/700) — títulos, botões, preços e o logotipo.
- **Inter** (400/500/600) — textos e interface.

Ambas são gratuitas (SIL Open Font License, incluída). Use pelo Google Fonts (já configurado no `index.html`) ou localmente via `typography/typography.css`.

## Uso no projeto (React + Vite + Bootstrap 5)

1. Copie `web/public/*` para a pasta `public/` do projeto (favicons, ícones, manifest e `og-image.png`).
2. Copie `web/src/assets/brand/` para `src/assets/brand/`.
3. Copie `web/src/components/BrandLogo.jsx` e `web/src/styles/brand.css`.
4. Use o `<head>` de `web/index.html` como base e troque `SEU-DOMINIO` pela URL pública do site (o `og:image` precisa ser absoluto).
5. Em `main.jsx`, importe o `brand.css` **depois** do Bootstrap (veja `web/src/main.jsx`).

```jsx
import BrandLogo from './components/BrandLogo';

<BrandLogo />                                         // horizontal, fundo claro, 36 px
<BrandLogo variant="horizontal" theme="dark" />       // para fundo escuro
<BrandLogo variant="symbol-compact" height={32} />    // só o símbolo
<BrandLogo variant="vertical" height={160} />         // vertical
<BrandLogo variant="horizontal" theme="white" />      // branca sobre o verde
```

`AppNavbar.jsx`, `AppFooter.jsx` e `App.jsx` mostram uma navbar responsiva (símbolo no celular, horizontal no desktop), um rodapé escuro e o estilo de preço. O exemplo foi testado com `vite build` (Vite 5, React 18, Bootstrap 5.3).

## Regras rápidas
- Área de proteção: **2X** em volta da logo (X = espessura do anel do C).
- Mínimos: horizontal 120 px · vertical 64 px · wordmark 80 px · símbolo 24 px (abaixo de 48 px use `symbol-small`).
- Não distorça, não gire, não troque cores, não aplique sombras/contornos e nunca altere a grafia: **Comparaí**.
