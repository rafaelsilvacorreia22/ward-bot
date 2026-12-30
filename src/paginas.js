// Templates HTML simples, sem framework e sem build — só strings com um
// escape básico pra evitar XSS a partir de nomes de servidor/canal.

import { FRAGMENTOS } from "./builds.js";
import { faltaConfigurar } from "./db.js";
import { ALEGRIA_CSS, ALEGRIA_JS, EFEITOS_CSS, EFEITOS_JS } from "./efeitos.js";
import { temWildRiftCompleto } from "./regras.js";
import { SITE } from "./discord.js";
import { normalizarNome, versaoPublica } from "./riot.js";
import { ROTAS_WR } from "./wrbuilds.js";
import { NOMES_WR } from "./wrnomes.js";

function escapar(texto) {
  return String(texto).replace(/[&<>"']/g, (c) => ({
    "&": "&amp;",
    "<": "&lt;",
    ">": "&gt;",
    '"': "&quot;",
    "'": "&#39;",
  })[c]);
}

// Passa pela rota /convidar, que conta o clique para o painel de
// administração e redireciona para a autorização do Discord.
function convite() {
  return "/convidar";
}

// Arte decorativa da página inicial. Qualquer versão serve: o Data Dragon
// mantém as antigas para sempre, então isto não precisa acompanhar o patch.
const VERSAO_ARTE = "16.19.1";
// Build de exemplo da prévia do /build na inicial, usada só enquanto a build
// ainda não juntou amostra para a build do dia de verdade.
const BUILD_EXEMPLO = {
  campeao: { nome: "Ahri", img: "Ahri" },
  rota: "MIDDLE",
  itens: [6655, 4645, 3157, 3020],
};

const DDRAGON = "https://ddragon.leagueoflegends.com";
const NOMES_ROTA = { TOP: "Topo", JUNGLE: "Selva", MIDDLE: "Meio", BOTTOM: "Atirador", UTILITY: "Suporte" };
const porcentagem = (taxa) => `${(taxa * 100).toFixed(1).replace(".", ",")}%`;

// Brasas do fundo. Os valores são fixos e variados à mão em vez de
// aleatórios: assim o resultado é o mesmo em toda visita e dá para ajustar
// uma que ficou feia. O atraso é NEGATIVO de propósito — cada brasa já
// começa no meio do percurso, senão a página abre vazia e só depois "liga".
const BRASAS = [
  [4, 42, -5], [11, 31, -22], [18, 55, -11, "verde"], [26, 37, -38],
  [33, 48, -17], [41, 29, -2], [48, 61, -29, "verde"], [56, 35, -44],
  [63, 44, -9], [71, 52, -33], [78, 33, -26, "verde"], [85, 58, -14],
  [92, 39, -48], [96, 46, -19],
]
  .map(([x, dur, atraso, cor]) =>
    `<span class="${cor ?? ""}" style="left:${x}%;--dur:${dur}s;--atraso:${atraso}s"></span>`
  )
  .join("");

// Logo do Discord (o "Clyde"), usado no título da inicial no lugar da
// palavra e como partícula no fundo do topo. O role/aria-label mantém
// "Discord" para leitor de tela e busca.
const CAMINHO_DISCORD =
  "M107.7,8.07A105.15,105.15,0,0,0,81.47,0a72.06,72.06,0,0,0-3.36,6.83A97.68,97.68,0,0,0,49,6.83,72.37,72.37,0,0,0,45.64,0,105.89,105.89,0,0,0,19.39,8.09C2.79,32.65-1.71,56.6.54,80.21h0A105.73,105.73,0,0,0,32.71,96.36,77.7,77.7,0,0,0,39.6,85.25a68.42,68.42,0,0,1-10.85-5.18c.91-.66,1.8-1.34,2.66-2a75.57,75.57,0,0,0,64.32,0c.87.71,1.76,1.39,2.66,2a68.68,68.68,0,0,1-10.87,5.19,77,77,0,0,0,6.89,11.1A105.25,105.25,0,0,0,126.6,80.22h0C129.24,52.84,122.09,29.11,107.7,8.07ZM42.45,65.69C36.18,65.69,31,60,31,53s5-12.74,11.43-12.74S54,46,53.89,53,48.84,65.69,42.45,65.69Zm42.24,0C78.41,65.69,73.25,60,73.25,53s5-12.74,11.44-12.74S96.23,46,96.12,53,91.08,65.69,84.69,65.69Z";
const LOGO_DISCORD = `<svg class="logo-discord" viewBox="0 0 127.14 96.36" role="img" aria-label="Discord"><defs><linearGradient id="grad-logo-discord" x1="0" y1="0" x2="0" y2="1"><stop class="topo" offset="0"/><stop class="base" offset="1"/></linearGradient></defs><path fill="url(#grad-logo-discord)" d="${CAMINHO_DISCORD}"/></svg>`;

const ICONE_LUA =`<svg viewBox="0 0 24 24" width="17" height="17" fill="currentColor" aria-hidden="true"><path d="M21 12.8A9 9 0 1 1 11.2 3a7 7 0 0 0 9.8 9.8z"/></svg>`;
const ICONE_SOL = `<svg viewBox="0 0 24 24" width="17" height="17" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" aria-hidden="true"><circle cx="12" cy="12" r="4"/><path d="M12 2v2M12 20v2M2 12h2M20 12h2M4.9 4.9l1.4 1.4M17.7 17.7l1.4 1.4M19.1 4.9l-1.4 1.4M6.3 17.7l-1.4 1.4"/></svg>`;

// Duas famílias, uma de cada lado da mistura:
//
// - Spiegel é a fonte de texto do próprio League of Legends. É o fio que
//   ainda liga o site ao jogo.
// - Big Shoulders é condensada e geométrica, com cara de letreiro art déco —
//   o lado Deadlock. Entrou no lugar da Beaufort, que era o elemento mais
//   "LoL puro" do design e puxava tudo de volta pro Hextech.
//
// As duas ficam HOSPEDADAS AQUI, em public/fontes (262 KB). Antes vinham da
// CDN da Riot e do Google Fonts: dois domínios de terceiro que o navegador
// tinha de alcançar antes de desenhar o texto, e dois pontos de falha fora
// do nosso controle — se a Riot mudasse a URL, o site caía no Georgia.
//
// Licenças: Big Shoulders Display é OFL (ver public/fontes/LICENCA.txt).
// Spiegel é da Riot, usada dentro da mesma política de conteúdo de fã que já
// cobre os ícones de campeão vindos do Data Dragon.
const FONTES = `
  @font-face { font-family: "Spiegel"; src: url("/fontes/Spiegel-Regular.woff") format("woff"); font-weight: 400; font-display: swap; }
  @font-face { font-family: "Spiegel"; src: url("/fontes/Spiegel-SemiBold.woff") format("woff"); font-weight: 600; font-display: swap; }
  /* A Big Shoulders é VARIÁVEL: um arquivo só carrega o eixo de peso
     inteiro, e por isso é declarada com a faixa 100-900 em vez de três
     regras de peso fixo. Declarar pesos fixos apontando para o mesmo
     arquivo variável faria o navegador desenhar 500, 700 e 800 idênticos —
     além de baixar a mesma fonte três vezes. */
  @font-face { font-family: "Big Shoulders Display"; src: url("/fontes/BigShoulders.woff2") format("woff2"); font-weight: 100 900; font-display: swap; }
`;

const ESTILO = `
  /* Mistura de League of Legends com Deadlock.
     Do LoL ficam o latão como único metal, as linhas retas e a fonte de
     texto. Do Deadlock vêm o quase-preto neutro (em vez do azul Hextech), o
     verde-dinheiro de contraste, o grão de filme e, principalmente, a
     geometria art déco: canto em degrau de zigurate, filete duplo e
     estriado vertical no lugar do chanfro simples. */
  :root {
    color-scheme: dark;
    --fundo: #0b0d0e;
    --superficie: #14181a;
    --superficie-2: #1b2023;
    --linha: #35373a;
    --texto: #e9e2d4;
    --texto-fraco: #948b7d;
    --latao: #c8a24a;
    --latao-claro: #f2dfab;
    --latao-escuro: #6d5323;
    --verde: #2fbba0;
    --verde-escuro: #11463f;
    --btn-texto: #0b0d0e;
    --grad-titulo: linear-gradient(176deg, #f6e8bf 0%, #c8a24a 55%, #8a6a26 100%);
    --alerta: #c6443e;
    --alerta-texto: #f3ece0;
    --veu-topo: rgba(11, 13, 14, .92);

    /* Canto em degrau: a escadinha de zigurate que o art déco usa em
       moldura, porta e letreiro. É o que substitui o chanfro simples do
       Hextech e carrega sozinho metade do tema. */
    --degrau: polygon(
      0 15px, 8px 15px, 8px 8px, 15px 8px, 15px 0,
      calc(100% - 15px) 0, calc(100% - 15px) 8px, calc(100% - 8px) 8px, calc(100% - 8px) 15px, 100% 15px,
      100% calc(100% - 15px), calc(100% - 8px) calc(100% - 15px), calc(100% - 8px) calc(100% - 8px), calc(100% - 15px) calc(100% - 8px), calc(100% - 15px) 100%,
      15px 100%, 15px calc(100% - 8px), 8px calc(100% - 8px), 8px calc(100% - 15px), 0 calc(100% - 15px)
    );
    /* Octógono achatado, para botão e etiqueta. */
    --degrau-p: polygon(
      0 9px, 9px 0, calc(100% - 9px) 0, 100% 9px,
      100% calc(100% - 9px), calc(100% - 9px) 100%, 9px 100%, 0 calc(100% - 9px)
    );
  }

  /* Tema claro: papel envelhecido de arquivo, não branco de painel. */
  :root[data-tema="claro"] {
    color-scheme: light;
    --fundo: #e3dbc9;
    --superficie: #f3ecda;
    --superficie-2: #e9e0cb;
    --linha: #bcae8e;
    --texto: #1b1d1c;
    --texto-fraco: #5f5a4e;
    --latao: #7a5c22;
    --latao-claro: #4a3613;
    --latao-escuro: #a98c4a;
    --verde: #11705f;
    --verde-escuro: #bfd9ce;
    --btn-texto: #f3ecda;
    --grad-titulo: linear-gradient(176deg, #7a5c22 0%, #4a3613 100%);
    --alerta: #a3302a;
    --alerta-texto: #f3ecda;
    --veu-topo: rgba(227, 219, 201, .94);
  }
  /* O escuro é o padrão em qualquer aparelho, mesmo com o celular no modo
     claro: o claro só entra quando a pessoa escolhe no botão do topo. */

  * { box-sizing: border-box; }
  body {
    margin: 0;
    font-family: "Spiegel", system-ui, -apple-system, "Segoe UI", sans-serif;
    font-size: 15.5px;
    background: var(--fundo);
    min-height: 100vh;
    color: var(--texto);
    line-height: 1.6;
    overflow-x: hidden;
  }

  /* Fundo vivo do site inteiro: duas manchas de luz enormes, uma de latão e
     uma verde, que derivam devagar em sentidos opostos. Fica atrás de todo o
     conteúdo e acompanha a página inteira, não só a inicial.

     Anima só "transform", nunca "background-position": transform é composto
     pela GPU e não força repintura. Foi a lição do vídeo de fundo, que
     derrubava o framerate porque tinha filtro de CSS recalculado por quadro. */
  body::before {
    content: ""; position: fixed; inset: -30%; z-index: -2; pointer-events: none;
    background:
      radial-gradient(34% 34% at 26% 20%, color-mix(in srgb, var(--latao) 15%, transparent) 0%, transparent 70%),
      radial-gradient(40% 40% at 78% 74%, color-mix(in srgb, var(--verde) 11%, transparent) 0%, transparent 72%),
      radial-gradient(30% 30% at 62% 18%, color-mix(in srgb, var(--latao) 8%, transparent) 0%, transparent 70%);
    animation: derivar 54s ease-in-out infinite alternate;
    will-change: transform;
  }
  @keyframes derivar {
    from { transform: translate3d(-2.5%, -1.5%, 0) scale(1); }
    to   { transform: translate3d(3%, 2.5%, 0) scale(1.1); }
  }

  /* Brasas subindo, como a poeira em suspensão do Deadlock. São losangos
     (rima com o ornamento), não círculos. Cada uma leva atraso negativo para
     já começar no meio do percurso — senão a página abre vazia e só depois
     "liga". */
  .brasas { position: fixed; inset: 0; z-index: -1; pointer-events: none; overflow: hidden; }
  .brasas span {
    position: absolute; bottom: -24px; width: 5px; height: 5px; rotate: 45deg;
    background: var(--latao); opacity: 0;
    animation: subir var(--dur, 38s) linear var(--atraso, 0s) infinite;
  }
  .brasas span.verde { background: var(--verde); width: 4px; height: 4px; }
  @keyframes subir {
    0%   { transform: translateY(0) scale(.5); opacity: 0; }
    10%  { opacity: .55; }
    75%  { opacity: .3; }
    100% { transform: translateY(-108vh) scale(1); opacity: 0; }
  }

  /* Barra de progresso do scroll: o fio de latão que vira verde conforme a
     página anda. É o "cheguei no fim" que o resto da animação não dá. */
  .progresso {
    position: fixed; top: 60px; left: 0; z-index: 49;
    height: 2px; width: 100%; transform-origin: 0 50%;
    transform: scaleX(var(--p, 0));
    background: linear-gradient(90deg, var(--latao-escuro), var(--latao) 55%, var(--verde));
    pointer-events: none;
  }

  /* Grão de filme por cima de tudo. É o que tira o aspecto "vetor limpo" e
     dá a textura suja de cartaz antigo que o Deadlock tem. Fica por fora do
     fluxo e não intercepta clique. */
  body::after {
    content: ""; position: fixed; inset: 0; z-index: 9; pointer-events: none;
    opacity: .055; mix-blend-mode: overlay;
    background-image: url("data:image/svg+xml,%3Csvg xmlns='http://www.w3.org/2000/svg' width='180' height='180'%3E%3Cfilter id='g'%3E%3CfeTurbulence type='fractalNoise' baseFrequency='0.85' numOctaves='3' stitchTiles='stitch'/%3E%3C/filter%3E%3Crect width='180' height='180' filter='url(%23g)'/%3E%3C/svg%3E");
  }

  h1, h2, h3, .fonte-deco {
    font-family: "Big Shoulders Display", "Haettenschweiler", "Arial Narrow", sans-serif;
    font-weight: 800; text-transform: uppercase; letter-spacing: .01em;
    line-height: .98;
  }
  h1 { font-size: clamp(2rem, 5.5vw, 3.1rem); margin: 0 0 16px; }
  h2 { font-size: clamp(1.4rem, 3vw, 1.9rem); margin: 0 0 12px; color: var(--texto); }
  h3 { font-size: 1.3rem; margin: 0 0 8px; color: var(--latao-claro); }
  p { margin: 0 0 12px; }
  a { color: var(--latao); text-decoration-color: var(--latao-escuro); text-underline-offset: 3px; }
  a:hover { color: var(--latao-claro); }
  code {
    font-family: ui-monospace, "Cascadia Mono", Consolas, monospace;
    background: var(--superficie-2); border: 1px solid var(--linha);
    padding: 1px 6px; font-size: .86em; color: var(--latao);
  }

  /* Filete duplo: linha grossa + linha fina logo abaixo. Separador clássico
     de art déco e a assinatura mais barata do tema. */
  .filete-duplo {
    height: 4px; border: 0; margin: 0;
    background:
      linear-gradient(var(--latao), var(--latao)) top/100% 2px no-repeat,
      linear-gradient(var(--latao-escuro), var(--latao-escuro)) bottom/100% 1px no-repeat;
  }

  /* ---------- barra de topo ---------- */
  .topo {
    position: fixed; inset: 0 0 auto; z-index: 50;
    display: flex; align-items: center; justify-content: space-between;
    gap: 16px; height: 60px; padding: 0 clamp(14px, 4vw, 34px);
    background: var(--veu-topo);
    border-bottom: 2px solid var(--latao-escuro);
    box-shadow: 0 1px 0 var(--latao-escuro) inset, 0 3px 0 -1px color-mix(in srgb, var(--latao) 22%, transparent);
  }
  .marca {
    display: flex; align-items: center; gap: 11px;
    color: var(--texto); text-decoration: none;
    font-family: "Big Shoulders Display", sans-serif;
    font-weight: 800; font-size: 1.3rem;
    text-transform: uppercase; letter-spacing: .22em;
  }
  .marca img { width: 32px; height: 32px; }
  .topo-dir { display: flex; align-items: center; gap: 10px; }
  .topo-link {
    font-family: "Big Shoulders Display", sans-serif; font-weight: 700;
    font-size: .95rem; text-transform: uppercase; letter-spacing: .16em;
    color: var(--texto-fraco); text-decoration: none; padding: 8px 10px;
  }
  .topo-link:hover { color: var(--latao); }
  .tema {
    display: grid; place-items: center; width: 34px; height: 34px;
    border: 1px solid var(--latao-escuro);
    background: transparent; color: var(--texto-fraco); cursor: pointer;
    clip-path: var(--degrau-p); transition: color .15s, border-color .15s;
  }
  .tema:hover { color: var(--latao); border-color: var(--latao); }
  .tema .sol { display: none; }
  :root[data-tema="claro"] .tema .sol { display: block; }
  :root[data-tema="claro"] .tema .lua { display: none; }

  /* ---------- botões ---------- */
  .botao {
    position: relative; isolation: isolate;
    display: inline-flex; align-items: center; justify-content: center;
    padding: 14px 32px; margin: 5px 6px 5px 0;
    border: 0; cursor: pointer; text-decoration: none;
    clip-path: var(--degrau-p);
    background: linear-gradient(176deg, var(--latao-claro) 0%, var(--latao) 42%, var(--latao-escuro) 100%);
    color: var(--btn-texto);
    font-family: "Big Shoulders Display", sans-serif;
    font-size: 1.05rem; font-weight: 800;
    text-transform: uppercase; letter-spacing: .16em;
    transition: filter .15s ease, transform .15s ease;
  }
  .botao:hover { filter: brightness(1.12); color: var(--btn-texto); }
  .botao:active { transform: translateY(1px); }
  .botao:focus-visible { outline: 2px solid var(--latao-claro); outline-offset: 3px; }
  .botao.vazado { background: var(--latao-escuro); color: var(--latao); }
  .botao.vazado::before {
    content: ""; position: absolute; inset: 1px; z-index: -1;
    background: var(--superficie); clip-path: var(--degrau-p);
    transition: background .15s ease;
  }
  .botao.vazado:hover { filter: none; color: var(--latao-claro); background: var(--latao); }
  .botao.vazado:hover::before { background: color-mix(in srgb, var(--latao) 10%, var(--superficie)); }
  /* Variante verde: só para a ação principal, o que dá ao verde o papel de
     "isto aqui é o que importa" em vez de mais um enfeite. */
  .botao.destaque { background: linear-gradient(176deg, #6fe3c9 0%, var(--verde) 45%, #11705f 100%); }
  .botao.discreto { padding: 10px 20px; font-size: .9rem; }

  /* ---------- molduras ---------- */
  .cartao {
    position: relative; isolation: isolate;
    background: var(--latao-escuro); clip-path: var(--degrau);
    padding: 26px; transition: background .18s ease;
  }
  .cartao::before {
    content: ""; position: absolute; inset: 1px; z-index: -1;
    background: var(--superficie-2); clip-path: var(--degrau);
  }
  .cartao:hover { background: var(--latao); }
  .cartao > :first-child { margin-top: 0; }
  .cartao > :last-child { margin-bottom: 0; }

  /* ---------- hero sem vídeo ---------- */
  /* O fundo agora é desenhado: brilho de latão no alto, verde embaixo, um
     arco déco ao centro e estriado vertical nas laterais. Pesa alguns bytes
     de CSS em vez dos 2,4 MB do vídeo. */
  /* Ocupa a tela inteira (menos nada: a barra do topo é fixa e fica por
     cima). svh e não vh: no celular, vh conta a área atrás da barra de
     endereço e o hero ficaria maior que a tela visível. O resto da página só
     aparece ao rolar, com a revelação de cada seção. */
  .heroi {
    position: relative; overflow: hidden;
    min-height: 100vh; min-height: 100svh;
    display: flex; flex-direction: column; justify-content: center;
    padding: 90px clamp(18px, 5vw, 40px) 70px;
    text-align: center;
    background:
      radial-gradient(92% 62% at 50% -12%, color-mix(in srgb, var(--latao) 20%, transparent) 0%, transparent 62%),
      radial-gradient(70% 48% at 50% 112%, color-mix(in srgb, var(--verde) 14%, transparent) 0%, transparent 70%),
      var(--fundo);
  }
  /* Anéis concêntricos girando atrás do título, em velocidades e sentidos
     diferentes. O terceiro tem só um lado aceso, então vira um arco de luz
     varrendo o círculo — é o que dá vida sem roubar atenção do texto. */
  .heroi-aneis {
    position: absolute; left: 50%; top: 46%; translate: -50% -50%;
    width: min(740px, 112vw); aspect-ratio: 1; pointer-events: none;
  }
  .heroi-aneis i { position: absolute; inset: 0; border-radius: 50%; display: block; }
  .heroi-aneis i:nth-child(1) {
    border: 1px solid color-mix(in srgb, var(--latao) 20%, transparent);
    animation: girar 150s linear infinite;
  }
  .heroi-aneis i:nth-child(2) {
    inset: 9%; border: 1px dashed color-mix(in srgb, var(--latao) 26%, transparent);
    animation: girar 96s linear infinite reverse;
  }
  .heroi-aneis i:nth-child(3) {
    inset: 20%; border: 2px solid color-mix(in srgb, var(--verde) 9%, transparent);
    border-top-color: color-mix(in srgb, var(--verde) 46%, transparent);
    animation: girar 38s linear infinite;
  }
  .heroi-aneis i:nth-child(4) {
    inset: 31%; border: 1px solid color-mix(in srgb, var(--latao) 14%, transparent);
    border-left-color: color-mix(in srgb, var(--latao-claro) 50%, transparent);
    animation: girar 64s linear infinite reverse;
  }
  @keyframes girar { to { rotate: 360deg; } }

  /* Estriado vertical nas bordas, como as colunas caneladas do déco. */
  .heroi::after {
    content: ""; position: absolute; inset: 0; pointer-events: none;
    background:
      repeating-linear-gradient(90deg, color-mix(in srgb, var(--latao) 16%, transparent) 0 1px, transparent 1px 11px) left/88px 100% no-repeat,
      repeating-linear-gradient(90deg, color-mix(in srgb, var(--latao) 16%, transparent) 0 1px, transparent 1px 11px) right/88px 100% no-repeat;
    -webkit-mask-image: linear-gradient(180deg, transparent, #000 35%, #000 65%, transparent);
            mask-image: linear-gradient(180deg, transparent, #000 35%, #000 65%, transparent);
  }
  .heroi-dentro { position: relative; z-index: 1; max-width: 760px; margin: 0 auto; }
  .sobrancelha {
    display: inline-block;
    font-family: "Big Shoulders Display", sans-serif; font-weight: 700;
    font-size: .95rem; text-transform: uppercase; letter-spacing: .3em;
    color: var(--latao); margin: 0 0 16px;
    padding: 5px 16px; border-block: 1px solid color-mix(in srgb, var(--latao) 40%, transparent);
  }
  .heroi h1 {
    font-size: clamp(2.4rem, 7vw, 4.6rem); font-weight: 800;
    margin: 0 0 18px;
    background: var(--grad-titulo);
    -webkit-background-clip: text; background-clip: text; color: transparent;
  }
  .heroi .ornamento { margin-bottom: 22px; }
  /* O logo do Discord no lugar da palavra, no mesmo latão do título. A
     altura acompanha a das letras (em), então escala junto com o h1. */
  .logo-discord {
    display: inline-block; height: .78em; width: auto;
    vertical-align: -.04em; margin-left: .06em;
  }
  .logo-discord .topo { stop-color: var(--latao-claro); }
  .logo-discord .base { stop-color: var(--latao); }
  .selos {
    list-style: none; padding: 0; margin: 0 auto 30px;
    display: flex; flex-wrap: wrap; justify-content: center; gap: 10px;
  }
  .selos li {
    display: inline-flex; align-items: center; gap: 9px; margin: 0;
    padding: 9px 16px; border: 1px solid var(--latao-escuro);
    background: color-mix(in srgb, var(--superficie) 70%, transparent);
    font-family: "Big Shoulders Display", sans-serif; font-weight: 700;
    font-size: .95rem; text-transform: uppercase; letter-spacing: .12em; color: var(--texto);
    clip-path: var(--degrau-p);
  }
  .selos code { background: none; border: 0; padding: 0; font-size: .95em; text-transform: none; letter-spacing: 0; }
  /* Pontinho "ligado", como o status online do Discord. */
  .selos .ponto {
    width: 8px; height: 8px; border-radius: 50%; flex: none;
    background: #23a55a; box-shadow: 0 0 8px #23a55a;
  }
  .rolar {
    position: absolute; left: 50%; bottom: 22px; z-index: 1; translate: -50% 0;
    display: grid; place-items: center; width: 42px; height: 42px;
    color: var(--latao); border: 1px solid var(--latao-escuro); clip-path: var(--degrau-p);
    animation: quicar 2.2s ease-in-out infinite;
  }
  .rolar:hover { color: var(--latao-claro); border-color: var(--latao); }
  @keyframes quicar { 0%, 100% { transform: translateY(0); } 50% { transform: translateY(7px); } }
  .acoes { display: flex; flex-wrap: wrap; gap: 4px; justify-content: center; }

  /* Losango entre dois filetes, versão enxuta do separador déco. */
  .ornamento { display: flex; align-items: center; justify-content: center; gap: 13px; margin: 0 0 22px; }
  .ornamento::before, .ornamento::after {
    content: ""; height: 1px; width: clamp(40px, 12vw, 110px);
    background: linear-gradient(90deg, transparent, var(--latao));
  }
  .ornamento::after { background: linear-gradient(90deg, var(--latao), transparent); }
  .ornamento i { width: 7px; height: 7px; rotate: 45deg; background: var(--latao); }

  /* ---------- as funções, em destaque ---------- */
  .faixa { padding: clamp(48px, 7vw, 76px) clamp(18px, 5vw, 40px); }
  .faixa.escura { background: var(--superficie); border-block: 1px solid var(--latao-escuro); }
  .limite { max-width: 1120px; margin: 0 auto; }
  .titulo-secao { text-align: center; margin-bottom: 36px; }
  .titulo-secao h2 { margin-bottom: 14px; }
  .titulo-secao .ornamento { margin-bottom: 0; }

  .funcoes { display: grid; gap: 14px; grid-template-columns: repeat(auto-fit, minmax(300px, 1fr)); }
  /* Cada função é um painel alto com a amostra ao vivo embaixo: o que o bot
     faz deixa de ser texto e vira demonstração. */
  .funcao {
    position: relative; isolation: isolate;
    background: var(--latao-escuro); clip-path: var(--degrau);
    /* Texto numa linha da grade e amostra ao vivo na outra: assim o filete
       e o rótulo "ao vivo" ficam na mesma altura em todos os cartões. */
    display: grid; grid-row: span 2; grid-template-rows: subgrid; row-gap: 0; align-content: start;
    padding: 1px; transition: background .2s ease, transform .2s ease;
  }
  .funcao::before {
    content: ""; position: absolute; inset: 1px; z-index: -1;
    background: linear-gradient(180deg, var(--superficie-2) 0%, var(--superficie) 100%);
    clip-path: var(--degrau);
  }
  .funcao:hover { background: var(--latao); transform: translateY(-3px); }
  .funcao-corpo { padding: 18px 18px 10px; flex: 1; text-align: center; }
  .funcao h3 { color: var(--texto); margin-bottom: 6px; font-size: 1.2rem; }
  .funcao p { color: var(--texto-fraco); font-size: .86rem; line-height: 1.45; margin: 0; }
  .funcao p code { white-space: nowrap; }
  /* Rodapé da função: a amostra do dado real, separada por filete duplo. */
  .funcao-ao-vivo {
    margin: 10px 18px 16px; padding-top: 10px; text-align: center;
    border-top: 2px solid var(--latao-escuro);
    box-shadow: 0 -4px 0 -3px var(--latao-escuro);
  }
  .rotulo-vivo {
    display: flex; align-items: center; justify-content: center; gap: 7px;
    font-family: "Big Shoulders Display", sans-serif; font-weight: 700;
    font-size: .8rem; text-transform: uppercase; letter-spacing: .18em;
    color: var(--verde); margin: 0 0 8px;
  }
  .rotulo-vivo::before {
    content: ""; width: 6px; height: 6px; rotate: 45deg;
    background: var(--verde); box-shadow: 0 0 7px var(--verde);
  }
  .valor-vivo {
    font-family: "Big Shoulders Display", sans-serif; font-weight: 700;
    font-size: 1.25rem; color: var(--latao-claro); margin: 0; line-height: 1.1;
  }
  .valor-vivo small { display: block; font-family: "Spiegel", sans-serif; font-weight: 400; font-size: .8rem; letter-spacing: 0; text-transform: none; color: var(--texto-fraco); margin-top: 5px; }
  .campeoes-vivo { display: flex; flex-wrap: wrap; justify-content: center; gap: 4px; }
  .campeoes-vivo img { width: 28px; height: 28px; border: 1px solid var(--latao-escuro); background: var(--fundo); }
  .campeoes-vivo img.quadro-skin { width: 40px; height: 40px; object-fit: cover; }
  .video-vivo { display: flex; flex-direction: column; gap: 7px; text-decoration: none; color: var(--texto); font-size: .86rem; line-height: 1.35; }
  .video-vivo img { width: 100%; height: auto; aspect-ratio: 16 / 9; object-fit: cover; border: 1px solid var(--latao-escuro); }
  .video-vivo:hover img { border-color: var(--latao); }

  /* ---------- prévia da mensagem no Discord ---------- */
  .previa { max-width: 620px; margin: 0 auto; border: 1px solid var(--linha); background: #313338; text-align: left; }
  .previa-barra {
    display: flex; align-items: center; gap: 8px;
    padding: 11px 16px; border-bottom: 1px solid #26282c;
    color: #b5bac1; font-size: .85rem; font-weight: 600;
  }
  .previa-msg { display: flex; gap: 14px; padding: 16px; }
  .previa-avatar { width: 38px; height: 38px; border-radius: 50%; flex: none; background: #1e1f22; }
  .previa-nome { color: #f2f3f5; font-weight: 600; font-size: .92rem; margin: 0 0 6px; }
  .previa-tag { background: #5865f2; color: #fff; font-size: .62rem; font-weight: 700; padding: 1px 5px; border-radius: 3px; margin-left: 5px; vertical-align: 2px; }
  .previa-hora { color: #949ba4; font-size: .72rem; font-weight: 400; margin-left: 7px; }
  .previa-embed { border-left: 4px solid var(--latao); background: #2b2d31; padding: 13px 16px; max-width: 460px; }
  .previa-embed strong { display: block; color: #f2f3f5; font-size: .94rem; margin-bottom: 9px; }
  .previa-campeoes { display: flex; flex-wrap: wrap; gap: 5px; }
  .previa-campeoes img { width: 38px; height: 38px; border: 1px solid var(--latao); background: #1e1f22; }
  .previa-rodape { color: #949ba4; font-size: .75rem; margin: 10px 0 0; }

  .previa-comando { color: #949ba4; font-size: .78rem; margin: 0 0 6px; }
  .previa-comando code { background: none; border: 0; padding: 0; color: #c9cdfb; }
  .previa-rotulo { color: #b5bac1; font-size: .78rem; font-weight: 600; margin: 0 0 6px; }

  /* ---------- builds ---------- */
  .busca {
    width: 100%; font: inherit; color: var(--texto); padding: 12px 14px; margin: 6px 0 18px;
    border: 1px solid var(--linha); border-radius: 0; background: var(--fundo);
  }
  .busca:focus-visible { outline: 2px solid var(--latao); outline-offset: 2px; border-color: var(--latao); }
  .titulo-builds { display: flex; align-items: center; flex-wrap: wrap; gap: 6px 14px; }
  .selo-patch {
    font-family: inherit; font-size: .8rem; letter-spacing: .04em; padding: 4px 12px; border-radius: 999px;
    background: var(--verde-escuro); color: var(--verde); -webkit-text-fill-color: var(--verde); vertical-align: middle;
  }
  .sub-builds { font-size: 1rem; letter-spacing: .08em; text-transform: uppercase; color: var(--latao); margin: 22px 0 10px; }
  .destaques-rota { display: grid; grid-template-columns: repeat(5, minmax(0, 1fr)); gap: 10px; margin-bottom: 22px; }
  .destaque-rota {
    display: flex; flex-direction: column; align-items: center; text-align: center; gap: 8px; padding: 12px 6px; text-decoration: none;
    background: var(--superficie); border: 1px solid var(--linha); color: var(--texto);
  }
  .destaque-rota:hover { border-color: var(--latao); }
  .destaque-rota img { width: 48px; height: 48px; border: 1px solid var(--latao-escuro); flex: none; }
  .destaque-rota span { display: flex; flex-direction: column; line-height: 1.25; min-width: 0; max-width: 100%; }
  .destaque-rota small { color: var(--latao); font-size: .7rem; letter-spacing: .08em; text-transform: uppercase; }
  .destaque-rota b { font-weight: 600; white-space: nowrap; overflow: hidden; text-overflow: ellipsis; }
  .destaque-rota em { font-style: normal; color: var(--verde); font-size: .78rem; }
  .filtro-classes { display: flex; flex-wrap: wrap; gap: 6px; margin: -6px 0 18px; }
  .filtro-classes button {
    font: inherit; font-size: .82rem; padding: 5px 12px; border-radius: 999px; cursor: pointer;
    background: transparent; color: var(--texto); border: 1px solid var(--linha);
  }
  .filtro-classes button span { color: var(--texto-fraco); margin-left: 2px; }
  .filtro-classes button:hover { border-color: var(--latao); }
  .filtro-classes button.ativo { background: var(--latao); color: var(--btn-texto); border-color: var(--latao); }
  .filtro-classes button.ativo span { color: var(--btn-texto); }
  .sem-resultado { color: var(--texto-fraco); text-align: center; margin: 24px 0; }
  .grade-campeoes { display: grid; grid-template-columns: repeat(auto-fill, minmax(78px, 1fr)); gap: 10px; }
  .grade-campeoes a {
    display: flex; flex-direction: column; align-items: center; gap: 4px;
    text-decoration: none; color: var(--texto-fraco); font-size: .74rem; text-align: center; line-height: 1.2;
  }
  .grade-campeoes a:hover { color: var(--latao-claro); }
  .grade-campeoes img { width: 56px; height: 56px; border: 1px solid var(--latao-escuro); background: var(--fundo); }
  .grade-campeoes a:hover img { border-color: var(--latao); }
  .build-topo { display: flex; align-items: center; flex-wrap: wrap; gap: 12px 16px; margin-bottom: 18px; }
  .build-nome { flex: 1 1 220px; min-width: 0; }
  .build-abas { display: flex; flex-direction: column; align-items: flex-end; gap: 6px; }
  .build-abas .abas { margin: 0; }
  .verde { color: var(--verde); }
  .build-grade {
    display: grid; grid-template-columns: minmax(0, 1.55fr) minmax(0, 1fr); column-gap: 16px; align-items: start;
    grid-template-areas: "esq dir" "hab dir"; grid-template-rows: auto 1fr;
  }
  .build-esq { grid-area: esq; } .build-dir { grid-area: dir; } .build-hab { grid-area: hab; }
  main.conteudo .build-grade .cartao { margin: 0 0 16px; }
  .ordem-compra { display: flex; flex-wrap: wrap; align-items: flex-start; gap: 4px 2px; }
  .ordem-compra .seta { align-self: center; margin-top: 4px; color: var(--latao); font-size: 1.4rem; padding: 0 2px; }
  .passo, .depois-slot { display: flex; flex-direction: column; align-items: center; gap: 6px; }
  .passo small, .depois-slot small { font-size: .66rem; letter-spacing: .08em; text-transform: uppercase; color: var(--latao); }
  .passo-itens { display: flex; gap: 4px; }
  .depois { display: flex; flex-wrap: wrap; gap: 14px 22px; }
  .depois-slot { align-items: flex-start; }
  .item em { font-style: normal; color: var(--verde); }
  .rotulo-arvore { margin: 0 0 6px; font-size: .78rem; letter-spacing: .06em; text-transform: uppercase; color: var(--latao); }
  .runas-linha + .rotulo-arvore { margin-top: 14px; }
  .runas-linha .item { width: 64px; }
  .runas-linha .item img { width: 40px; height: 40px; border-radius: 50%; }
  .runas-linha .item.runa.chave img { width: 52px; height: 52px; }
  .fragmentos { margin: 12px 0 0; font-size: .8rem; }
  .nota-complemento { margin: 12px 0 0; font-size: .8rem; }
  .maximizar { display: flex; align-items: center; gap: 14px; margin-bottom: 14px; }
  .tabela-niveis-rolagem { overflow-x: auto; }
  .tabela-niveis { border-collapse: separate; border-spacing: 3px; font-size: .78rem; }
  .tabela-niveis th { color: var(--texto-fraco); font-weight: 600; padding: 0 4px; text-align: center; }
  .tabela-niveis tbody th { color: var(--latao-claro); font-size: .9rem; }
  .tabela-niveis td { width: 30px; height: 28px; text-align: center; background: var(--fundo); border: 1px solid var(--linha); }
  .tabela-niveis td.n-q { background: #2b5f9e; border-color: #4a86cf; color: #fff; }
  .tabela-niveis td.n-w { background: #23755a; border-color: #3aa37f; color: #fff; }
  .tabela-niveis td.n-e { background: #9a6417; border-color: #c98c2d; color: #fff; }
  .tabela-niveis td.n-r { background: #8f2a2a; border-color: #c24848; color: #fff; }
  .build-topo img { width: 72px; height: 72px; border: 2px solid var(--latao); flex: none; }
  .build-topo h1 { margin: 0 0 4px; }
  .build-topo p { margin: 0; }
  .abas { display: flex; flex-wrap: wrap; gap: 6px; margin: 14px 0 4px; }
  .abas a { text-decoration: none; }
  .abas .tag.ok { background: color-mix(in srgb, var(--verde) 14%, transparent); }
  .linha-itens { display: flex; flex-wrap: wrap; align-items: flex-start; gap: 8px; }
  .item { display: flex; flex-direction: column; align-items: center; gap: 5px; width: 76px; text-align: center; font-size: .74rem; line-height: 1.2; color: var(--texto-fraco); }
  .item img { width: 50px; height: 50px; border: 1px solid var(--latao); background: var(--fundo); }
  .item.runa img { border-radius: 50%; border-color: var(--latao-escuro); background: var(--superficie); padding: 3px; }
  .item.runa.chave img { width: 60px; height: 60px; border-color: var(--latao); }
  .seta { align-self: center; margin-top: -18px; color: var(--latao); font-size: 1.1rem; }
  .estat { font-size: .84rem; color: var(--texto-fraco); margin: 12px 0 0; }
  .estat strong { color: var(--verde); }
  .teclas { display: flex; gap: 6px; align-items: center; flex-wrap: wrap; font-family: "Big Shoulders Display", sans-serif; font-weight: 800; font-size: 1.4rem; color: var(--latao-claro); }
  .teclas span.tecla { display: grid; place-items: center; width: 38px; height: 38px; border: 1px solid var(--latao); background: var(--fundo); clip-path: var(--degrau-p); }
  .duas-colunas { display: grid; gap: 16px; grid-template-columns: repeat(auto-fit, minmax(260px, 1fr)); }
  main.conteudo .duas-colunas .cartao { margin: 0; }
  /* ---------- comandos ---------- */
  .comandos { display: grid; gap: 12px; grid-template-columns: repeat(auto-fit, minmax(230px, 1fr)); }
  .comando {
    display: flex; align-items: baseline; gap: 11px; padding: 15px 20px;
    background: var(--superficie-2); border-left: 3px solid var(--latao);
  }
  .comando code { background: none; border: 0; padding: 0; font-size: 1rem; font-weight: 600; }
  .comando span { color: var(--texto-fraco); font-size: .88rem; }

  /* ---------- páginas internas ---------- */
  main.conteudo { max-width: 720px; margin: 0 auto; padding: 100px 20px 70px; }
  main.conteudo.largo { max-width: 1200px; }
  main.conteudo.medio { max-width: 1000px; }
  main.cheio { padding: 0; }
  .centro { text-align: center; }
  .voltar {
    display: inline-block; font-family: "Big Shoulders Display", sans-serif;
    font-weight: 700; font-size: .92rem; text-transform: uppercase;
    letter-spacing: .16em; text-decoration: none; margin-bottom: 18px;
  }
  main.conteudo .cartao { margin: 16px 0; }
  main.conteudo .cartao:hover { background: var(--latao-escuro); }

  /* ---------- formulário ---------- */
  .interruptor { display: flex; align-items: center; gap: 15px; font-size: .95rem; font-weight: 600; margin: 0 0 18px; cursor: pointer; }
  /* Etiqueta de recurso novo (ex.: aviso do PBE). */
  .selo-novo {
    display: inline-block; vertical-align: middle; margin-left: 8px;
    padding: 2px 9px; border-radius: 999px; font-size: .68rem; letter-spacing: .1em; text-transform: uppercase;
    font-family: "Spiegel", system-ui, sans-serif; font-weight: 700;
    color: #fff; background: #9b6bf2;
  }
  .campo { display: flex; flex-wrap: wrap; align-items: center; gap: 10px; margin: 0 0 12px; }
  .campo > span {
    color: var(--texto-fraco); min-width: 150px;
    font-family: "Big Shoulders Display", sans-serif; font-weight: 700;
    font-size: .92rem; text-transform: uppercase; letter-spacing: .13em;
  }
  .campo select { flex: 1; min-width: 200px; }

  select {
    appearance: none; -webkit-appearance: none; -moz-appearance: none;
    font: inherit; font-size: .9rem; color: var(--texto); cursor: pointer;
    padding: 10px 36px 10px 13px;
    border: 1px solid var(--linha); border-radius: 0;
    background-color: var(--fundo);
    background-image: url("data:image/svg+xml,%3Csvg xmlns='http://www.w3.org/2000/svg' viewBox='0 0 24 24' fill='none' stroke='%23c8a24a' stroke-width='2.5' stroke-linecap='round'%3E%3Cpath d='M6 9l6 6 6-6'/%3E%3C/svg%3E");
    background-repeat: no-repeat; background-position: right 13px center; background-size: 13px;
    transition: border-color .15s ease;
  }
  select:hover { border-color: var(--latao); }
  select:focus-visible { outline: 2px solid var(--latao); outline-offset: 2px; border-color: var(--latao); }
  option { background: var(--superficie); color: var(--texto); }

  /* Losango, não quadrado: rima com o ornamento e com o ponto do rótulo
     "ao vivo". A margem compensa a sobra da diagonal (17px girado desenha
     24px), senão ele encosta na moldura do cartão. */
  input[type="checkbox"] {
    appearance: none; -webkit-appearance: none;
    width: 17px; height: 17px; flex: none; margin: 0 0 0 4px; cursor: pointer;
    border: 1px solid var(--linha); border-radius: 0; rotate: 45deg;
    background: var(--fundo); transition: background-color .15s ease, border-color .15s ease;
  }
  input[type="checkbox"]:hover { border-color: var(--latao); }
  input[type="checkbox"]:checked { background-color: var(--verde); border-color: var(--verde); }
  input[type="checkbox"]:focus-visible { outline: 2px solid var(--latao); outline-offset: 3px; }

  .aviso, .fraco { color: var(--texto-fraco); font-size: .88rem; }
  .tiles { display: grid; grid-template-columns: repeat(auto-fit, minmax(140px, 1fr)); gap: 12px; margin: 18px 0; }
  .tile { background: var(--superficie-2); border: 1px solid var(--linha); padding: 16px; text-align: center; clip-path: var(--degrau-p); }
  .tile strong { display: block; font-family: "Big Shoulders Display", sans-serif; font-weight: 800; font-size: 2rem; line-height: 1.1; color: var(--latao); }
  .tile span {
    color: var(--texto-fraco); font-size: .78rem;
    text-transform: uppercase; letter-spacing: .12em;
  }
  .tag {
    display: inline-block; padding: 2px 10px; font-size: .72rem;
    font-family: "Big Shoulders Display", sans-serif; font-weight: 700;
    text-transform: uppercase; letter-spacing: .12em;
    border: 1px solid var(--linha); color: var(--texto-fraco);
  }
  .tag.ok { border-color: var(--verde); color: var(--verde); }
  .tag.atencao { border-color: var(--alerta); color: var(--alerta); }

  /* ---------- estatísticas do painel de uso ---------- */
  .grafico {
    display: flex; align-items: flex-end; gap: 3px; height: 170px;
    margin: 18px 0 26px; padding: 0 2px; border-bottom: 1px solid var(--linha);
  }
  .grafico.baixo { height: 90px; margin-bottom: 4px; }
  .grafico .barra { position: relative; flex: 1; height: 100%; display: flex; align-items: flex-end; }
  .grafico .barra span { position: absolute; left: 0; right: 0; bottom: 0; min-height: 1px; }
  .grafico .barra-total { background: color-mix(in srgb, var(--latao) 35%, transparent); }
  .grafico .barra-unicos { background: var(--verde); left: 22% !important; right: 22% !important; }
  .grafico .barra:hover .barra-total { background: color-mix(in srgb, var(--latao) 60%, transparent); }
  .grafico small {
    position: absolute; top: 100%; left: 50%; translate: -50% 4px;
    font-size: .64rem; color: var(--texto-fraco); white-space: nowrap;
  }
  .legenda i { display: inline-block; width: 10px; height: 10px; margin: 0 4px -1px 10px; }
  .legenda i:first-child { margin-left: 0; }
  .leg-total { background: color-mix(in srgb, var(--latao) 35%, transparent); }
  .leg-unicos { background: var(--verde); }
  .tabela-estat { width: 100%; border-collapse: collapse; font-size: .9rem; }
  .tabela-estat td { padding: 7px 4px; border-bottom: 1px solid var(--linha); }
  .tabela-estat td:last-child { text-align: right; font-weight: 600; color: var(--latao-claro); white-space: nowrap; }
  .tabela-estat code { background: none; border: 0; padding: 0; }
  .tabela-estat th {
    padding: 6px 4px; border-bottom: 1px solid var(--linha); text-align: right;
    font-size: .72rem; font-weight: 600; text-transform: uppercase; letter-spacing: .06em; color: var(--texto-fraco);
  }
  .tabela-estat th:first-child { text-align: left; }
  .tabela-estat.colunas td { text-align: right; white-space: nowrap; }
  .tabela-estat.colunas td:first-child { text-align: left; white-space: normal; font-weight: 400; color: var(--texto); }
  .tabela-estat.colunas td:not(:first-child):not(:last-child) { color: var(--texto); font-weight: 400; }
  .rolagem-x { overflow-x: auto; }
  .glossario { display: grid; gap: 10px; grid-template-columns: repeat(auto-fit, minmax(220px, 1fr)); margin: 6px 0 0; }
  .glossario div { border-left: 2px solid var(--latao-escuro); padding: 2px 0 2px 12px; }
  .glossario dt { font-family: "Big Shoulders Display", sans-serif; font-weight: 700; text-transform: uppercase; letter-spacing: .08em; color: var(--latao); }
  .glossario dd { margin: 2px 0 0; font-size: .88rem; color: var(--texto-fraco); }
  .funil { display: flex; flex-direction: column; gap: 8px; margin-top: 10px; }
  .funil-etapa { position: relative; padding: 9px 12px; background: var(--superficie-2); border: 1px solid var(--linha); display: flex; justify-content: space-between; gap: 10px; font-size: .92rem; }
  .funil-etapa i { position: absolute; left: 0; top: 0; bottom: 0; background: color-mix(in srgb, var(--verde) 22%, transparent); }
  .funil-etapa span, .funil-etapa strong { position: relative; }
  .funil-etapa strong { color: var(--latao-claro); white-space: nowrap; }
  .sugestao summary { cursor: pointer; list-style: none; display: flex; align-items: center; gap: 10px; }
  .sugestao summary::-webkit-details-marker { display: none; }
  .sugestao summary::after { content: "▾"; margin-left: auto; color: var(--latao); transition: rotate .2s; }
  .sugestao:not([open]) summary::after { rotate: -90deg; }
  .sugestao summary h2 { margin: 0; }
  .sugestao h3 { margin: 22px 0 8px; }
  .sugestoes { display: grid; gap: 12px; grid-template-columns: repeat(auto-fit, minmax(175px, 1fr)); margin: 14px 0 0; }
  .sugestao-canal { background: var(--superficie-2); border: 1px solid var(--linha); padding: 14px 16px; clip-path: var(--degrau-p); }
  .sugestao-canal p { margin: 8px 0 0; font-size: .92rem; }
  .sugestao-topo { display: flex; align-items: center; gap: 10px; flex-wrap: wrap; }
  .sugestao-topo div { display: flex; flex-direction: column; flex: 1; min-width: 120px; }
  .sugestao-topo code { font-size: .82rem; color: var(--latao-claro); background: none; border: 0; padding: 0; }
  .sugestao-icone { font-size: 1.6rem; line-height: 1; }
  .passos { margin: 0; padding-left: 20px; display: grid; gap: 8px; }
  .passos li { padding-left: 4px; }
  .acoes-sugestao { display: flex; flex-wrap: wrap; gap: 8px; margin-top: 16px; align-items: center; }
  .destaque-sugestao { outline: 2px solid var(--verde); outline-offset: 2px; transition: outline-color .6s; }
  /* ---------- painel de uso: números, gráficos e servidores ---------- */
  :root { --serie-1: #26a38b; --serie-2: #b48e3a; }
  :root[data-tema="claro"] { --serie-1: #178a74; --serie-2: #9a7429; }
  .periodos { display: flex; flex-wrap: wrap; gap: 6px; margin: 18px 0 0; }
  .periodos a { padding: 7px 14px; border: 1px solid var(--linha); border-radius: 999px; color: inherit; text-decoration: none; font-size: .9rem; }
  .periodos a:hover { border-color: var(--latao); }
  .periodos a.ativo { background: var(--latao); border-color: var(--latao); color: var(--fundo); font-weight: 600; }
  .abas-avisos { margin: 0 0 18px; }
  .kpis { display: grid; gap: 12px; grid-template-columns: repeat(auto-fit, minmax(190px, 1fr)); margin: 20px 0; }
  .graficos { grid-template-columns: repeat(auto-fit, minmax(min(100%, 480px), 1fr)); }
  .kpi { position: relative; display: flex; flex-direction: column; gap: 4px; padding: 16px 16px 40px; background: var(--superficie); border: 1px solid var(--linha); clip-path: var(--degrau-p); min-height: 140px; }
  .kpi-rotulo { font-size: .8rem; color: var(--texto-fraco); }
  .kpi-valor { font-family: "Big Shoulders Display", sans-serif; font-weight: 800; font-size: 2.3rem; line-height: 1; color: var(--texto); }
  .kpi .delta { font-size: .82rem; font-weight: 600; }
  .kpi .delta small { font-weight: 400; color: var(--texto-fraco); }
  .kpi-detalhe { font-size: .8rem; color: var(--texto-fraco); }
  .kpi .mini { position: absolute; left: 16px; right: 16px; bottom: 10px; width: calc(100% - 32px); height: 24px; }
  .kpi .mini polyline { fill: none; stroke: var(--serie-1); stroke-width: 2; stroke-linejoin: round; stroke-linecap: round; vector-effect: non-scaling-stroke; }
  .saude { list-style: none; padding: 0; margin: 0; display: grid; gap: 8px; }
  .saude li { display: flex; gap: 10px; align-items: baseline; }
  .saude li.ok span { color: var(--verde); }
  .saude li.atencao span { color: var(--alerta); }
  .saude li.atencao { font-weight: 600; }
  .graficos { display: grid; gap: 16px; grid-template-columns: repeat(auto-fit, minmax(320px, 1fr)); }
  main.conteudo .graficos .cartao { margin: 0; }
  .graficos .cartao h2 { margin-bottom: 4px; }
  .grafico-svg { width: 100%; height: auto; display: block; margin-top: 10px; overflow: visible; }
  .grafico-svg .grade { stroke: var(--linha); stroke-width: 1; }
  .grafico-svg .eixo { fill: var(--texto-fraco); font-size: 12px; font-family: "Spiegel", sans-serif; }
  .grafico-svg .area-alvo { fill: transparent; }
  .grafico-svg .alvo:hover .area-alvo { fill: color-mix(in srgb, var(--texto) 6%, transparent); }
  .grafico-svg path.serie-1 { fill: var(--serie-1); }
  .grafico-svg path.serie-2 { fill: var(--serie-2); }
  .grafico-svg .linha-serie-1 { fill: none; stroke: var(--serie-1); stroke-width: 2; stroke-linejoin: round; stroke-linecap: round; }
  .grafico-svg .area-serie-1 { fill: var(--serie-1); opacity: .1; }
  .grafico-svg .ponto-fim { fill: var(--serie-1); stroke: var(--superficie); stroke-width: 2; }
  .grafico-svg .ponto-hover { fill: var(--serie-1); stroke: var(--superficie); stroke-width: 2; opacity: 0; }
  .grafico-svg .alvo:hover .ponto-hover { opacity: 1; }
  .grafico-svg .rotulo-fim { fill: var(--texto); font-size: 13px; font-weight: 600; font-family: "Spiegel", sans-serif; }
  .legenda-serie { display: flex; gap: 16px; font-size: .82rem; color: var(--texto-fraco); }
  .legenda-serie i { display: inline-block; width: 10px; height: 10px; border-radius: 2px; margin-right: 6px; vertical-align: -1px; }
  .legenda-serie i.serie-1 { background: var(--serie-1); }
  .legenda-serie i.serie-2 { background: var(--serie-2); }
  .barras-h { display: grid; gap: 10px; margin-top: 12px; }
  .barra-h { display: grid; grid-template-columns: minmax(110px, 42%) 1fr auto; gap: 10px; align-items: center; font-size: .88rem; }
  .barra-h-rotulo { overflow: hidden; text-overflow: ellipsis; white-space: nowrap; }
  .barra-h-rotulo code { background: none; border: 0; padding: 0; }
  .barra-h-trilho { height: 12px; }
  .barra-h-trilho i { display: block; height: 12px; background: var(--serie-1); border-radius: 0 4px 4px 0; }
  .barra-h-valor { font-weight: 600; white-space: nowrap; }
  .barra-h-valor small { font-weight: 400; color: var(--texto-fraco); }
  .barra-h:hover .barra-h-trilho i { filter: brightness(1.15); }
  .titulo-servidores { margin-top: 36px; }
  .servidores { display: grid; gap: 16px; grid-template-columns: repeat(auto-fill, minmax(330px, 1fr)); margin: 16px 0; }
  .servidor { background: var(--superficie); border: 1px solid var(--linha); clip-path: var(--degrau); padding: 18px; display: flex; flex-direction: column; gap: 12px; }
  .servidor.suspeito { border-color: var(--alerta); }
  .formato-patch { margin: 18px 0 14px; padding-top: 14px; border-top: 1px solid var(--linha); }
  .formato-patch h3 { margin: 0 0 10px; font-size: 15px; }
  .fp-opcoes { display: grid; grid-template-columns: repeat(auto-fit, minmax(180px, 1fr)); gap: 8px; margin-bottom: 12px; }
  .fp-opcao { display: flex; gap: 8px; align-items: flex-start; padding: 10px 12px; border: 1px solid var(--linha); border-radius: 6px; cursor: pointer; background: var(--superficie-2); }
  .fp-opcao:has(input:checked) { border-color: var(--verde); }
  .fp-opcao span { display: flex; flex-direction: column; gap: 2px; }
  .fp-opcao em { font-style: normal; font-size: 13px; color: var(--texto-fraco); }
  .fp-ajustes { display: flex; flex-direction: column; gap: 10px; margin: 4px 0 14px; }
  .fp-ajuste { display: flex; align-items: center; gap: 10px; font-size: .9rem; cursor: pointer; color: var(--texto); }
  .fp-ajuste input[type="checkbox"] { width: 32px; height: 18px; margin: 0; rotate: 0deg; border-radius: 999px; position: relative; background: var(--superficie-2); border-color: var(--linha); }
  .fp-ajuste input[type="checkbox"]::before { content: ""; position: absolute; top: 2px; left: 2px; width: 12px; height: 12px; border-radius: 50%; background: var(--texto-fraco); transition: transform .15s ease, background-color .15s ease; }
  .fp-ajuste input[type="checkbox"]:checked { background: var(--verde); border-color: var(--verde); }
  .fp-ajuste input[type="checkbox"]:checked::before { transform: translateX(14px); background: var(--btn-texto); }
  .fp-ajuste.fp-off { opacity: .45; }
  .fp-ver summary { cursor: pointer; color: var(--verde); font-size: 14px; margin-bottom: 10px; }
  .fp-previa { background: #313338; border-radius: 8px; padding: 14px; max-width: 460px; }
  .fp-msg { border-left: 4px solid #0ac8b9; background: #2b2d31; border-radius: 4px; padding: 10px 12px; color: #dbdee1; font-size: 13px; display: flex; flex-direction: column; gap: 6px; }
  .fp-msg [hidden] { display: none !important; }
  .fp-msg p, .fp-msg small, .fp-msg b { margin: 0; display: block; }
  .fp-msg [data-parte="lista-completa"], .fp-msg [data-parte="lista-resumida"], .fp-msg [data-parte="skins"] { display: flex; flex-direction: column; gap: 3px; }
  .fp-msg [data-parte="lista-completa"] b { margin-top: 4px; color: #f2f3f5; }
  .fp-msg small { color: #949ba4; font-size: 11px; }
  .fp-titulo { font-size: 17px; color: #f2f3f5; }
  .fp-intro { border-left: 3px solid #4e5058; padding-left: 8px; color: #b5bac1; }
  .fp-img { height: 70px; border-radius: 6px; background: linear-gradient(135deg, #1c3a4a, #3b2a4f); display: flex; align-items: center; justify-content: center; color: #949ba4; font-size: 11px; }
  .fp-img.fp-baixa { height: 40px; }
  .fp-skins { display: grid; grid-template-columns: repeat(3, 1fr); gap: 4px; }
  .fp-skins span { height: 34px; border-radius: 4px; background: linear-gradient(135deg, #4a2a3a, #2a3a4f); }
  .fp-previa [hidden] { display: none !important; }
  .fp-msg-video { border-left-color: #e0303b; }
  .fp-simples { color: #dbdee1; font-size: 13px; display: flex; flex-direction: column; gap: 6px; }
  .fp-simples small, .fp-youtube small { color: #949ba4; font-size: 11px; }
  .fp-link { color: #00a8fc; }
  .fp-youtube { border-left: 4px solid #ff0000; background: #2b2d31; border-radius: 4px; padding: 10px 12px; display: flex; flex-direction: column; gap: 4px; max-width: 340px; }
  .fp-youtube b { color: #f2f3f5; font-size: 12px; }
  .fp-play { height: 110px; font-size: 26px; color: #f2f3f5; }
  .fp-botao { align-self: flex-start; background: #4e5058; color: #f2f3f5; border-radius: 4px; padding: 4px 10px; font-size: 12px; }

  .servidor-topo { display: flex; gap: 12px; align-items: center; }
  .servidor-topo h3 { margin: 0; font-size: 1.15rem; line-height: 1.2; }
  .servidor-topo p { margin: 2px 0 0; font-size: .82rem; }
  .servidor-icone { width: 48px; height: 48px; border-radius: 14px; flex: none; object-fit: cover; }
  .servidor-icone.sem { display: grid; place-items: center; background: var(--superficie-2); color: var(--texto-fraco); font-weight: 700; font-size: .85rem; }
  .sinais { margin: 0; font-size: .85rem; color: var(--alerta); font-weight: 600; }
  .sinais.ok { color: var(--texto-fraco); font-weight: 400; }
  .dono { display: grid; grid-template-columns: auto 1fr; gap: 6px 10px; align-items: center; padding: 10px; background: var(--superficie-2); }
  .dono img { width: 36px; height: 36px; border-radius: 50%; }
  .dono > div:not(.dono-acoes) { display: flex; flex-direction: column; font-size: .88rem; }
  .dono .fraco { font-size: .8rem; }
  .dono-acoes { grid-column: 1 / -1; display: flex; flex-wrap: wrap; gap: 6px; align-items: center; }
  .sem-convite { font-size: .78rem; }
  .form-link { display: flex; flex-wrap: wrap; align-items: center; gap: 8px; margin: 8px 0; }
  .form-link label { width: 100%; font-size: .85rem; font-weight: 600; }
  .form-link input { flex: 1; min-width: 200px; }
  .chips { display: flex; flex-wrap: wrap; gap: 6px; }
  .chip { font-size: .75rem; padding: 3px 8px; border: 1px solid var(--linha); color: var(--texto-fraco); }
  .chip.ligado { border-color: var(--verde); color: var(--texto); }
  .chip.sem-canal { border-color: var(--alerta); color: var(--alerta); }
  .uso-servidor, .comandos-servidor { margin: 0; font-size: .88rem; }
  .comandos-servidor code { background: none; border: 0; padding: 0; }
  .acoes-servidor summary { cursor: pointer; color: var(--latao); font-size: .88rem; }
  .acoes-servidor form { margin: 10px 0 0; display: flex; flex-wrap: wrap; gap: 8px; align-items: center; }
  .botao.perigo { color: var(--alerta); border-color: var(--alerta); }
  .dica { position: fixed; z-index: 50; pointer-events: none; max-width: 280px; padding: 6px 10px; font-size: .82rem; background: var(--fundo); color: var(--texto); border: 1px solid var(--linha); box-shadow: 0 6px 18px rgba(0,0,0,.35); }
  .toast-salvo { position: fixed; left: 50%; bottom: 24px; translate: -50% 0; z-index: 60; padding: 10px 18px; background: var(--superficie); border: 1px solid var(--verde); color: var(--texto); font-weight: 600; box-shadow: 0 6px 18px rgba(0,0,0,.4); clip-path: var(--degrau-p); }
  .toast-salvo.erro { border-color: var(--alerta); color: var(--alerta); }
  .numeros-faixa { padding-top: 10px; }
  .numeros { display: grid; gap: 18px; grid-template-columns: repeat(auto-fit, minmax(220px, 1fr)); }
  .numero-ward { display: flex; flex-direction: column; align-items: center; text-align: center; gap: 6px; padding: 28px 18px 26px; background: var(--superficie); border: 1px solid var(--linha); clip-path: var(--degrau); }
  .numero-icone { display: grid; place-items: center; width: 48px; height: 48px; margin-bottom: 6px; color: var(--latao); border: 1px solid var(--latao-escuro); clip-path: var(--degrau-p); }
  .numero-ward strong { font-family: "Big Shoulders Display", sans-serif; font-weight: 800; font-size: 2.6rem; line-height: 1; color: var(--texto); }
  .numero-titulo { font-family: "Big Shoulders Display", sans-serif; font-weight: 700; font-size: .85rem; letter-spacing: .3em; text-transform: uppercase; color: var(--latao); }
  .numero-texto { font-size: .85rem; color: var(--texto-fraco); }
  .comunidades { margin-top: 46px; }
  .comunidades-titulo { display: flex; align-items: center; gap: 18px; margin: 0 0 22px; font-family: "Big Shoulders Display", sans-serif; font-weight: 700; font-size: .85rem; letter-spacing: .32em; text-transform: uppercase; color: var(--texto); white-space: nowrap; }
  .comunidades-titulo::before, .comunidades-titulo::after { content: ""; flex: 1; height: 1px; background: var(--linha); }
  .faixa-rolante { overflow: hidden; -webkit-mask-image: linear-gradient(90deg, transparent, #000 22%, #000 78%, transparent); mask-image: linear-gradient(90deg, transparent, #000 22%, #000 78%, transparent); }
  .trilho-copia .comunidade, .trilho > .comunidade { flex: none; }
  .trilho { display: flex; gap: 56px; width: max-content; padding: 6px 0; animation: rolar-comunidades 70s linear infinite; }
  .trilho-copia { display: contents; }
  .comunidades-fixas { display: flex; flex-wrap: wrap; justify-content: center; gap: 48px; padding: 6px 0; }
  /* Entrada mais calma que a das outras seções: cada logo aparece devagar,
     uma depois da outra. */
  .com-revelar .comunidades-fixas.escalonar > * { transition-duration: 1.2s, 1.2s; }
  .com-revelar .comunidades-fixas.escalonar.visivel > :nth-child(1) { transition-delay: .2s; }
  .com-revelar .comunidades-fixas.escalonar.visivel > :nth-child(2) { transition-delay: .5s; }
  .com-revelar .comunidades-fixas.escalonar.visivel > :nth-child(3) { transition-delay: .8s; }
  .com-revelar .comunidades-fixas.escalonar.visivel > :nth-child(4) { transition-delay: 1.1s; }
  .com-revelar .comunidades-fixas.escalonar.visivel > :nth-child(5) { transition-delay: 1.4s; }
  .com-revelar .comunidades-fixas.escalonar.visivel > :nth-child(6) { transition-delay: 1.7s; }
  .com-revelar .comunidades-fixas.escalonar.visivel > :nth-child(7) { transition-delay: 2s; }
  /* Pausa só com mouse: no celular o "hover" fica preso depois do toque e a
     faixa congelava. */
  @media (hover: hover) { .faixa-rolante:hover .trilho { animation-play-state: paused; } }
  .comunidade-nome { min-height: 1.4em; margin: 10px 0 0; text-align: center; font-size: .85rem; color: var(--latao); opacity: 0; transition: opacity .2s; }
  .comunidade-nome.visivel { opacity: 1; }
  @media (hover: hover) { .comunidade-nome { display: none; } }
  .comunidade { display: inline-flex; flex: none; transition: transform .2s; }
  .comunidade:hover { transform: scale(1.08); }
  .comunidade img, .comunidade-sigla { width: 72px; height: 72px; border-radius: 22px; }
  .comunidade-sigla { display: grid; place-items: center; background: var(--superficie-2); color: var(--latao); font-family: "Big Shoulders Display", sans-serif; font-weight: 800; font-size: 1.5rem; }
  @keyframes rolar-comunidades { from { transform: translateX(0); } to { transform: translateX(-50%); } }
  @media (prefers-reduced-motion: reduce) { .trilho { animation: none; flex-wrap: wrap; justify-content: center; width: auto; } .faixa-rolante { -webkit-mask-image: none; mask-image: none; } }
  .opcional { font-style: normal; font-size: .72rem; letter-spacing: .08em; text-transform: uppercase; color: var(--texto-fraco); border: 1px solid var(--linha); padding: 1px 6px; margin-left: 6px; }
  .dica-cargo { margin: 14px 0 4px; }
  .link-vivo { display: inline-block; margin-top: 10px; font-size: .9rem; color: var(--latao); }
  .link-vivo:hover { color: var(--latao-claro); }
  .promos { display: grid; gap: 16px; grid-template-columns: repeat(auto-fill, minmax(190px, 1fr)); margin: 22px 0; }
  .promo { background: var(--superficie); border: 1px solid var(--linha); clip-path: var(--degrau); display: flex; flex-direction: column; }
  .promo-arte { position: relative; display: block; aspect-ratio: 308 / 420; overflow: hidden; background: var(--superficie-2); }
  .promo-arte img { width: 100%; height: 100%; object-fit: cover; object-position: top; transition: transform .35s; display: block; }
  .promo:hover .promo-arte img { transform: scale(1.05); }
  .promo-desconto {
    position: absolute; top: 10px; left: 10px; padding: 4px 10px;
    font-family: "Big Shoulders Display", sans-serif; font-weight: 800; font-size: 1.1rem;
    background: var(--verde); color: #0b0d0e; clip-path: var(--degrau-p);
  }
  .promo-corpo { padding: 12px 14px 16px; display: flex; flex-direction: column; gap: 8px; flex: 1; }
  .promo-corpo h3 { margin: 0; font-size: 1.05rem; line-height: 1.2; }
  .promo-preco { margin: 0; margin-top: auto; }
  .promo-preco s { color: var(--texto-fraco); font-size: .9rem; }
  .promo-preco strong { color: var(--latao-claro); font-family: "Big Shoulders Display", sans-serif; font-size: 1.3rem; margin-left: 6px; }
  .promo-corpo .botao { align-self: stretch; text-align: center; white-space: nowrap; padding-left: 8px; padding-right: 8px; }
  .links-ref { list-style: none; padding: 0; margin: 10px 0 0; display: grid; gap: 6px; }
  .links-ref code { font-size: .85rem; user-select: all; }
  .sobe { color: var(--verde); font-weight: 600; }
  .desce { color: var(--alerta); font-weight: 600; }
  main.conteudo .duas-colunas .cartao { margin: 16px 0; }
  .noticias { display: flex; flex-direction: column; gap: 7px; margin: 12px 0 16px; }
  .noticia {
    display: flex; align-items: flex-start; gap: 11px; margin: 0; cursor: pointer;
    padding: 11px 14px; border: 1px solid var(--linha);
    background: var(--fundo); font-weight: 400;
  }
  .noticia:hover { border-color: var(--latao); }
  .noticia > span { display: flex; flex-direction: column; gap: 2px; }
  .noticia strong { font-size: .92rem; font-weight: 600; }
  .noticia input[type="radio"] { flex: none; margin-top: 4px; accent-color: var(--verde); width: 15px; height: 15px; }
  .banner {
    display: inline-block; padding: 12px 20px;
    font-family: "Big Shoulders Display", sans-serif; font-weight: 700;
    text-transform: uppercase; letter-spacing: .1em; font-size: .95rem;
    background: var(--verde); color: var(--btn-texto); clip-path: var(--degrau-p);
  }
  .banner.atencao { background: var(--alerta); color: var(--alerta-texto); }

  .rodape {
    text-align: center; color: var(--texto-fraco); font-size: .82rem;
    padding: 36px clamp(18px, 5vw, 40px) 44px;
    border-top: 2px solid var(--latao-escuro);
  }
  .rodape .legal { max-width: 620px; margin: 16px auto 0; font-size: .74rem; opacity: .75; line-height: 1.55; }
  ul { padding-left: 20px; }
  li { margin-bottom: 7px; }

  /* Revelação no scroll.
     O estado escondido só existe quando a classe "com-revelar" entra no
     <html>, e quem põe ela é o próprio JS. Sem isso, quem estiver com o
     JavaScript desligado ficaria com a página em branco — o conteúdo estaria
     lá, invisível para sempre. */
  .com-revelar .revelar {
    opacity: 0; transform: translateY(28px);
    transition: opacity .75s ease, transform .75s cubic-bezier(.2, .7, .3, 1);
  }
  .com-revelar .revelar.visivel { opacity: 1; transform: none; }

  /* Escalonado: os filhos entram em cascata, um atrás do outro. Usado nos
     três cartões de função e nos comandos. */
  .com-revelar .escalonar > * {
    opacity: 0; transform: translateY(24px);
    transition: opacity .65s ease, transform .65s cubic-bezier(.2, .7, .3, 1);
  }
  .com-revelar .escalonar.visivel > * { opacity: 1; transform: none; }
  .com-revelar .escalonar.visivel > :nth-child(2) { transition-delay: .11s; }
  .com-revelar .escalonar.visivel > :nth-child(3) { transition-delay: .22s; }
  .com-revelar .escalonar.visivel > :nth-child(4) { transition-delay: .33s; }
  .com-revelar .escalonar.visivel > :nth-child(5) { transition-delay: .44s; }
  .com-revelar .escalonar.visivel > :nth-child(6) { transition-delay: .55s; }

  /* ---------- carregamento entre páginas ---------- */
  /* Começa visível em toda página e some sozinho por CSS — assim funciona
     até sem JavaScript. Ao clicar num link interno, o JS liga de novo
     (classe "ativo") enquanto a próxima página carrega. */
  .carregando {
    position: fixed; inset: 0; z-index: 100;
    display: flex; flex-direction: column; align-items: center; justify-content: center; gap: 22px;
    background:
      radial-gradient(60% 50% at 50% 45%, color-mix(in srgb, var(--latao) 12%, transparent) 0%, transparent 70%),
      var(--fundo);
    pointer-events: none;
    animation: sumir-carregando .35s ease .45s both;
  }
  .carregando.ativo { animation: aparecer-carregando .18s ease both; pointer-events: auto; }
  /* Trava do JS: o navegador pode congelar a animação de sumir (aba em
     segundo plano, por exemplo), e aí a tela de carregamento ficaria por
     cima da página pronta. */
  .carregando.pronto:not(.ativo) { display: none; }
  @keyframes sumir-carregando { to { opacity: 0; visibility: hidden; } }
  @keyframes aparecer-carregando { from { opacity: 0; } to { opacity: 1; visibility: visible; } }
  .carregando-logo { position: relative; width: 96px; height: 96px; }
  .carregando-logo img { position: relative; z-index: 1; width: 100%; height: 100%; border-radius: 50%; animation: pulsar-logo 1.1s ease-in-out infinite; }
  /* Dois arcos girando em sentidos opostos em volta da logo. */
  .carregando-logo::before, .carregando-logo::after {
    content: ""; position: absolute; border-radius: 50%; border: 2px solid transparent;
  }
  .carregando-logo::before { inset: -14px; border-top-color: var(--latao); border-right-color: var(--latao); animation: girar .9s linear infinite; }
  .carregando-logo::after { inset: -24px; border-bottom-color: var(--verde); border-left-color: var(--verde); animation: girar 1.4s linear infinite reverse; opacity: .7; }
  .carregando-texto {
    font-family: "Big Shoulders Display", sans-serif; font-weight: 800; font-size: 1rem;
    letter-spacing: .5em; text-transform: uppercase; color: var(--latao); padding-left: .5em;
  }
  .carregando-texto span { display: inline-block; animation: piscar-letra 1.2s ease-in-out infinite; }
  @keyframes pulsar-logo {
    0%, 100% { transform: scale(.93); filter: drop-shadow(0 0 0 transparent); }
    50% { transform: scale(1.05); filter: drop-shadow(0 0 16px color-mix(in srgb, var(--latao) 70%, transparent)); }
  }
  @keyframes piscar-letra { 0%, 100% { opacity: .35; } 50% { opacity: 1; } }

  /* ---------- botões vivos ---------- */
  .botao, .topo-link, .tema, .selos li, .abas .tag { position: relative; overflow: hidden; }
  .botao { transition: filter .15s ease, transform .18s cubic-bezier(.3, 1.6, .5, 1); }
  .botao:hover { transform: translateY(-2px); }
  .botao:active { transform: translateY(1px) scale(.96); transition-duration: .06s; }
  /* Faixa de brilho que atravessa o botão ao passar o mouse. */
  .botao::after {
    content: ""; position: absolute; inset: 0; pointer-events: none;
    background: linear-gradient(105deg, transparent 30%, rgba(255, 255, 255, .38) 50%, transparent 70%);
    transform: translateX(-130%); transition: transform .65s ease;
  }
  .botao:hover::after { transform: translateX(130%); }
  /* O botão principal "respira", chamando atenção sem piscar. */
  .botao.destaque { animation: respirar 2.8s ease-in-out infinite; }
  .botao.destaque:hover { animation: none; }
  @keyframes respirar { 0%, 100% { filter: brightness(1); } 50% { filter: brightness(1.18) saturate(1.15); } }
  /* Onda que sai do ponto clicado (criada pelo JS). */
  .onda {
    position: absolute; border-radius: 50%; pointer-events: none;
    background: radial-gradient(circle, rgba(255, 255, 255, .55) 0%, rgba(255, 255, 255, .15) 60%, transparent 70%);
    transform: translate(-50%, -50%) scale(0); animation: onda .6s ease-out forwards;
  }
  @keyframes onda { to { transform: translate(-50%, -50%) scale(1); opacity: 0; } }
  /* Faíscas em losango que espirram do clique. */
  .faisca {
    position: fixed; z-index: 99; width: 7px; height: 7px; pointer-events: none;
    background: var(--cor, var(--latao)); rotate: 45deg;
    box-shadow: 0 0 8px var(--cor, var(--latao));
    animation: faisca .65s cubic-bezier(.2, .8, .3, 1) forwards;
  }
  @keyframes faisca { to { transform: translate(var(--dx), var(--dy)) scale(.2); opacity: 0; } }

  /* ---------- topo vivo ---------- */
  .particulas { position: absolute; inset: 0; width: 100%; height: 100%; pointer-events: none; }
  /* A logo do Discord do título balança, sobe e desce e brilha. */
  .logo-discord { transform-origin: 50% 65%; animation: dancar-logo 3.4s ease-in-out infinite; }
  .heroi h1:hover .logo-discord { animation: pular-logo .7s cubic-bezier(.3, 1.6, .5, 1); }
  @keyframes dancar-logo {
    0%, 100% { transform: translateY(0) rotate(-6deg); filter: drop-shadow(0 0 0 transparent); }
    25% { transform: translateY(-.09em) rotate(5deg); }
    50% { transform: translateY(-.03em) rotate(-3deg) scale(1.06); filter: drop-shadow(0 0 .18em color-mix(in srgb, var(--latao) 75%, transparent)); }
    75% { transform: translateY(-.1em) rotate(6deg); }
  }
  @keyframes pular-logo {
    0% { transform: translateY(0) scale(1); }
    40% { transform: translateY(-.3em) scale(1.15) rotate(-12deg); }
    100% { transform: translateY(0) scale(1); }
  }
  /* Entrada do topo em cascata. */
  .heroi-dentro > * { animation: subir-entrada .8s cubic-bezier(.2, .7, .3, 1) both; }
  .heroi-dentro > :nth-child(1) { animation-delay: .5s; }
  .heroi-dentro > :nth-child(2) { animation-delay: .62s; }
  .heroi-dentro > :nth-child(3) { animation-delay: .74s; }
  .heroi-dentro > :nth-child(4) { animation-delay: .86s; }
  .heroi-dentro > :nth-child(5) { animation-delay: .98s; }
  @keyframes subir-entrada { from { opacity: 0; transform: translateY(26px); filter: blur(4px); } }
  /* Mesma trava da tela de carregamento: depois do tempo da entrada, o JS
     desliga a animação, e o texto nunca fica preso invisível. */
  .entrada-pronta .heroi-dentro > * { animation: none; }
  /* O pontinho "online" dos selos pisca de leve, um de cada vez. */
  .selos .ponto { animation: online 2.4s ease-in-out infinite; }
  .selos li:nth-child(2) .ponto { animation-delay: .8s; }
  .selos li:nth-child(3) .ponto { animation-delay: 1.6s; }
  @keyframes online { 0%, 100% { opacity: 1; transform: scale(1); } 50% { opacity: .45; transform: scale(.7); } }
  .selos li { transition: transform .2s ease, border-color .2s ease; }
  .selos li:hover { transform: translateY(-2px); border-color: var(--latao); }

  @view-transition { navigation: auto; }
  .topo { view-transition-name: topo; }
  @keyframes entrar-conteudo { from { opacity: 0; transform: translateY(10px); } }
  @keyframes sair-conteudo { to { opacity: 0; transform: translateY(-6px); } }
  ::view-transition-old(root) { animation: sair-conteudo .2s ease both; }
  ::view-transition-new(root) { animation: entrar-conteudo .28s ease both; }
  @supports not (view-transition-name: none) {
    main { animation: entrar-conteudo .28s ease both; }
  }
  /* Quem pediu menos animação no sistema recebe a página parada e completa:
     nada de brasa subindo, anel girando ou conteúdo escondido esperando
     scroll. O conteúdo aparece de uma vez, que é o ponto. */
  @media (prefers-reduced-motion: reduce) {
    .botao, .cartao, .funcao, select, input { transition: none; }
    main, ::view-transition-old(root), ::view-transition-new(root) { animation: none; }
    body::before, .brasas span, .heroi-aneis i, .rolar { animation: none; }
    .carregando, .particulas, .faisca, .onda { display: none; }
    .logo-discord, .heroi-dentro > *, .selos .ponto, .botao.destaque { animation: none; }
    .botao::after { display: none; }
    .brasas { display: none; }
    .com-revelar .revelar,
    .com-revelar .escalonar > * { opacity: 1; transform: none; transition: none; }
  }

  /* Celular: mesma proporção do PC. Sem isto, texto e títulos ficavam do
     tamanho da versão de computador numa tela de ~375px e tudo parecia
     gigante. Quase todo tamanho do site é em rem, então baixar a base do
     html escala o resto junto; o que é em px ou clamp vai à mão. */
  @media (max-width: 620px) {
    html { font-size: 14px; }
    body { font-size: 14px; line-height: 1.55; }
    br.so-largo { display: none; }
    h1 { font-size: 1.9rem; }
    h2 { font-size: 1.35rem; }
    .heroi h1 { font-size: 2.2rem; text-wrap: balance; margin-bottom: 14px; }
    .heroi { padding-top: 78px; padding-bottom: 64px; }
    .heroi::after { display: none; }
    .sobrancelha { font-size: .78rem; letter-spacing: .18em; padding: 4px 12px; margin-bottom: 12px; }
    .selos { gap: 7px; margin-bottom: 22px; }
    .selos li { font-size: .78rem; padding: 7px 12px; letter-spacing: .08em; }
    .botao { padding: 11px 22px; font-size: .9rem; letter-spacing: .12em; }
    .botao.discreto { padding: 9px 16px; font-size: .8rem; }
    .faixa { padding: 40px 16px; }
    .titulo-secao { margin-bottom: 24px; }
    .cartao { padding: 18px; }
    .funcoes { gap: 14px; }
    .funcao-corpo { padding: 16px 16px 10px; }
    .funcao h3 { font-size: 1.15rem; }
    .funcao p { font-size: .86rem; }
    .funcao-ao-vivo { margin: 10px 16px 14px; padding-top: 10px; }
    .valor-vivo { font-size: 1.15rem; }
    .previa-msg { padding: 13px; }
    .comando { padding: 12px 16px; }
    .marca { font-size: 1rem; letter-spacing: .16em; }
    .marca img { width: 28px; height: 28px; }
    .topo-link { font-size: .8rem; letter-spacing: .12em; padding: 6px 6px; }
    .tile strong { font-size: 1.6rem; }
    .build-topo img { width: 56px; height: 56px; }
    .build-abas { align-items: flex-start; width: 100%; flex-direction: row; flex-wrap: wrap; }
    .build-grade { grid-template-columns: 1fr; grid-template-areas: "esq" "dir" "hab"; grid-template-rows: auto; }
    .ordem-compra { gap: 10px 4px; justify-content: center; }
    .ordem-compra .seta { display: none; }
    .ordem-compra .item { width: 54px; font-size: .66rem; }
    .ordem-compra .item img { width: 38px; height: 38px; }
    .depois { gap: 12px 16px; }
    .tabela-niveis td { width: 22px; height: 24px; }
    .tabela-niveis { font-size: .7rem; border-spacing: 2px; }
    .item { width: 66px; }
    .item img { width: 42px; height: 42px; }
    .teclas { font-size: 1.15rem; }
    .teclas span.tecla { width: 32px; height: 32px; }
    .carregando-logo { width: 76px; height: 76px; }

    /* ---------- layout de celular: tudo mais enxuto ---------- */
    .topo { height: 52px; gap: 8px; padding: 0 12px; }
    .marca { gap: 8px; font-size: .95rem; letter-spacing: .14em; }
    .marca img { width: 26px; height: 26px; }
    .topo-dir { gap: 2px; }
    .topo-link { font-size: .74rem; letter-spacing: .08em; padding: 6px 5px; }
    .tema { width: 30px; height: 30px; margin-left: 4px; }
    main.conteudo { padding: 72px 16px 44px; }

    /* A capa continua ocupando a tela inteira também no celular. */
    .heroi { padding: 76px 16px 56px; }
    .heroi h1 { font-size: 1.9rem; }
    .botao { padding: 10px 18px; font-size: .82rem; letter-spacing: .1em; margin: 4px 4px 4px 0; }

    .faixa { padding: 32px 14px; }
    .titulo-secao { margin-bottom: 18px; }
    .cartao { padding: 14px; }

    .funcoes { gap: 10px; }
    .funcao-corpo { padding: 12px 14px 8px; }
    .funcao h3 { font-size: 1.02rem; margin-bottom: 4px; }
    .funcao p { font-size: .82rem; line-height: 1.45; }
    .funcao-ao-vivo { margin: 8px 14px 10px; padding-top: 8px; }
    .valor-vivo { font-size: 1rem; }

    .numeros { grid-template-columns: repeat(3, minmax(0, 1fr)); gap: 8px; }
    .numero-ward { padding: 14px 6px 12px; gap: 4px; }
    .numero-icone, .numero-texto { display: none; }
    .numero-ward strong { font-size: 1.45rem; }
    .numero-titulo { font-size: .6rem; letter-spacing: .1em; line-height: 1.3; }
    .comunidades { margin-top: 28px; }
    .comunidades-titulo { font-size: .7rem; letter-spacing: .2em; gap: 10px; margin-bottom: 14px; }
    .comunidade img, .comunidade-sigla { width: 52px; height: 52px; border-radius: 16px; }
    .trilho { gap: 28px; }
    .comunidades-fixas { gap: 24px; }

    .grade-campeoes { grid-template-columns: repeat(auto-fill, minmax(64px, 1fr)); gap: 8px; }
    .destaques-rota { grid-template-columns: repeat(3, minmax(0, 1fr)); gap: 8px; }
    .destaque-rota { padding: 10px 4px; }
    .destaque-rota img { width: 40px; height: 40px; }
    .destaque-rota b { font-size: .82rem; }
    .grade-campeoes img { width: 46px; height: 46px; }
    .grade-campeoes a { font-size: .74rem; }

    .rodape { padding: 24px 16px 30px; font-size: .74rem; }
  }
`;


// Texto que o Google mostra embaixo do link e que aparece na prévia quando o
// link é colado no Discord ou no WhatsApp.
// Acabamento por cima do ESTILO (dezembro de 2026): mesma identidade, com
// moldura única em degrau, artes grandes e textos maiores. Vem depois do
// ESTILO de propósito: é ele que vale quando os dois mexem na mesma coisa.
const ACABAMENTO = `
[hidden]{display:none!important}
body{font-size:16.5px}
.aviso,.fraco{font-size:.95rem}
:root{--texto-fraco:#aaa193}
:root[data-tema="claro"]{--texto-fraco:#575246}
.moldura,.funcao,.cartao,.numeros,.previa,.promo,.destaque-rota,.build-topo,.perfil,.sobre-numeros{position:relative;isolation:isolate;border:0;border-radius:0;clip-path:var(--degrau);background:linear-gradient(160deg,var(--latao) 0,var(--latao-escuro) 26%,var(--latao-escuro) 74%,var(--latao) 100%)}
.funcao::before,.cartao::before,.numeros::before,.previa::before,.promo::before,.destaque-rota::before,.build-topo::before,.perfil::before,.sobre-numeros::before{content:"";position:absolute;inset:1.5px;z-index:-1;clip-path:var(--degrau);background:linear-gradient(180deg,var(--superficie-2),var(--superficie))}
.topo{height:66px}.progresso{top:66px}
.topo-link{font-size:1.05rem;letter-spacing:.12em;color:var(--texto);opacity:.82}.topo-link:hover{opacity:1}
.marca{font-size:1.45rem}.marca img{width:38px;height:38px}
h2{font-size:clamp(1.7rem,3.4vw,2.5rem)}
.cartao h2{font-size:1.65rem}
/* capa */
.heroi-arte{background-image:url("/arte/capa-esq.webp");position:absolute;inset:0 auto 0 0;width:min(46%,680px);background-size:cover;background-position:50% 20%;opacity:.62;-webkit-mask-image:linear-gradient(90deg,#000 20%,transparent 96%),linear-gradient(0deg,transparent,#000 34%);mask-image:linear-gradient(90deg,#000 20%,transparent 96%),linear-gradient(0deg,transparent,#000 34%);-webkit-mask-composite:source-in;mask-composite:intersect}
.heroi-arte.dir{background-image:url("/arte/capa-dir.webp");inset:0 0 0 auto;-webkit-mask-image:linear-gradient(270deg,#000 20%,transparent 96%),linear-gradient(0deg,transparent,#000 34%);mask-image:linear-gradient(270deg,#000 20%,transparent 96%),linear-gradient(0deg,transparent,#000 34%)}
:root[data-tema="claro"] .heroi-arte{opacity:.42}
.heroi::after{display:none}
.particulas{opacity:.55}
.heroi-dentro{max-width:860px}
.heroi h1{font-size:clamp(2.6rem,7.6vw,5.6rem);line-height:.94;text-shadow:none}
.sobrancelha{font-size:1.05rem;letter-spacing:.22em}
.selos li{font-size:1.02rem;letter-spacing:.09em;background:color-mix(in srgb,var(--fundo) 82%,transparent)}
.heroi .botao{padding:18px 38px;font-size:1.2rem;letter-spacing:.12em}
/* funções */
.limite{max-width:1200px}
.funcoes{gap:18px;grid-template-columns:repeat(3,minmax(0,1fr))}
.funcao{display:flex;flex-direction:column;padding:1.5px;color:inherit;text-decoration:none}
.funcao-arte{position:relative;aspect-ratio:16/9;overflow:hidden;clip-path:polygon(0 15px,8px 15px,8px 8px,15px 8px,15px 0,calc(100% - 15px) 0,calc(100% - 15px) 8px,calc(100% - 8px) 8px,calc(100% - 8px) 15px,100% 15px,100% 100%,0 100%);background:var(--fundo)}
.funcao-arte>a{display:block;height:100%}
.funcao-arte img{width:100%;height:100%;object-fit:cover;object-position:50% 20%;display:block;transition:transform .5s}
.funcao:hover .funcao-arte img:not(.itens-b img){transform:scale(1.04)}
.funcao-arte::after{content:"";position:absolute;inset:0;background:linear-gradient(0deg,#0b0d0ef0 0,#0b0d0e99 30%,transparent 62%);pointer-events:none}
.funcao-arte.tiras{display:grid;grid-template-columns:repeat(4,1fr);gap:2px}
.funcao-arte .rotulo-vivo{position:absolute;left:18px;right:18px;bottom:12px;z-index:1;margin:0;justify-content:flex-start;letter-spacing:.04em;text-transform:none;font-size:1.14rem;line-height:1.15;color:#f2dfab}
.funcao-arte .rotulo-vivo::before{flex:none;background:#2fbba0;box-shadow:0 0 7px #2fbba0}
.funcao-arte .itens-b{position:absolute;right:16px;bottom:12px;z-index:2;display:flex;gap:4px}.funcao-arte .itens-b img{width:36px;height:36px;border:1px solid #c8a24a}
.funcao-corpo{padding:20px 22px 24px;text-align:left}
.funcao h3{font-size:1.6rem;color:var(--latao-claro);margin-bottom:8px}
.funcao p{font-size:.98rem;line-height:1.55}
.link-vivo{margin-top:12px;font-size:.98rem}
/* prévia + comandos */
.dupla{display:grid;grid-template-columns:minmax(0,1fr) minmax(0,1.15fr);gap:clamp(28px,5vw,70px);align-items:center}
.dupla .titulo-secao{text-align:left;margin-bottom:22px}.dupla .ornamento{justify-content:flex-start}.dupla .ornamento::before{display:none}
.comandos{grid-template-columns:1fr;gap:0}
.comando{background:none;border:0;border-bottom:1px solid var(--linha);padding:15px 0;display:grid;grid-template-columns:138px 1fr}
.comando code{font-size:1.1rem}.comando span{font-size:1rem}
.previa{max-width:none;margin:0;width:100%;padding:1.5px}.previa::before{background:#313338}
.previa-barra{padding:15px 22px;font-size:1rem}.previa-msg{padding:20px 22px 28px}
.previa-embed{max-width:none;padding:18px}.previa-embed strong{font-size:1.15rem}
.previa-campeoes img{width:54px;height:54px}.previa-hora,.previa-rodape,.previa-rotulo,.previa-comando{font-size:.88rem}.previa-nome{font-size:1.02rem}
/* números */
.numeros{grid-template-columns:repeat(3,1fr);gap:0;padding:6px 0}
.numero-ward{background:none;border:0;clip-path:none;padding:30px 18px}
.numero-ward+.numero-ward{border-left:1px solid var(--latao-escuro)}
.numero-ward strong{font-size:clamp(2.8rem,6vw,4.6rem);background:var(--grad-titulo);-webkit-background-clip:text;background-clip:text;color:transparent}
.numero-titulo{font-size:1.05rem;letter-spacing:.14em}.numero-texto{font-size:.95rem}
.numero-icone{display:none}
.comunidades-titulo{font-size:1.05rem;letter-spacing:.16em}
.comunidade img{width:84px;height:84px;border-radius:0;clip-path:var(--degrau-p)}
/* páginas internas */
main.conteudo{max-width:1120px;padding-top:112px}main.conteudo.medio{max-width:1160px}
main.conteudo h1{font-size:clamp(2.4rem,6vw,4.2rem)}
.selo-patch{text-transform:none;border-radius:0;clip-path:var(--degrau-p);font-size:1.05rem;padding:6px 16px}
.sub-builds{font-size:1.25rem}
.destaques-rota{gap:14px;margin-bottom:30px}
.destaque-rota{padding:1.5px;display:block;aspect-ratio:3/4;text-align:left}
.destaque-rota img{width:100%;height:100%;border:0;object-fit:cover;clip-path:var(--degrau);transition:filter .2s}
.destaque-rota:hover{background:var(--latao-claro)}.destaque-rota:hover img{filter:brightness(1.12)}
.destaque-rota span{position:absolute;left:1.5px;right:1.5px;bottom:1.5px;padding:70px 20px 18px;clip-path:var(--degrau);background:linear-gradient(0deg,#0b0d0e 14%,transparent);color:#e9e2d4}
.destaque-rota small{font-size:.9rem;color:#c8a24a}.destaque-rota b{font:800 1.75rem/1.05 "Big Shoulders Display",sans-serif;text-transform:uppercase}.destaque-rota em{font-size:.95rem;color:#4fd3b9}
.busca{padding:16px 20px;font-size:1.08rem;border-color:var(--latao-escuro);background:var(--superficie);clip-path:none}
.filtro-classes{gap:8px;margin-bottom:26px}.filtro-classes button{border-radius:0;clip-path:var(--degrau-p);font-size:.98rem;padding:10px 18px;background:var(--superficie-2);border:0}
.filtro-classes button.ativo{background:var(--latao)}
.grade-campeoes{grid-template-columns:repeat(auto-fill,minmax(92px,1fr));gap:18px 10px}
.grade-campeoes a{font-size:.92rem;color:var(--texto);gap:7px}
.grade-campeoes img{width:70px;height:70px;outline:1px solid var(--latao-escuro);outline-offset:3px;border:0;transition:outline-color .15s}
.grade-campeoes a:hover img{outline-color:var(--verde)}
/* campeão */
.build-topo{--arte:linear-gradient(#0b0d0e,#0b0d0e);min-height:300px;align-items:flex-end;padding:30px 34px;margin-bottom:20px}
.build-topo::after{content:"";position:absolute;inset:1.5px;z-index:-1;clip-path:var(--degrau);background:linear-gradient(90deg,#0b0d0ef5 0,#0b0d0e99 45%,#0b0d0e33 80%),linear-gradient(0deg,#0b0d0ecc,transparent 60%),var(--arte) 50% 4%/cover}
.build-topo h1{font-size:clamp(3rem,8vw,5.6rem)!important;background:linear-gradient(176deg,#f6e8bf,#c8a24a 60%,#8a6a26);-webkit-background-clip:text;background-clip:text;color:transparent}
.build-topo .fraco{color:#e9e2d4;font-size:1.12rem}.build-topo .verde{color:#4fd3b9}
.build-topo img{width:92px;height:92px}
.abas .tag{font-size:1rem;padding:8px 18px;background:#0b0d0ecc;color:#e9e2d4;border-color:#6d5323}.abas .tag.ok{background:#2fbba0;color:#0b0d0e;border-color:#2fbba0}
.build-grade{display:grid;grid-template-columns:minmax(0,1.5fr) minmax(0,1fr);grid-template-areas:"esq esq" "hab dir";grid-template-rows:auto}
.build-esq{display:grid;grid-template-columns:minmax(0,1fr) auto;column-gap:16px}
.build-esq .cartao{padding:28px 26px}
.ordem-compra{flex-wrap:nowrap;justify-content:space-between}
.item{font-size:.9rem;width:84px;color:var(--texto)}.item img{width:62px;height:62px}
.passo small,.depois-slot small{font-size:.86rem}
.rotulo-arvore,.fragmentos,.estat{font-size:.95rem}
.runas-linha .item{width:80px}.runas-linha .item img{width:50px;height:50px}.runas-linha .item.runa.chave img{width:68px;height:68px}
.tabela-niveis{width:100%;font-size:.98rem}.tabela-niveis td{height:38px}
/* promoções */
.promos{grid-template-columns:repeat(4,minmax(0,1fr));gap:18px}
.promo{padding:1.5px}.promo-arte{aspect-ratio:308/400;clip-path:polygon(0 15px,8px 15px,8px 8px,15px 8px,15px 0,calc(100% - 15px) 0,calc(100% - 15px) 8px,calc(100% - 8px) 8px,calc(100% - 8px) 15px,100% 15px,100% 100%,0 100%)}
.promo-desconto{top:20px;left:20px;font-size:1.4rem}
.promo-corpo{padding:16px 20px 22px}.promo-corpo h3{font-size:1.35rem}
.promo-preco strong{font-size:1.8rem}.promo-preco s{font-size:1rem}
/* painel */
.abas-avisos{gap:8px;margin:22px 0}.periodos a{border-radius:0;clip-path:var(--degrau-p);background:var(--superficie-2);border:0;font-size:1.05rem;padding:12px 22px}.periodos a.ativo{background:var(--latao)}
#form-config>.cartao{display:grid;grid-template-columns:1fr 1fr;gap:14px 24px;padding:28px 30px;margin:0 0 18px}
#form-config>.cartao>*{grid-column:1/-1;margin:0}
#form-config>.cartao>.campo{grid-column:auto;display:grid;gap:7px;align-content:start}
#form-config>.cartao>.interruptor{display:flex;align-items:center;gap:16px;font-size:1.08rem;padding:0}
#form-config>.cartao h2{color:var(--latao-claro)}
#form-config>.cartao>.botao{justify-self:start}
.interruptor>input[type=checkbox]{width:58px;height:30px;rotate:0deg;margin:0;position:relative;clip-path:var(--degrau-p);background:var(--linha);border:0}
.interruptor>input[type=checkbox]::before{content:"";position:absolute;width:13px;height:13px;left:11px;top:8.5px;rotate:45deg;background:var(--texto);transition:left .16s}
.interruptor>input[type=checkbox]:checked::before{left:34px;background:var(--btn-texto)}
.campo>span{font-size:1.02rem}.campo select{min-height:48px;font-size:1rem;width:100%;min-width:0;border-color:var(--latao-escuro)}
.opcional{font-size:.85rem;text-transform:none;letter-spacing:0}
.fp-opcao{border-radius:0;padding:14px}.fp-opcao em,.fp-ver summary{font-size:.95rem}.formato-patch h3{font-size:1.15rem}
.fp-previa{max-width:560px}
.rodape{font-size:.98rem}.rodape .legal{font-size:.86rem;max-width:760px}
@media(max-width:900px){.funcoes,.promos{grid-template-columns:repeat(2,minmax(0,1fr))}.dupla{grid-template-columns:1fr}.build-grade,.build-esq{grid-template-columns:minmax(0,1fr)}.build-grade{grid-template-areas:"esq" "dir" "hab"}.ordem-compra{flex-wrap:wrap;justify-content:flex-start}}
@media(max-width:620px){
 html{font-size:15px}body{font-size:15.5px}
 .topo{height:56px;padding:0 10px}.progresso{top:56px}.marca{font-size:1.1rem}.marca img{width:30px;height:30px}.topo-link{font-size:.86rem;letter-spacing:.05em;padding:10px 5px}
 .heroi-arte{width:62%;opacity:.5;bottom:42%}.heroi-arte.dir{width:62%}
 .heroi h1{font-size:2.75rem}.heroi .botao{width:100%;margin:5px 0;padding:16px}.selos li{font-size:.92rem}
 .funcoes{grid-template-columns:1fr}.funcao h3{font-size:1.45rem}.funcao p{font-size:.98rem}
 .funcao-corpo{padding:16px 18px 20px}
 .comando{grid-template-columns:118px 1fr}
 .numeros{display:grid}.numero-ward{padding:18px 6px}.numero-ward strong{font-size:1.9rem}.numero-titulo{font-size:.82rem;letter-spacing:.04em}
 main.conteudo{padding-top:80px}
 .destaques-rota{display:flex;overflow-x:auto;margin-inline:-16px;padding-inline:16px;scrollbar-width:none}.destaque-rota{flex:0 0 44vw}.destaque-rota img{width:100%;height:100%}.destaque-rota b{font-size:1.5rem}
 .grade-campeoes{grid-template-columns:repeat(4,1fr)}.grade-campeoes img{width:60px;height:60px}.grade-campeoes a{font-size:.86rem}
 .promos{gap:10px}.promo-corpo{padding:12px 13px 16px}.promo-corpo h3{font-size:1.12rem}.promo-corpo .botao{white-space:normal;letter-spacing:.04em}
 .promo-desconto{top:14px;left:14px;font-size:1.15rem}
 .build-topo{padding:22px 18px;min-height:330px}.build-topo img{display:none}.build-abas{align-items:flex-start}
 .build-esq .cartao{padding:20px 16px}
 .ordem-compra{gap:16px 6px;display:grid;grid-template-columns:repeat(3,1fr)}.ordem-compra .passo:first-child{grid-column:1/-1}.ordem-compra .item{width:90px;font-size:.86rem}.ordem-compra .item img{width:54px;height:54px}
 .tabela-niveis td{min-width:26px;height:32px}
 #form-config>.cartao{grid-template-columns:minmax(0,1fr);padding:22px 18px}.periodos a{padding:10px 13px;font-size:.95rem}
}

.interruptor>input[type=checkbox]:checked{background:var(--verde)}
.com-revelar .revelar,.com-revelar .escalonar>*{transform:translateY(12px);transition-duration:.35s}
.com-revelar .escalonar.visivel>*{transition-delay:0s!important}
/* lista de servidores e textos corridos */
.lista-servidores{display:grid;grid-template-columns:repeat(auto-fit,minmax(min(100%,300px),1fr));gap:18px;margin:26px 0}
main.conteudo .lista-servidores .cartao{margin:0;display:flex;flex-wrap:wrap;align-items:center;gap:16px;text-align:left}
.lista-servidores .servidor-icone{width:64px;height:64px;border-radius:0;clip-path:var(--degrau-p)}
.lista-servidores h3{flex:1 1 0;min-width:0;margin:0;font-size:1.45rem;line-height:1.1;overflow-wrap:break-word}
.lista-servidores .botao{flex:1 0 100%;margin:auto 0 0;text-align:center}
/* Wild Rift na inicial */
.faixa-wr{padding-bottom:0}
.wr-inicial{padding:clamp(28px,4vw,52px)}
.wr-inicial::before{content:"";position:absolute;inset:1.5px;z-index:-1;clip-path:var(--degrau);background:linear-gradient(90deg,#0b0d0e 30%,#0b0d0ecc 54%,#0b0d0e1a 78%),var(--arte) 60% 18%/cover #0b0d0e}
.wr-inicial h2{margin:0 0 10px;color:#f2dfab}.wr-inicial p{max-width:460px;margin:0 0 20px;color:#e9e2d4;font-size:1.08rem;line-height:1.55}
.wr-inicial .acoes{justify-content:flex-start;margin:0}
.wr-inicial p{max-width:560px}
.wr-lista{list-style:none;display:grid;grid-template-columns:repeat(2,minmax(0,1fr));gap:10px 28px;max-width:580px;margin:0 0 22px;padding:0;color:#d9d2c4;font-size:.98rem;line-height:1.4}
.wr-lista li{position:relative;padding-left:20px}
.wr-lista li::before{content:"";position:absolute;left:2px;top:.5em;width:7px;height:7px;background:#3fd0ae;transform:rotate(45deg)}
.wr-lista b{display:block;color:#f2dfab;font-size:1.05rem}
.wr-inicial p.wr-nota{margin:16px 0 0;font-size:.92rem;color:#bdb6a8}
@media(max-width:620px){.wr-lista{grid-template-columns:minmax(0,1fr);gap:10px}.wr-inicial::before{background:linear-gradient(180deg,#0b0d0ed9,#0b0d0ef2 35%,#0b0d0ee0),var(--arte) 60% 18%/cover #0b0d0e}}
/* só para leitor de tela */
.so-leitor{position:absolute;width:1px;height:1px;overflow:hidden;clip-path:inset(50%);white-space:nowrap}
.poucas{display:block;color:var(--texto-fraco)}
/* foco do teclado para dentro: o recorte dos cantos esconde o que fica fora */
main .botao:focus-visible,.periodos a:focus-visible,.filtro-classes button:focus-visible,.destaque-rota:focus-visible,.dm-descer:focus-visible{outline:2px solid currentColor;outline-offset:-6px}
.abas a:focus-visible{outline:0}.abas a:focus-visible .tag{outline:2px solid currentColor;outline-offset:-5px}
.promo-preco s,.promo-preco strong{white-space:nowrap}
:root[data-tema="claro"] .promo-desconto{background:#0b0d0e;color:#5fe0c2}
@media(max-width:350px){.topo-link{font-size:.76rem;letter-spacing:.02em;padding:10px 3px;white-space:nowrap}.promo-preco strong{margin-left:0}.promo-corpo .botao{font-size:.74rem;letter-spacing:0;padding:8px 2px}}
/* build: copiar link e Tier */
.barra-build{display:flex;flex-wrap:wrap;align-items:flex-start;gap:10px 14px;margin:0 0 18px}
.copiar,.tier summary{min-height:44px;display:inline-flex;align-items:center;padding:8px 16px;border:0;background:var(--superficie-2);color:var(--texto);font:inherit;font-size:1rem;cursor:pointer;clip-path:var(--degrau-p)}
.copiar{min-width:9.5em;justify-content:center}.copiar:disabled{color:var(--verde);opacity:1}
.copiar:hover,.tier summary:hover{color:var(--latao)}
.copiar:focus-visible,.tier summary:focus-visible{outline:2px solid currentColor;outline-offset:-6px}
.tier{flex:0 1 auto;min-width:0}.tier[open]{flex:1 1 420px}.tier summary{list-style:none}.tier summary::-webkit-details-marker{display:none}
.tier p{margin:10px 0 0;color:var(--texto-fraco);line-height:1.55}.tier strong{color:var(--texto)}
/* counters */
.counters{display:grid;grid-template-columns:1fr 1fr;gap:18px}main.conteudo .counters .cartao{margin:0}
.counter-lista{list-style:none;margin:14px 0 0;padding:0}
.counter-lista a{display:grid;grid-template-columns:56px minmax(0,1fr) auto;align-items:center;gap:4px 14px;padding:12px 0;border-top:1px solid var(--linha);color:var(--texto);text-decoration:none}
.counter-lista a:hover b{color:var(--latao)}.counter-lista img{width:56px;height:56px;border:1px solid var(--latao-escuro)}
.counter-lista b{display:block;font-size:1.15rem}.counter-lista small{color:var(--texto-fraco);font-size:.92rem}
.counter-lista em{font-style:normal;font-weight:700;font-size:1.3rem}.counter-lista .bem{color:var(--verde)}.counter-lista .mal{color:#e0826f}
:root[data-tema="claro"] .counter-lista .mal{color:#a33a26}
/* comandos e ajuda */
.lista-comandos{margin:14px 0 0}.lista-comandos>div{padding:14px 0;border-top:1px solid var(--linha)}
.lista-comandos dt code{font-size:1.1rem;font-weight:600;color:var(--latao-claro);background:none;border:0;padding:0}.lista-comandos dd{margin:4px 0 0;line-height:1.55}
.duvida{border-top:1px solid var(--linha)}.duvida summary{min-height:48px;display:flex;align-items:center;padding:8px 0;font-weight:600;cursor:pointer}.duvida summary::before{content:"+";width:1.4em;flex:none;color:var(--latao)}.duvida[open] summary::before{content:"−"}
.duvida p{margin:0 0 16px 1.4em;line-height:1.6}
@media(max-width:620px){.so-pc{display:none}.counters{grid-template-columns:minmax(0,1fr);gap:14px}.copiar,.tier summary{font-size:.94rem;padding:8px 13px}.barra-build{gap:8px;margin-bottom:14px}.counter-lista a{grid-template-columns:48px minmax(0,1fr) auto;gap:4px 12px;padding:10px 0}.counter-lista img{width:48px;height:48px}}
/* builds: qual jogo */
.abas-jogo{margin:18px 0 14px}.abas-jogo small{opacity:.75;font-size:.85em}
.build-jogo{margin:0 0 4px;color:#c8a24a;font-size:1rem}.build-jogo a{color:#e9e2d4}
.build-wr{display:grid;grid-template-columns:minmax(0,1fr);gap:18px;margin-bottom:18px}main.conteudo .build-wr .cartao{margin:0}.build-wr .ordem-compra{justify-content:flex-start;gap:8px 14px}
.sem-icone{display:grid;place-items:center;width:62px;height:62px;background:var(--fundo);border:1px solid var(--latao-escuro);color:var(--latao-claro);font-size:1.6rem}
/* celular: tamanhos finais. Vem por último porque as regras acima, feitas
   para o PC, anulavam os tamanhos menores do ESTILO. */
@media(max-width:620px){
 /* barra do topo e links pequenos */
 .topo{height:52px}.progresso{top:52px}
 .marca{min-height:40px;font-size:1.05rem}.marca img{width:28px;height:28px}
 .topo .tema{width:40px;height:40px;margin-left:2px}
 .voltar{display:inline-flex;align-items:center;min-height:40px;margin-bottom:4px}
 main.conteudo{padding-top:62px}
 main.conteudo>.centro:first-child{padding-top:16px}
 main.conteudo h1{font-size:2rem}
 h2{font-size:1.5rem}.cartao h2{font-size:1.35rem}
 /* botões: um tamanho só no celular */
 .botao,.botao.discreto{display:inline-flex;align-items:center;justify-content:center;min-height:42px;padding:8px 18px;font-size:.94rem;letter-spacing:.07em;line-height:1.15}
 .heroi .botao{width:min(100%,290px);min-height:48px;margin:4px 0;padding:10px 18px;font-size:1.04rem;letter-spacing:.09em}
 /* capa */
 .heroi{padding:72px 16px 60px}
 .heroi h1{font-size:2.4rem}
 .sobrancelha{font-size:.86rem;letter-spacing:.1em;padding:5px 8px}
 .selos{gap:6px;margin-bottom:18px}.selos li{font-size:.86rem;padding:5px 11px}
 /* inicial */
 .faixa{padding:28px 14px}
 .funcoes{gap:12px}
 .funcao-arte{aspect-ratio:21/9}
 .funcao-corpo{padding:12px 16px 16px}
 .funcao h3{font-size:1.25rem;margin-bottom:4px}
 .funcao p{font-size:.95rem;line-height:1.45}
 .funcao-arte .rotulo-vivo{left:16px;right:16px;bottom:9px;font-size:1rem}
 .funcao-arte .itens-b img{width:30px;height:30px}
 .link-vivo{display:inline-flex;align-items:center;min-height:40px;margin-top:4px}
 .comando{grid-template-columns:106px 1fr;padding:11px 0}
 .comando code{font-size:.96rem}.comando span{font-size:.95rem;line-height:1.4}
 .previa-barra{padding:11px 16px;font-size:.95rem}.previa-msg{padding:14px 14px 20px}
 .previa-embed{padding:13px}.previa-embed strong{font-size:1rem}
 .previa-campeoes img{width:42px;height:42px}
 .numero-ward{padding:13px 6px}.numero-ward strong{font-size:1.65rem}
 .comunidades-titulo{font-size:.9rem;letter-spacing:.1em}
 .comunidade img,.comunidade-sigla{width:60px;height:60px}
 /* builds: lista */
 .sub-builds{font-size:1.12rem}.selo-patch{font-size:.92rem;padding:4px 12px}
 .destaques-rota{gap:10px;margin-bottom:18px}
 .destaque-rota{flex:0 0 132px;aspect-ratio:4/5}
 .destaque-rota span{padding:44px 13px 12px}
 .destaque-rota b{font-size:1.2rem}.destaque-rota small,.destaque-rota em{font-size:.86rem}
 .busca{padding:11px 14px;font-size:16px}
 .filtro-classes{flex-wrap:nowrap;overflow-x:auto;margin:0 -16px 18px;padding:0 16px;scrollbar-width:none}
 .filtro-classes button{flex:none;min-height:40px;padding:8px 14px;font-size:.95rem}
 .grade-campeoes{gap:14px 8px}.grade-campeoes img,.grade-campeoes .sem-icone{width:54px;height:54px}
 .abas-jogo a{flex:1 1 auto;justify-content:center;gap:5px;padding:8px 10px}
 /* builds: campeão */
 .build-topo{min-height:0;padding:64px 18px 16px;gap:10px;margin-bottom:14px}
 .build-topo h1{font-size:2.4rem!important}.build-topo .fraco{font-size:1rem}
 .build-topo .build-nome{flex:1 1 100%}
 .abas a{display:inline-flex}.abas .tag{display:inline-flex;align-items:center;min-height:40px;padding:6px 15px;font-size:.94rem}
 .build-esq .cartao{padding:16px 14px}
 .ordem-compra{gap:12px 4px}
 .ordem-compra .item{width:auto;max-width:88px}.ordem-compra .item img{width:46px;height:46px}
 .runas-linha.runas-wr:has(.chave){grid-template-columns:repeat(5,minmax(0,1fr))}.runas-wr .item{font-size:.74rem!important}
 .build-wr{gap:14px}main.conteudo .build-wr .cartao{margin:0}.build-wr .ordem-compra .passo:first-child{grid-column:auto}
 .item .sem-icone{width:46px;height:46px;font-size:1.3rem}
 .build-jogo{font-size:.9rem}.build-jogo a{display:inline-block;padding:11px 0}
 .depois-slot .item img,.linha-itens .item img{width:46px;height:46px}
 .runas-linha .item{width:88px}.runas-linha .item img{width:42px;height:42px}
 .runas-linha .item.runa.chave img{width:52px;height:52px}
 .runas-linha:has(.chave){display:grid;grid-template-columns:repeat(4,minmax(0,1fr));align-items:end;gap:4px}
 .runas-linha:has(.chave) .item{width:auto;align-self:start;font-size:.8rem;hyphens:auto}
 .tabela-niveis{table-layout:fixed;border-spacing:1px;font-size:.74rem}
 .tabela-niveis th,.tabela-niveis td{min-width:0;padding:0}.tabela-niveis td{width:auto;height:26px}
 .tabela-niveis th:first-child{width:18px}
 /* promoções */
 .promo-arte{aspect-ratio:1/1.08}
 .promo-corpo{padding:10px 12px 14px}.promo-corpo h3{font-size:1.05rem}
 .promo-preco strong{font-size:1.4rem}.promo-preco s{font-size:.94rem}
 .promo-corpo .botao{white-space:nowrap;padding:8px 4px;font-size:.84rem;letter-spacing:.02em}
 .promo-desconto{top:12px;left:12px;font-size:1rem}
 /* painel do servidor */
 .periodos,.abas-avisos{flex-wrap:nowrap;overflow-x:auto;margin:14px -16px;padding:0 16px;scrollbar-width:none}
 .periodos a{flex:none;display:inline-flex;align-items:center;min-height:40px;padding:8px 13px;white-space:nowrap}
 #form-config>.cartao{padding:18px 16px;gap:12px;margin-bottom:14px}
 #form-config>.cartao>.interruptor{min-height:44px;gap:12px;font-size:1rem;line-height:1.35}
 .interruptor>input[type=checkbox]{width:48px;height:26px;flex:none}
 .interruptor>input[type=checkbox]::before{left:9px;top:6.5px}
 .interruptor>input[type=checkbox]:checked::before{left:26px}
 .campo select{min-height:44px;font-size:16px}
 .fp-opcao{padding:10px 12px}
 .fp-ajustes{gap:0}.fp-ajuste{min-height:40px;font-size:.95rem}
 .fp-ver summary{min-height:40px;margin-bottom:4px;line-height:40px}
 /* lista de servidores */
 .lista-servidores{gap:12px;margin:18px 0}.lista-servidores h3{font-size:1.2rem}
 main.conteudo .lista-servidores .cartao{flex-wrap:nowrap;gap:12px}.lista-servidores .botao{flex:none;margin:0}
 .lista-servidores .servidor-icone{width:48px;height:48px}
 /* painel de uso */
 .kpis:not(.graficos){grid-template-columns:repeat(2,minmax(0,1fr));gap:10px}
 .kpis:not(.graficos) .kpi{padding:12px 12px 36px;min-height:0}
 .kpis:not(.graficos) .kpi:last-child:nth-child(odd){grid-column:1/-1}
 .kpi-valor{font-size:1.85rem}.kpi-rotulo,.kpi-detalhe,.kpi .delta{font-size:.87rem}
 .servidores,.graficos{grid-template-columns:minmax(0,1fr)}
 .servidor{padding:16px}.chip{font-size:.8rem}.dono .fraco{font-size:.87rem}
 .grafico-svg{width:calc(100% - 12px);margin-left:12px}.grafico-svg .eixo{font-size:20px}.grafico-svg .rotulo-fim{font-size:21px}
 /* mensagens: o style da página vem depois, por isso o main.conteudo */
 main.conteudo p.fraco:has(+ .dm.aberta){margin:0 0 8px;font-size:.87rem;line-height:1.4}
 main.conteudo .dm-voltar{display:inline-flex;align-items:center;justify-content:center;width:40px;height:40px;margin-left:-10px;border:0;font-size:1.3rem}
 main.conteudo .dm-topo{padding:8px 14px}
 main.conteudo .dm-historico{height:calc(100vh - 350px);height:calc(100dvh - 350px);min-height:220px;padding:12px}
 main.conteudo .dm-form{padding:10px 12px;gap:8px}
 main.conteudo .dm-form textarea{min-height:46px;height:46px;resize:none;font-size:16px}
 main.conteudo .dm-form .botao{margin:0;min-height:46px}
 main.conteudo .dm small{font-size:.82rem}main.conteudo .dm-topo small a{display:inline-block;padding:13px 4px;margin:-13px -4px}
 /* quem somos: idem */
 main.conteudo .sobre-topo{margin-bottom:18px}
 main.conteudo .sobre-topo p{font-size:1rem;line-height:1.55}
 main.conteudo .sobre-numeros{padding:4px 18px}
 main.conteudo .sobre-numero{padding:9px 0}
 main.conteudo .sobre-numero strong{font-size:1.65rem}
 main.conteudo .sobre-numero span{font-size:.87rem;line-height:1.3}
 main.conteudo .sobre-pilares .sobre-pilar{padding:13px 0;text-align:left}
 main.conteudo .sobre-pilar h2{font-size:1.2rem}
 main.conteudo .sobre-pilar p{font-size:.95rem;line-height:1.45}
 main.conteudo .sobre-abre,main.conteudo .sobre-pilares,main.conteudo .perfil{margin-bottom:24px}
 main.conteudo .sobre-titulo{margin:0 0 14px}
 main.conteudo .perfil{padding:20px 16px;gap:12px}
 main.conteudo .perfil-avatar{width:104px;height:104px}
 main.conteudo .perfil-nome{font-size:1.7rem}
 main.conteudo .perfil-cargo,main.conteudo .perfil-texto{font-size:1rem;line-height:1.5}
 main.conteudo .perfil-selos li{font-size:.87rem;padding:3px 9px}
 main.conteudo .perfil-links a{display:inline-flex;align-items:center;min-height:40px}
 /* rodapé */
 .rodape{padding:18px 16px 24px}.rodape a{display:inline-block;padding:10px 1px;font-size:.87rem}
 .rodape .legal{font-size:.84rem}
}
`;

const DESCRICAO_PADRAO =
  "Bot de Discord de League of Legends, grátis e em português: /build com a build do meta de cada campeão, " +
  "/counter, aviso de patch novo, notícias oficiais, skins novas e em promoção e vídeos do canal oficial.";

// O Discord e o WhatsApp guardam a imagem da prévia pelo endereço. Ao trocar
// a og.png, suba este número: o endereço muda e eles baixam a imagem nova.
const VERSAO_OG = 3;
// Mesma ideia para o ícone (gerado por scripts/icones.mjs).
const ICONE = "/favicon.webp?v=2";

// Diz a buscadores e assistentes, em formato que eles leem, o que é o Ward e
// qual é o logo dele. Só na página inicial.
export function identificacao() {
  const dados = {
    "@context": "https://schema.org",
    "@graph": [
      {
        "@type": "Organization",
        "@id": SITE + "/#ward",
        name: "Ward",
        alternateName: ["Ward Bot", "WardBot"],
        url: SITE + "/",
        logo: { "@type": "ImageObject", url: SITE + "/icone-512.png", width: 512, height: 512 },
        image: SITE + "/icone-512.png",
        description: DESCRICAO_PADRAO,
        sameAs: [SUPORTE],
        contactPoint: { "@type": "ContactPoint", contactType: "customer support", url: SUPORTE, availableLanguage: "Portuguese" },
      },
      { "@type": "WebSite", "@id": SITE + "/#site", name: "Ward", url: SITE + "/", inLanguage: "pt-BR", publisher: { "@id": SITE + "/#ward" } },
      {
        "@type": "SoftwareApplication",
        name: "Ward",
        url: SITE + "/",
        image: SITE + "/icone-512.png",
        description: DESCRICAO_PADRAO,
        applicationCategory: "GameApplication",
        operatingSystem: "Discord",
        inLanguage: "pt-BR",
        offers: { "@type": "Offer", price: "0", priceCurrency: "BRL" },
        publisher: { "@id": SITE + "/#ward" },
      },
    ],
  };
  return '<script type="application/ld+json">' + JSON.stringify(dados).replace(/</g, "\\u003c") + "</script>";
}

function layout(titulo, corpo, opcoes = {}) {
  const classeMain = opcoes.cheio ? "cheio" : opcoes.largo ? "conteudo largo" : opcoes.medio ? "conteudo medio" : "conteudo";
  const descricao = opcoes.descricao ?? DESCRICAO_PADRAO;
  const imagem = opcoes.imagem ?? `${SITE}/og.png?v=${VERSAO_OG}`;
  // Página só para quem está logado (painel, admin) não deve ir para o
  // Google — e nem tem conteúdo útil para quem chega por lá.
  const indexar = opcoes.indexar !== false;
  return `<!DOCTYPE html>
<html lang="pt-BR">
<head>
<meta charset="utf-8">
<meta name="viewport" content="width=device-width, initial-scale=1">
<meta name="description" content="${escapar(descricao)}">
${indexar ? "" : '<meta name="robots" content="noindex">'}
${opcoes.caminho ? `<link rel="canonical" href="${SITE}${escapar(opcoes.caminho)}">` : ""}
<meta property="og:site_name" content="Ward">
<meta property="og:type" content="website">
<meta property="og:locale" content="pt_BR">
<meta property="og:title" content="${escapar(titulo)}">
<meta property="og:description" content="${escapar(descricao)}">
<meta property="og:image" content="${escapar(imagem)}">
${opcoes.caminho ? `<meta property="og:url" content="${SITE}${escapar(opcoes.caminho)}">` : ""}
<meta name="twitter:card" content="summary_large_image">
<meta name="theme-color" content="#c8a24a">
<link rel="icon" href="/favicon.ico?v=2" sizes="48x48">
<link rel="icon" href="/icone-192.png" type="image/png" sizes="192x192">
<link rel="apple-touch-icon" href="/apple-touch-icon.png">
${opcoes.caminho === "/" ? identificacao() : ""}
<!-- Sem preconnect nem stylesheet de terceiro: as fontes são servidas por
     este mesmo domínio, então não há handshake externo antes do texto
     aparecer. Só o Data Dragon continua de fora, para os ícones. -->
<link rel="preload" href="/fontes/BigShoulders.woff2" as="font" type="font/woff2" crossorigin>
<link rel="preload" href="/fontes/Spiegel-Regular.woff" as="font" type="font/woff" crossorigin>
<title>${escapar(titulo)}</title>
<style>${FONTES}${ESTILO}${ACABAMENTO}</style>
<script>
  // Antes de pintar a tela, senão o tema claro pisca escuro ao carregar.
  try { var t = localStorage.getItem("tema"); if (t) document.documentElement.dataset.tema = t; } catch (e) {}
</script>
</head>
<body>
<div class="carregando" id="carregando" aria-hidden="true">
  <div class="carregando-logo"><img src="${ICONE}" alt="" width="96" height="96"></div>
  <p class="carregando-texto">${[..."WARD"].map((l, i) => `<span style="animation-delay:${i * 0.12}s">${l}</span>`).join("")}</p>
</div>
<div class="brasas" aria-hidden="true">${BRASAS}</div>
<div class="progresso" aria-hidden="true"></div>
<header class="topo">
  <a class="marca" href="/"><img src="${ICONE}" alt=""> Ward</a>
  <div class="topo-dir">
    <a class="topo-link" href="/build">Builds</a>
    <a class="topo-link so-pc" href="/comandos">Comandos</a>
    <a class="topo-link" href="/quem-somos">Quem somos</a>
    <a class="topo-link" href="/dashboard">Painel</a>
    <button class="tema" type="button" id="alternar-tema" aria-label="Alternar tema claro e escuro">
      <span class="lua">${ICONE_LUA}</span><span class="sol">${ICONE_SOL}</span>
    </button>
  </div>
</header>
<main class="${classeMain}">
${corpo}
</main>
<script>
  // Contador de acessos: avisa o Ward que esta página foi vista, só quando
  // ela está mesmo na tela (aba em segundo plano e pré-carregamento não
  // contam). A etiqueta ?ref= sai do endereço depois de lida, para não ir
  // junto quando a pessoa compartilhar o link.
  (function () {
    if (location.pathname.indexOf("/admin") === 0) return;
    var enviado = false;
    var dados = { c: location.pathname, q: location.search, r: document.referrer };
    function enviar() {
      if (enviado || document.visibilityState !== "visible" || document.prerendering) return;
      enviado = true;
      try {
        navigator.sendBeacon("/v", JSON.stringify(dados));
        var p = new URLSearchParams(location.search);
        if (p.has("ref") || p.has("utm_source")) {
          p.delete("ref"); p.delete("utm_source");
          var resto = p.toString();
          history.replaceState(null, "", location.pathname + (resto ? "?" + resto : "") + location.hash);
        }
      } catch (e) {}
    }
    enviar();
    document.addEventListener("visibilitychange", enviar);
    document.addEventListener("prerenderingchange", enviar);
    // Pessoa mexe na página (rola, toca, move o mouse, aperta tecla); robô
    // que só carrega e lê não. O primeiro gesto avisa o Ward, uma vez só.
    var gestos = ["pointerdown", "pointermove", "touchstart", "wheel", "keydown"];
    function interagiu(e) {
      if (e && e.isTrusted === false) return;
      gestos.forEach(function (g) { removeEventListener(g, interagiu, true); });
      if (navigator.webdriver) return;
      try { navigator.sendBeacon("/v", JSON.stringify(Object.assign({ h: 1 }, dados))); } catch (e) {}
    }
    gestos.forEach(function (g) { addEventListener(g, interagiu, { capture: true, passive: true }); });
  })();

  document.getElementById("alternar-tema").addEventListener("click", function () {
    var raiz = document.documentElement;
    var escuroAgora = raiz.dataset.tema !== "claro";
    raiz.dataset.tema = escuroAgora ? "claro" : "escuro";
    try { localStorage.setItem("tema", raiz.dataset.tema); } catch (e) {}
  });

  // Revelação no scroll e barra de progresso.
  //
  // Quem pediu menos animação no sistema não entra aqui: a página fica
  // parada e inteira, que é o comportamento certo nesse caso.
  (function () {
    var parado = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    var raiz = document.documentElement;

    if (!parado && "IntersectionObserver" in window) {
      // A classe que esconde só entra agora, com o JS rodando. Se o
      // JavaScript estiver desligado, nada fica escondido.
      raiz.classList.add("com-revelar");

      // Nas páginas internas não há marcação própria: os cartões entram na
      // revelação automaticamente.
      document.querySelectorAll("main.conteudo .cartao:not(.emergir)").forEach(function (e) {
        e.classList.add("revelar");
      });

      var observador = new IntersectionObserver(
        function (entradas) {
          entradas.forEach(function (entrada) {
            if (!entrada.isIntersecting) return;
            entrada.target.classList.add("visivel");
            observador.unobserve(entrada.target);  // revela uma vez e esquece
          });
        },
        // A margem negativa embaixo faz o elemento esperar entrar de verdade
        // no campo de visão, em vez de disparar ao encostar na borda.
        { rootMargin: "0px 0px -12% 0px", threshold: 0.08 }
      );
      document.querySelectorAll(".revelar, .escalonar").forEach(function (e) {
        observador.observe(e);
      });
    }

    var barra = document.querySelector(".progresso");
    if (barra && !parado) {
      var agendado = false;
      function medir() {
        agendado = false;
        var rolavel = document.documentElement.scrollHeight - window.innerHeight;
        var p = rolavel > 0 ? window.scrollY / rolavel : 0;
        barra.style.setProperty("--p", Math.min(1, Math.max(0, p)).toFixed(4));
      }
      // Passivo e limitado a um cálculo por quadro: ouvinte de scroll é o
      // lugar clássico de travar a rolagem.
      window.addEventListener(
        "scroll",
        function () {
          if (agendado) return;
          agendado = true;
          requestAnimationFrame(medir);
        },
        { passive: true }
      );
      medir();
    }
  })();

  // Tela de carregamento ao trocar de página, onda e faíscas nos cliques e
  // partículas no fundo do topo. Nada disso roda para quem pediu menos
  // animação no sistema.
  (function () {
    var carregando = document.getElementById("carregando");
    // Garante que a tela de carregamento sai, mesmo se a animação de CSS
    // não andar: o tempo dela (0,45s + 0,35s) e um pouco de folga.
    setTimeout(function () { carregando.classList.add("pronto"); }, 900);
    // A entrada do topo dura até ~1,8s (último atraso + duração).
    setTimeout(function () { document.documentElement.classList.add("entrada-pronta"); }, 2000);
    if (window.matchMedia("(prefers-reduced-motion: reduce)").matches) return;

    // Liga a tela de carregamento só em navegação interna de verdade: link
    // do próprio site, sem nova aba, sem âncora (#funcoes rola a página) e
    // sem tecla modificadora (ctrl+clique abre em outra aba).
    document.addEventListener("click", function (e) {
      var link = e.target.closest && e.target.closest("a[href]");
      if (!link || e.defaultPrevented || e.button !== 0) return;
      if (e.ctrlKey || e.metaKey || e.shiftKey || e.altKey) return;
      if (link.target === "_blank" || link.hasAttribute("download")) return;
      var destino = new URL(link.href, location.href);
      if (destino.origin !== location.origin) return;
      if (destino.pathname === location.pathname && destino.hash) return;
      carregando.classList.add("ativo");
    });
    // Copiar link: sem permissão para a área de transferência, mostra o
    // endereço para a pessoa copiar.
    document.addEventListener("click", function (e) {
      var b = e.target.closest && e.target.closest("[data-copiar]");
      if (!b) return;
      var texto = b.textContent;
      Promise.resolve()
        .then(function () { return navigator.clipboard.writeText(b.dataset.copiar); })
        .then(function () {
          b.textContent = "✓ Link copiado";
          b.disabled = true;
          setTimeout(function () { b.textContent = texto; b.disabled = false; }, 1800);
        }, function () { window.prompt("Copie o link:", b.dataset.copiar); });
    });
    document.addEventListener("submit", function (e) { if (!e.defaultPrevented) carregando.classList.add("ativo"); });
    // Voltar pelo navegador reaproveita a página da memória: sem isto ela
    // voltaria com a tela de carregamento ainda ligada.
    window.addEventListener("pageshow", function (e) {
      if (e.persisted) carregando.classList.remove("ativo");
    });

    // Onda a partir do ponto do clique e faíscas espirrando dele.
    var CORES = ["var(--latao)", "var(--latao-claro)", "var(--verde)"];
    document.addEventListener("pointerdown", function (e) {
      var alvo = e.target.closest && e.target.closest(".botao, .topo-link, .tema, .selos li, .abas .tag");
      if (!alvo) return;
      var caixa = alvo.getBoundingClientRect();
      var tamanho = Math.max(caixa.width, caixa.height) * 2.2;
      var onda = document.createElement("span");
      onda.className = "onda";
      onda.style.width = onda.style.height = tamanho + "px";
      onda.style.left = e.clientX - caixa.left + "px";
      onda.style.top = e.clientY - caixa.top + "px";
      alvo.appendChild(onda);
      setTimeout(function () { onda.remove(); }, 650);

      if (!alvo.classList.contains("botao")) return;
      for (var i = 0; i < 10; i++) {
        var f = document.createElement("span");
        var angulo = (Math.PI * 2 * i) / 10 + Math.random() * 0.5;
        var distancia = 40 + Math.random() * 45;
        f.className = "faisca";
        f.style.left = e.clientX - 3 + "px";
        f.style.top = e.clientY - 3 + "px";
        f.style.setProperty("--dx", Math.cos(angulo) * distancia + "px");
        f.style.setProperty("--dy", Math.sin(angulo) * distancia + "px");
        f.style.setProperty("--cor", CORES[i % CORES.length]);
        document.body.appendChild(f);
        setTimeout(function (el) { el.remove(); }, 700, f);
      }
    });

    // Partículas do topo: pontos de luz subindo, ligados por fios finos
    // quando passam perto, e algumas logos do Discord flutuando devagar. O
    // mouse empurra as partículas de leve. Para de desenhar quando o topo
    // sai da tela ou a aba fica escondida, para não gastar bateria à toa.
    var tela = document.getElementById("particulas");
    if (!tela || !tela.getContext) return;
    var ctx = tela.getContext("2d");
    var logo = new Path2D(tela.dataset.logo);
    var largura = 0, altura = 0, pontos = [], logos = [], visivel = true, quadro = 0;
    var mouse = { x: -9999, y: -9999 };

    // As cores do tema viram "r,g,b" uma vez só (e de novo ao trocar de
    // tema) — ler o CSS a cada partícula a cada quadro pesaria.
    var rgb = {};
    function lerCores() {
      var estilo = getComputedStyle(document.documentElement);
      ["--latao", "--verde"].forEach(function (nome) {
        var n = parseInt((estilo.getPropertyValue(nome).trim() || "#c8a24a").slice(1), 16);
        rgb[nome] = (n >> 16) + "," + ((n >> 8) & 255) + "," + (n & 255);
      });
    }
    function cor(nome, alfa) { return "rgba(" + rgb[nome] + "," + alfa.toFixed(3) + ")"; }
    lerCores();

    function ajustar() {
      var dpr = Math.min(window.devicePixelRatio || 1, 2);
      largura = tela.clientWidth;
      altura = tela.clientHeight;
      tela.width = largura * dpr;
      tela.height = altura * dpr;
      ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
      var quantos = Math.min(110, Math.round((largura * altura) / 13000));
      pontos = [];
      for (var i = 0; i < quantos; i++) pontos.push(novoPonto(true));
      logos = [];
      var nLogos = largura < 620 ? 4 : 8;
      for (var j = 0; j < nLogos; j++) logos.push(novaLogo(true));
    }

    function novoPonto(espalhado) {
      return {
        x: Math.random() * largura,
        y: espalhado ? Math.random() * altura : altura + 10,
        r: 0.6 + Math.random() * 1.9,
        vx: (Math.random() - 0.5) * 0.25,
        vy: -(0.15 + Math.random() * 0.55),
        fase: Math.random() * Math.PI * 2,
        verde: Math.random() < 0.3,
      };
    }

    function novaLogo(espalhado) {
      return {
        x: Math.random() * largura,
        y: espalhado ? Math.random() * altura : altura + 40,
        tam: 16 + Math.random() * 22,
        vy: -(0.12 + Math.random() * 0.3),
        giro: Math.random() * Math.PI * 2,
        vgiro: (Math.random() - 0.5) * 0.01,
        fase: Math.random() * Math.PI * 2,
        verde: Math.random() < 0.35,
      };
    }

    function desenhar() {
      if (!visivel || document.hidden) { quadro = 0; return; }
      quadro = requestAnimationFrame(desenhar);
      ctx.clearRect(0, 0, largura, altura);
      var agora = performance.now() / 1000;

      for (var i = 0; i < pontos.length; i++) {
        var p = pontos[i];
        // Empurrão do mouse: quanto mais perto, mais forte.
        var dx = p.x - mouse.x, dy = p.y - mouse.y, d2 = dx * dx + dy * dy;
        if (d2 < 14400) {
          var forca = (1 - d2 / 14400) * 1.6;
          var d = Math.sqrt(d2) || 1;
          p.x += (dx / d) * forca;
          p.y += (dy / d) * forca;
        }
        p.x += p.vx + Math.sin(agora + p.fase) * 0.15;
        p.y += p.vy;
        if (p.y < -10 || p.x < -20 || p.x > largura + 20) pontos[i] = p = novoPonto(false);
        var brilho = 0.35 + 0.45 * (0.5 + 0.5 * Math.sin(agora * 2 + p.fase));
        ctx.beginPath();
        ctx.arc(p.x, p.y, p.r, 0, Math.PI * 2);
        ctx.fillStyle = cor(p.verde ? "--verde" : "--latao", brilho);
        ctx.fill();
        // Halo: um círculo maior e quase transparente, mais barato que
        // shadowBlur.
        if (p.r > 1.6) {
          ctx.beginPath();
          ctx.arc(p.x, p.y, p.r * 3.2, 0, Math.PI * 2);
          ctx.fillStyle = cor(p.verde ? "--verde" : "--latao", brilho * 0.12);
          ctx.fill();
        }
      }

      // Fios entre pontos próximos, como uma constelação.
      for (var a = 0; a < pontos.length; a++) {
        for (var b = a + 1; b < pontos.length; b++) {
          var ex = pontos[a].x - pontos[b].x, ey = pontos[a].y - pontos[b].y;
          var dist2 = ex * ex + ey * ey;
          if (dist2 > 9000) continue;
          ctx.strokeStyle = cor("--latao", (1 - dist2 / 9000) * 0.18);
          ctx.lineWidth = 0.6;
          ctx.beginPath();
          ctx.moveTo(pontos[a].x, pontos[a].y);
          ctx.lineTo(pontos[b].x, pontos[b].y);
          ctx.stroke();
        }
      }

      for (var k = 0; k < logos.length; k++) {
        var l = logos[k];
        l.y += l.vy;
        l.giro += l.vgiro;
        if (l.y < -50) logos[k] = l = novaLogo(false);
        var escala = l.tam / 127;
        var oscila = Math.sin(agora * 1.3 + l.fase);
        ctx.save();
        ctx.translate(l.x + oscila * 12, l.y);
        ctx.rotate(l.giro + oscila * 0.25);
        ctx.scale(escala, escala);
        ctx.translate(-63.5, -48);
        ctx.fillStyle = cor(l.verde ? "--verde" : "--latao", 0.1 + 0.08 * (0.5 + 0.5 * oscila));
        ctx.fill(logo);
        ctx.restore();
      }
    }

    function retomar() { if (!quadro && visivel && !document.hidden) desenhar(); }

    ajustar();
    desenhar();
    var redimensionar;
    window.addEventListener("resize", function () {
      clearTimeout(redimensionar);
      redimensionar = setTimeout(ajustar, 150);
    });
    tela.parentElement.addEventListener("pointermove", function (e) {
      var caixa = tela.getBoundingClientRect();
      mouse.x = e.clientX - caixa.left;
      mouse.y = e.clientY - caixa.top;
    });
    tela.parentElement.addEventListener("pointerleave", function () { mouse.x = mouse.y = -9999; });
    document.addEventListener("visibilitychange", retomar);
    if ("IntersectionObserver" in window) {
      new IntersectionObserver(function (entradas) {
        visivel = entradas[0].isIntersecting;
        retomar();
      }).observe(tela);
    }
    // O tema pode trocar as cores (claro/escuro).
    document.getElementById("alternar-tema").addEventListener("click", function () {
      setTimeout(lerCores, 0);
    });
  })();
</script>
</body>
</html>`;
}

// As funções abaixo devolvem só o conteúdo da página; quem coloca o esqueleto
// (cabeçalho, estilo, alternador de tema) é o paginaHtml, uma única vez.
export function paginaHtml(titulo, corpo, opcoes = {}) {
  return new Response(layout(titulo, corpo, opcoes), {
    status: opcoes.status ?? 200,
    headers: { "Content-Type": "text/html; charset=utf-8" },
  });
}

// Aviso exigido pela política de conteúdo de fãs da Riot, traduzido.
const RODAPE_LEGAL = `O Ward não é endossado pela Riot Games e não reflete as
visões ou opiniões da Riot Games nem de ninguém oficialmente envolvido na
produção ou gestão das propriedades da Riot Games. Riot Games e todas as
propriedades associadas são marcas comerciais ou marcas registradas da Riot
Games, Inc.`;

function rodape() {
  return `
    <footer class="rodape">
      <a href="/comandos">Comandos e ajuda</a> · <a href="/counter">Counters</a> · <a href="/quem-somos">Quem somos</a> · <a href="/privacidade">Política de privacidade</a> · <a href="/termos">Termos de uso</a>
      <p class="legal">${RODAPE_LEGAL}</p>
    </footer>
  `;
}

// "36 mil", "1,2 mil", "850": arredonda para baixo (nunca promete a mais).
export function numeroDeJogadores(n) {
  n = Number(n) || 0;
  if (n < 1000) return String(n);
  if (n < 10000) return `${(Math.floor(n / 100) / 10).toString().replace(".", ",")} mil`;
  if (n < 1000000) return `${Math.floor(n / 1000)} mil`;
  const milhoes = Math.floor(n / 100000) / 10;
  return `${milhoes.toString().replace(".", ",")} ${milhoes >= 2 ? "milhões" : "milhão"}`;
}

// Fim da inicial: os números do Ward (servidores, jogadores alcançados,
// comandos usados) e uma faixa rolando com o nome das comunidades que usam
// o bot. Tudo vem do banco (retrato de hora em hora feito pelo cron) — a
// página não chama o Discord.
const ICONES_NUMEROS = {
  servidores: `<svg viewBox="0 0 24 24" width="22" height="22" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" aria-hidden="true"><rect x="3" y="4" width="18" height="7" rx="2"/><rect x="3" y="13" width="18" height="7" rx="2"/><path d="M7 7.5h.01M7 16.5h.01"/></svg>`,
  jogadores: `<svg viewBox="0 0 24 24" width="22" height="22" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" aria-hidden="true"><circle cx="9" cy="8" r="3.5"/><path d="M2.5 20c.8-3.6 3.4-5.5 6.5-5.5s5.7 1.9 6.5 5.5"/><path d="M16 4.6a3.5 3.5 0 0 1 0 6.8M17.5 14.7c2.2.6 3.6 2.4 4 5.3"/></svg>`,
  comandos: `<svg viewBox="0 0 24 24" width="22" height="22" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><rect x="3" y="4" width="18" height="16" rx="2"/><path d="M7 9l3 3-3 3M13 15h4"/></svg>`,
};

export function secaoNumeros(vitrine) {
  const alcance = vitrine?.alcance;
  if (!alcance?.servidores) return "";
  const n = (v) => Number(v ?? 0).toLocaleString("pt-BR");
  const numero = (icone, valor, titulo, texto) => `
      <div class="numero-ward">
        <span class="numero-icone">${ICONES_NUMEROS[icone]}</span>
        <strong>${valor}</strong>
        <span class="numero-titulo">${titulo}</span>
        <span class="numero-texto">${texto}</span>
      </div>`;
  const comunidades = (vitrine?.comunidades ?? []).filter((c) => c?.nome).slice(0, 12);
  // A faixa rola devagar e as logos somem nas bordas. Com poucos servidores
  // (menos de 6) não dá para rolar sem a mesma logo aparecer duas vezes na
  // tela, então ficam paradas no centro.
  const rolar = comunidades.length >= 6;
  const iniciais = (nome) =>
    escapar(
      String(nome)
        .replace(/[^\p{L}\p{N}\s]/gu, "")
        .trim()
        .split(/\s+/)
        .map((p) => [...p][0] ?? "")
        .join("")
        .slice(0, 2)
        .toUpperCase() || "W"
    );
  // Só a logo de cada servidor; o nome fica no texto alternativo e ao passar
  // o mouse.
  const item = (c) => {
    const logo = c.icone
      ? `<img src="https://cdn.discordapp.com/icons/${escapar(c.id)}/${escapar(c.icone)}.png?size=128" alt="${escapar(c.nome)}" width="72" height="72" loading="lazy">`
      : `<span class="comunidade-sigla" role="img" aria-label="${escapar(c.nome)}">${iniciais(c.nome)}</span>`;
    // Com link público: o ícone leva ao servidor (abre o convite em outra aba).
    return c.link
      ? `<a class="comunidade com-link" href="https://discord.gg/${escapar(c.link)}" target="_blank" rel="noopener" title="${escapar(c.nome)} · entrar no servidor">${logo}</a>`
      : `<span class="comunidade" title="${escapar(c.nome)}">${logo}</span>`;
  };
  return `
    <section class="faixa numeros-faixa">
      <div class="limite">
        <div class="numeros escalonar">
          ${numero("servidores", n(alcance.servidores), "Servidores ativos", "Comunidades usando o Ward agora")}
          ${numero("jogadores", n(alcance.membros), "Jogadores alcançados", "Membros nos servidores com o Ward")}
          ${numero("comandos", n(vitrine?.comandos), "Comandos usados", "/build, /counter e /patch no Discord")}
        </div>
        ${
          !comunidades.length
            ? ""
            : rolar
              ? `<div class="comunidades revelar">
                  <p class="comunidades-titulo"><span>Comunidades que usam o Ward</span></p>
                  <div class="faixa-rolante" aria-label="${escapar(comunidades.map((c) => c.nome).join(", "))}">
                    <div class="trilho">${comunidades.map(item).join("")}<span class="trilho-copia" aria-hidden="true">${comunidades.map(item).join("")}</span></div>
                  </div>
                  <p class="comunidade-nome" aria-live="polite"></p>
                  <script>
                    // No celular não existe "passar o mouse": tocar num logo mostra
                    // o nome embaixo por alguns segundos e a faixa continua girando.
                    (function () {
                      var faixa = document.currentScript.parentNode.querySelector(".faixa-rolante");
                      var nome = document.currentScript.parentNode.querySelector(".comunidade-nome");
                      var timer;
                      faixa.addEventListener("click", function (e) {
                        var c = e.target.closest(".comunidade");
                        if (!c) return;
                        nome.textContent = c.getAttribute("title") || "";
                        nome.classList.add("visivel");
                        clearTimeout(timer);
                        timer = setTimeout(function () { nome.classList.remove("visivel"); }, 2500);
                      });
                    })();
                  </script>
                </div>`
              : `<div class="comunidades revelar">
                  <p class="comunidades-titulo"><span>Comunidades que usam o Ward</span></p>
                  <div class="comunidades-fixas escalonar">${comunidades.map(item).join("")}</div>
                </div>`
        }
      </div>
    </section>`;
}

export function landing(clientId, vitrine) {
  const patch = vitrine?.patch || VERSAO_ARTE;
  const noticias = Array.isArray(vitrine?.noticias) ? vitrine.noticias : [];

  // A build do dia vem pronta do cron (ver atualizarVitrineBuild). Sem ela
  // — OP.GG fora do ar —, a prévia usa um exemplo fixo e o bloco "ao
  // vivo" simplesmente não aparece, em vez de fingir que é dado real.
  const buildReal = vitrine?.build?.itens?.length ? vitrine.build : null;
  const build = buildReal ?? BUILD_EXEMPLO;
  const versaoIcones = buildReal ? patch : VERSAO_ARTE;

  const iconeItem = (id, tamanho) =>
    `<img src="${DDRAGON}/cdn/${escapar(versaoIcones)}/img/item/${Number(id)}.png" alt="" width="${tamanho}" height="${tamanho}" loading="lazy">`;

  const itensPrevia = build.itens.map((id) => iconeItem(id, 38)).join("");
  const tituloPrevia = `${build.campeao.nome}${build.rota ? ` · ${NOMES_ROTA[build.rota] ?? ""}` : ""} · Partida normal`;
  const rodapePrevia = buildReal
    ? `${porcentagem(buildReal.taxa)} de vitória em ${buildReal.jogos.toLocaleString("pt-BR")} partidas · dados OP.GG.`
    : "Itens, runas, feitiços e habilidades de quem mais ganha no BR.";

  // Cada função abre com a arte do dado de verdade que o bot acabou de ver. É
  // a diferença entre dizer "aviso patch novo" e provar qual patch está no ar.
  // Se o dado faltar na vitrine, o cartão sai sem a arte e continua inteiro.
  const destaque = noticias.find((n) => !n.patch);
  const notasPatch = noticias.find((n) => n.patch);
  const promocoes = (Array.isArray(vitrine?.promocoes) ? vitrine.promocoes : []).filter((s) => s.img);
  const skinsNovas = (Array.isArray(vitrine?.skins) ? vitrine.skins : []).filter((s) => s.arquivoCampeao);
  const video = vitrine?.video ?? null;
  const foto = (url, alt = "", estilo = "") =>
    `<img src="${escapar(url)}" alt="${escapar(alt)}" loading="lazy"${estilo ? ` style="${estilo}"` : ""}>`;
  // A CDN da Riot redimensiona pela URL: 720 px em vez da arte de 1920.
  const fotoRiot = (url) => foto(`${url}${url.includes("?") ? "&" : "?"}w=720&fm=webp&q=75`);
  const arteSkin = (img, skinId, titulo) =>
    foto(`${DDRAGON}/cdn/img/champion/loading/${img}_${Number(skinId) % 1000}.jpg`, titulo);
  const splash = (img, skinId = 0) => foto(`${DDRAGON}/cdn/img/champion/splash/${img}_${Number(skinId) % 1000}.jpg`);

  const funcao = (titulo, texto, arte, rotulo, extra = "") => `
        <article class="funcao">
          ${
            arte
              ? `<div class="funcao-arte${Array.isArray(arte) ? " tiras" : ""}">${Array.isArray(arte) ? arte.join("") : arte}
            <p class="rotulo-vivo">${escapar(rotulo)}</p>${extra}</div>`
              : ""
          }
          <div class="funcao-corpo">
            <h3>${titulo}</h3>
            <p>${texto}</p>
          </div>
        </article>`;
  const tiras = (lista) => (lista.length ? lista.slice(0, 4) : null);

  // O celular que sobe por cima da capa ao rolar, com avisos de verdade e
  // artes de skins dos lados. É enfeite: escondido de leitores de tela, e só
  // aparece com os efeitos ligados (efeitos.js). Sem patch na vitrine, não sai.
  const lados = [skinsNovas[0], promocoes[1], promocoes[2], skinsNovas[1]]
    .filter(Boolean)
    .map((s) => `<div class="caco">${arteSkin(s.img ?? s.arquivoCampeao, s.skinId, "")}</div>`)
    .join("");
  const avisoCelular = (hora, titulo, texto, arte) => `
          <div class="celular-msg"><img src="${ICONE}" alt="" width="36" height="36"><div>
            <p class="celular-nome">Ward<i>BOT</i><small>hoje às ${hora}</small></p>
            <div class="celular-embed"><b>${escapar(titulo)}</b>${texto}${arte}</div>
          </div></div>`;
  const subida = vitrine?.patch
    ? `
      <div class="subida" aria-hidden="true">
        ${lados}
        <div class="celular"><div class="celular-tela">
          <div class="celular-topo"><span>#</span>avisos-lol</div>${avisoCelular(
            "09:00",
            `Patch ${versaoPublica(patch)} no ar`,
            "Resumo oficial em português, com o link das notas completas.",
            notasPatch?.imagem ? fotoRiot(notasPatch.imagem) : ""
          )}${
            promocoes.length
              ? avisoCelular(
                  "12:00",
                  "Skins em promoção",
                  "As ofertas desta semana na loja.",
                  `<div class="celular-skins">${promocoes.slice(0, 4).map((s) => arteSkin(s.img, s.skinId, "")).join("")}</div>`
                )
              : ""
          }
        </div></div>
      </div>`
    : "";

  return `
    <style>${EFEITOS_CSS}</style>
    <div class="palco">
    <section class="heroi">
      <canvas class="particulas" id="particulas" aria-hidden="true" data-logo="${CAMINHO_DISCORD}"></canvas>
      <div class="heroi-arte" aria-hidden="true"></div>
      <div class="heroi-arte dir" aria-hidden="true"></div>
      <div class="heroi-aneis" aria-hidden="true"><i></i><i></i><i></i><i></i></div>
      <div class="heroi-dentro">
        <p class="sobrancelha">Bot de Discord · LoL e Wild Rift</p>
        <!-- O espaço antes de cada <br> é necessário: no celular o <br> some
             (display:none) e sem ele as palavras encostariam uma na outra. -->
        <h1>Fique por dentro do LoL, <br>direto no seu ${LOGO_DISCORD}</h1>
        <div class="ornamento"><i></i></div>
        <!-- As funções como selos: deixa claro, logo de cara, que tudo roda
             dentro do servidor, sem abrir outro site. -->
        <ul class="selos">
          <li><span class="ponto"></span>Patch e notícias</li>
          <li><span class="ponto"></span>Skins novas e em promoção</li>
          <li><span class="ponto"></span><code>/build</code> do meta</li>
        </ul>
        <div class="acoes">
          <a class="botao destaque" href="${convite(clientId)}">Adicionar ao Discord</a>
          <a class="botao vazado" href="#funcoes">Ver o que ele faz</a>
        </div>
      </div>
      <!-- O hero ocupa a tela inteira, então sem esta seta não fica claro
           que tem conteúdo embaixo. -->
      <a class="rolar" href="#funcoes" aria-label="Ver o que ele faz">
        <svg width="22" height="22" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" aria-hidden="true"><path d="M6 9l6 6 6-6"/></svg>
      </a>
    </section>
    ${subida}
    </div>

    <section class="faixa escura" id="funcoes">
      <div class="limite">
        <div class="titulo-secao revelar">
          <h2>Seis funções, zero esforço</h2>
          <div class="ornamento"><i></i></div>
        </div>
        <div class="funcoes escalonar">
          ${funcao(
            "Patch novo",
            "A versão e o resumo oficial em português, assim que a Riot publica, com link para as notas completas.",
            notasPatch?.imagem ? fotoRiot(notasPatch.imagem) : skinsNovas[0] ? splash(skinsNovas[0].arquivoCampeao, skinsNovas[0].skinId) : null,
            `No ar: ${versaoPublica(patch)}`
          )}
          ${funcao(
            "Notícias oficiais",
            "CBLOL, skins, atualizações e comunicados, direto do site oficial em português.",
            destaque?.imagem ? fotoRiot(destaque.imagem) : null,
            destaque?.titulo ?? ""
          )}
          ${funcao(
            "Skins em promoção",
            `Toda semana, com o preço cheio, o preço novo e até quando vale.<br>
             <a class="link-vivo" href="/promocoes">Ver todas as skins em promoção →</a>`,
            tiras(promocoes.map((s) => arteSkin(s.img, s.skinId, `${s.nome} · -${s.desconto}%`))),
            "Em promoção agora"
          )}
          ${funcao(
            "Skins novas",
            "Quando um patch traz skins novas, o Ward avisa no canal com a arte de cada uma.",
            tiras(skinsNovas.map((s) => arteSkin(s.arquivoCampeao, s.skinId, s.nome))),
            "Últimas que chegaram"
          )}
          ${funcao(
            "Vídeos do YouTube",
            "Trailer, cinemática ou clipe novo no canal oficial, pronto para assistir no Discord.",
            video?.id
              ? `<a href="https://www.youtube.com/watch?v=${escapar(video.id)}" target="_blank" rel="noopener" aria-label="${escapar(
                  `Assistir: ${video.titulo ?? "último vídeo"}`
                )}">${foto(`https://i.ytimg.com/vi/${video.id}/hqdefault.jpg`, "", "object-position:50% 50%")}</a>`
              : null,
            "Último vídeo"
          )}
          ${funcao(
            "Build do meta",
            `Digite <code>/build</code> e o campeão, ou <code>/build-aram</code>: itens, runas, feitiços e
             habilidades do meta (dados do OP.GG).`,
            buildReal
              ? `<a href="/build/${encodeURIComponent(buildReal.campeao.img)}" aria-label="${escapar(
                  `Ver a build de ${buildReal.campeao.nome}`
                )}">${splash(buildReal.campeao.img)}</a>`
              : null,
            `Build do dia: ${buildReal?.campeao.nome ?? ""}`,
            buildReal ? `<div class="itens-b">${buildReal.itens.slice(0, 4).map((id) => iconeItem(id, 36)).join("")}</div>` : ""
          )}
        </div>
      </div>
    </section>

    <section class="faixa faixa-wr">
      <div class="limite">
        <article class="moldura wr-inicial revelar" style="--arte:url(${DDRAGON}/cdn/img/champion/splash/Jinx_0.jpg)">
          <h2>O Ward também tem para o Wild Rift</h2>
          <p>Joga no celular? Além do LoL do PC, o Ward também avisa tudo do Wild Rift no canal que você escolher:</p>
          <ul class="wr-lista" data-sobe="0.4">
            <li><b>Patch novo</b>O que mudou no jogo</li>
            <li><b>Novidades</b>Campeões, eventos e comunicados</li>
            <li><b>Skins novas</b>Como cada uma fica no jogo</li>
            <li><b>Vídeos</b>Os lançamentos do canal oficial</li>
            <li><b>Builds</b>Itens e runas, normal e ARAM</li>
          </ul>
          <div class="acoes">
            <a class="botao destaque" href="/convidar">Adicionar ao Discord</a>
            <a class="botao vazado" href="/wild-rift">Ver builds do Wild Rift</a>
          </div>
          <p class="wr-nota">Já tem o Ward? Ligue no painel, na aba Wild Rift.</p>
        </article>
      </div>
    </section>

    <section class="faixa">
      <div class="limite dupla">
        <div>
          <div class="titulo-secao revelar">
            <h2>Comandos no Discord</h2>
            <div class="ornamento"><i></i></div>
          </div>
        <div class="comandos escalonar">
          <div class="comando"><code>/patch</code><span>o patch atual</span></div>
          <div class="comando"><code>/build</code><span>a build do meta de um campeão</span></div>
          <div class="comando"><code>/build-aram</code><span>a build do meta no ARAM</span></div>
          <div class="comando"><code>/counter</code><span>contra quem o campeão vai bem ou mal</span></div>
          <div class="comando"><code>/wr-build</code><span>a build no Wild Rift (ligue no painel)</span></div>
          <div class="comando"><code>/dashboard</code><span>o link de configuração</span></div>
        </div>
        <p><a href="/comandos">Ver todos os comandos e a ajuda →</a></p>
        </div>
        <div class="previa revelar">
          <div class="previa-barra">
            <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" aria-hidden="true"><path d="M4 9h16M4 15h16M10 3L8 21M16 3l-2 18"/></svg>
            avisos-lol
          </div>
          <div class="previa-msg">
            <img class="previa-avatar" src="${ICONE}" alt="" width="38" height="38">
            <div>
              <p class="previa-nome">Ward <span class="previa-tag">BOT</span><span class="previa-hora">hoje às 09:00</span></p>
              <p class="previa-comando">usou <code>/build ${escapar(build.campeao.nome)}</code></p>
              <div class="previa-embed">
                <strong>${escapar(tituloPrevia)}</strong>
                <p class="previa-rotulo">Build principal + botas</p>
                <div class="previa-campeoes">${itensPrevia}</div>
                <p class="previa-rodape">${escapar(rodapePrevia)}</p>
              </div>
            </div>
          </div>
        </div>
      </div>
    </section>

    <section class="faixa">
      <div class="limite centro revelar">
        <h2>Configuração sem código</h2>
        <div class="ornamento"><i></i></div>
        <p class="aviso" style="max-width:520px;margin:0 auto 26px">Adicione o Ward ao
        seu servidor, entre no painel com sua conta do Discord e escolha em qual canal
        cada aviso deve chegar. Leva menos de um minuto.</p>
        <div class="acoes">
          <a class="botao destaque" href="${convite(clientId)}">Adicionar ao seu servidor</a>
        </div>
      </div>
    </section>

    ${secaoNumeros(vitrine)}

    ${rodape()}
    <script>${EFEITOS_JS}</script>
  `;
}


export function precisaLogar() {
  return `
    <div class="centro">
      <h1>Precisa entrar primeiro</h1>
      <div class="ornamento"><i></i></div>
      <p class="aviso">Entre com sua conta do Discord para ver os servidores que você administra.</p>
      <p><a class="botao" href="/login">Entrar com Discord</a></p>
    </div>
  `;
}

export function listaServidores(servidores, clientId, ehDono) {
  const itens = servidores.length
    ? servidores
        .map(
          (s) =>
            `<div class="cartao">${
              s.icon
                ? `<img class="servidor-icone" src="https://cdn.discordapp.com/icons/${escapar(s.id)}/${escapar(s.icon)}.png?size=128" alt="" width="64" height="64" loading="lazy">`
                : ""
            }<h3>${escapar(s.name)}</h3><a class="botao discreto" href="/dashboard/${s.id}">Configurar</a></div>`
        )
        .join("")
    : `<div class="cartao centro"><p>O Ward ainda não está em nenhum servidor que você administra.</p>
       <p><a class="botao" href="${convite(clientId)}">Adicionar ao Discord</a></p></div>`;

  // O link do painel de uso só aparece para a conta dona do bot.
  const linkUso = ehDono
    ? `<p class="centro"><a class="botao vazado discreto" href="/admin/uso">Painel de uso</a></p>`
    : "";

  return `
    <div class="centro">
      <h1>Seus servidores</h1>
      <div class="ornamento"><i></i></div>
    </div>
    ${servidores.length ? `<div class="lista-servidores">${itens}</div>` : itens}
    <p class="centro"><a class="botao vazado discreto" href="${convite(clientId)}">Adicionar em outro servidor</a></p>
    ${linkUso}
  `;
}

const MENSAGENS_STATUS = {
  patch: "✓ Patch postado no canal!",
  promocoes: "✓ Promoções postadas no canal!",
  youtube: "✓ Último vídeo postado no canal!",
  pbe: "✓ Últimos spoilers postados no canal!",
  wildrift: "✓ Última novidade do site do Wild Rift postada no canal!",
  wrpatch: "✓ Patch do Wild Rift postado no canal!",
  wrvideos: "✓ Último vídeo do Wild Rift postado no canal!",
  wrskins: "✓ Última skin do Wild Rift postada no canal!",
  wrsocial: "✓ Última novidade do Wild Rift postada no canal!",
  sem_canal: "Escolhe um canal antes de postar.",
  erro: "Não consegui postar agora — tenta de novo em instantes.",
  noticia: "✓ Notícia postada no canal!",
  sem_noticia: "Escolhe uma notícia da lista antes de postar.",
  sem_permissao: "Não consegui escrever nesse canal — confere se o Ward tem permissão de ver o canal e enviar mensagens nele.",
};

// O que fica gravado no banco é o erro cru da Discord ("... -> 403 {...}").
// Aqui vira uma frase que o dono do servidor entende, dizendo o que ele pode
// fazer. Antes disso a falha era só console.log e ninguém ficava sabendo.
function explicarFalha(mensagem) {
  const texto = String(mensagem ?? "");
  if (/50001|50013|-> 403\b/.test(texto)) {
    return "o Ward não tem permissão nesse canal — confere se ele consegue ver o canal e enviar mensagem nele";
  }
  if (/-> 404\b/.test(texto)) return "o canal escolhido não existe mais — é só escolher outro aqui embaixo";
  if (/-> 400\b/.test(texto)) return "o Discord recusou o conteúdo da mensagem";
  if (/RIOT_API_KEY/.test(texto) || /Riot API.*-> (401|403)\b/.test(texto)) {
    return "a Riot recusou a chave da API — confira o RIOT_API_KEY do Worker";
  }
  if (/Riot API.*-> 429\b/.test(texto)) return "a Riot pediu para o bot ir mais devagar (limite da chave)";
  if (/-> 401\b/.test(texto)) {
    return "o Discord recusou o token do bot — o DISCORD_TOKEN do Worker precisa ser trocado por um válido";
  }
  if (/-> 429\b/.test(texto)) return "o Discord pediu para o bot ir mais devagar";
  return "o envio falhou";
}

// O banco grava em UTC (datetime('now')); mostra no fuso de quem lê o painel.
function quandoFalhou(quando) {
  if (!quando) return "";
  // Chegam dois formatos: o do SQLite ("2026-10-21 20:15:00", sempre UTC, sem
  // marca de fuso) e o ISO completo do JS, que já traz o Z. Só o primeiro
  // precisa que a gente diga que é UTC.
  const bruto = String(quando);
  const temFuso = /[Zz]|[+-]\d{2}:?\d{2}$/.test(bruto);
  const data = new Date(temFuso ? bruto : `${bruto.replace(" ", "T")}Z`);
  if (isNaN(data.getTime())) return "";
  return data.toLocaleString("pt-BR", {
    day: "2-digit",
    month: "2-digit",
    hour: "2-digit",
    minute: "2-digit",
    timeZone: "America/Sao_Paulo",
  });
}

// Os avisos de um servidor que estão com erro gravado, na ordem em que
// aparecem no painel. Devolve [] quando está tudo certo.
function falhasDe(config) {
  return [
    ["Patch", config?.patch_last_error, config?.patch_last_error_at],
    ["Notícias", config?.news_last_error, config?.news_last_error_at],
    ["Promoções", config?.sale_last_error, config?.sale_last_error_at],
    ["Skins novas", config?.skins_last_error, config?.skins_last_error_at],
    ["YouTube", config?.youtube_last_error, config?.youtube_last_error_at],
    ["Spoilers", config?.pbe_last_error, config?.pbe_last_error_at],
    ["Wild Rift · Novidades", config?.wildrift_last_error, config?.wildrift_last_error_at],
    ["Wild Rift · Patch", config?.wrpatch_last_error, config?.wrpatch_last_error_at],
    ["Wild Rift · Vídeos", config?.wrvideos_last_error, config?.wrvideos_last_error_at],
    ["Wild Rift · Skins", config?.wrskins_last_error, config?.wrskins_last_error_at],
    ["Wild Rift · YouTube", config?.wrsocial_last_error, config?.wrsocial_last_error_at],
  ].filter(([, erro]) => erro);
}

function avisoDeFalha(mensagem, quando) {
  if (!mensagem) return "";
  const data = quandoFalhou(quando);
  return `<p class="banner atencao">Último envio falhou${data ? ` (${data})` : ""}: ${escapar(explicarFalha(mensagem))}.</p>`;
}

const STATUS_DE_ATENCAO = new Set([
  "sem_canal",
  "sem_noticia",
  "erro",
  "sem_permissao",
]);

// A Riot exige URLs públicas de política de privacidade e termos de uso pra
// aprovar a API key. O conteúdo abaixo descreve exatamente o que o bot faz
// hoje — se as funções mudarem, estas páginas têm que mudar junto.
const AVISO_RIOT = RODAPE_LEGAL;

export function paginaPrivacidade() {
  return `
    <a class="voltar" href="/">← início</a>
    <h1>Política de privacidade</h1>
    <p class="aviso">Atualizada em 27 de dezembro de 2026.</p>

    <div class="cartao">
      <h2>O que o Ward guarda</h2>
      <p>Só o necessário pra saber onde postar:</p>
      <ul>
        <li>o identificador do servidor do Discord onde o bot foi adicionado;</li>
        <li>o identificador do canal escolhido para cada aviso;</li>
        <li>se cada aviso está ligado ou desligado, e o horário diário escolhido;</li>
        <li>a data do último aviso enviado, pra não repetir no mesmo dia;</li>
        <li>a última versão de patch e quais notícias já foram anunciadas,
        para não repetir;</li>
        <li>o nome do servidor. O nome e o ícone de até 12 servidores também
        aparecem na página inicial do site; para tirar o seu, peça no servidor
        de suporte;</li>
        <li>quem ligou, desligou ou mudou um aviso (nome e identificador do
        Discord, o que mudou e quando), pelo site ou pelo <code>/avisos</code>;</li>
        <li>quantas vezes cada comando foi usado em cada servidor — só o
        número total, sem registrar quem executou.</li>
      </ul>
    </div>

    <div class="cartao">
      <h2>O que o Ward não guarda</h2>
      <ul>
        <li>não lê nem armazena mensagens dos servidores;</li>
        <li>não guarda e-mail, telefone, endereço nem dados de pagamento;</li>
        <li>não guarda conta da Riot, nome de invocador nem histórico de
        partidas de ninguém (ver "Estatísticas de build" abaixo);</li>
        <li>não usa nada disso para publicidade e não vende dado nenhum.</li>
      </ul>
    </div>

    <div class="cartao">
      <h2>Mensagens no privado do Ward</h2>
      <p>Se você conversa com o Ward no privado (por exemplo, respondendo a uma
      mensagem que ele mandou), a equipe do Ward pode ler e responder. O Ward
      guarda o texto, os anexos enviados e o seu nome e avatar do Discord, só para
      manter o histórico da conversa. As mensagens são apagadas depois de 180
      dias, ou antes, se você pedir no servidor de suporte.</p>
    </div>

    <div class="cartao">
      <h2>Login no painel</h2>
      <p>Ao entrar com o Discord, o Ward pede só duas permissões de leitura:
      seu nome de usuário e a lista de servidores em que você está. Essas
      informações ficam num cookie assinado no seu próprio navegador, válido
      por 7 dias, e servem apenas para mostrar quais servidores você
      administra. Sair da conta ou limpar os cookies apaga tudo isso. A lista de
      servidores não vai para o banco de dados; seu nome e identificador só vão
      se você mudar algum aviso, para registrar quem mudou.</p>
    </div>

    <div class="cartao">
      <h2>Contagem de visitas ao site</h2>
      <p>O site conta quantas pessoas diferentes o visitam, quais páginas elas
      abrem, por qual site ou link chegaram (por exemplo, Google ou um link
      divulgado) e se clicaram em adicionar o Ward. Para não contar a mesma
      pessoa duas vezes, guarda um código embaralhado feito a partir do
      endereço de internet (IP) — o código não permite descobrir o IP, a conta
      nem nada de quem visitou, e o IP em si não é guardado. O código é
      apagado depois de 90 dias sem a pessoa voltar ao site. Não há cookies de
      rastreamento. A Cloudflare, que hospeda o site, também mede a velocidade
      das páginas no navegador, sem cookies.</p>
    </div>

    <div class="cartao">
      <h2>Estatísticas de build</h2>
      <p>As builds do comando <code>/build</code> vêm das estatísticas públicas
      agregadas do OP.GG (taxas de vitória e escolhas mais comuns por campeão).
      O Ward guarda só esse resultado agregado, por algumas horas, para responder
      mais rápido. Nenhum dado de jogador é consultado nem armazenado.</p>
    </div>

    <div class="cartao">
      <h2>Serviços usados</h2>
      <ul>
        <li><strong>Discord</strong>: para entrar no painel e enviar as mensagens;</li>
        <li><strong>Riot Games (Data Dragon)</strong>: versão do jogo, nomes e ícones;</li>
        <li><strong>OP.GG</strong>: estatísticas de build e skins em promoção na loja;</li>
        <li><strong>WR-META</strong> e <strong>Wild Rift Tools</strong>: builds do Wild Rift;</li>
        <li><strong>YouTube</strong>: vídeos novos do canal oficial do League of Legends;</li>
        <li><strong>CommunityDragon</strong>: arquivos do PBE (servidor de testes), para o aviso de spoilers (novidades do PBE);</li>
        <li><strong>leagueoflegends.com</strong>: resumo das notas do patch e as notícias oficiais em português;</li>
        <li><strong>Cloudflare</strong>: hospedagem, banco de dados, medição de velocidade do site e tradução do resumo do patch.</li>
      </ul>
    </div>

    <div class="cartao">
      <h2>Apagar os dados</h2>
      <p>Basta remover o Ward do servidor: a configuração daquele servidor
      deixa de ser usada. Para apagar o registro na hora, peça pelo canal de
      contato do servidor onde você usa o bot.</p>
    </div>

    <p class="aviso">${AVISO_RIOT}</p>
  `;
}

export function paginaTermos() {
  return `
    <a class="voltar" href="/">← início</a>
    <h1>Termos de uso</h1>
    <p class="aviso">Atualizados em 27 de dezembro de 2026.</p>

    <div class="cartao">
      <h2>O que é</h2>
      <p>O Ward é um bot gratuito e sem fins lucrativos para servidores do
      Discord. Ele avisa quando sai um patch novo de League of Legends ou de
      Wild Rift, posta notícias, vídeos e skins e mostra a build do meta de cada
      campeão nos dois jogos.
      As builds são estatística de partidas reais e servem como sugestão, não
      como garantia de vitória.</p>
    </div>

    <div class="cartao">
      <h2>Como usar</h2>
      <p>Qualquer pessoa com permissão de gerenciar um servidor pode adicionar
      o Ward e escolher os canais. Quem adiciona é responsável por usá-lo
      dentro dos Termos de Serviço do Discord e das leis aplicáveis.</p>
    </div>

    <div class="cartao">
      <h2>Sem garantias</h2>
      <p>O serviço é oferecido "como está", sem garantia de funcionamento
      contínuo. Os dados vêm de serviços de terceiros (como Discord, Riot Games,
      OP.GG, WR-META, Wild Rift Tools, YouTube e CommunityDragon; a lista está na
      <a href="/privacidade">política de privacidade</a>) e podem falhar, atrasar ou mudar de formato sem aviso — quando isso
      acontece, o bot deixa de postar até que seja corrigido. O bot pode ficar
      indisponível ou ser desativado a qualquer momento.</p>
    </div>

    <div class="cartao">
      <h2>Conteúdo do jogo</h2>
      <p>Nomes, imagens e dados de League of Legends e de Wild Rift pertencem à
      Riot Games. O Ward apenas exibe informações públicas, dos serviços oficiais
      da Riot e dos sites citados acima, sem cobrar por elas.</p>
    </div>

    <p class="aviso">${AVISO_RIOT}</p>
  `;
}

// ---------- painel de uso (/admin/uso) ----------
//
// Gráficos feitos aqui mesmo, em SVG/HTML, sem biblioteca: colunas por dia,
// linha de crescimento, barras horizontais e números com minigráfico. Regras
// seguidas: marcas finas com ponta arredondada, uma escala só por gráfico,
// grade discreta, texto sempre na cor de texto (a cor é só da marca), e
// detalhe de cada ponto ao passar o mouse (data-dica — ver o script no fim
// da página). As duas cores de série (--serie-1, --serie-2) foram validadas
// para daltonismo nos dois temas.

const fmt = (v) => Number(v ?? 0).toLocaleString("pt-BR");
const dataCurtaPainel = (d) => `${d.slice(8, 10)}/${d.slice(5, 7)}`;
const diasAtras = (iso) => Math.max(0, Math.floor((Date.now() - new Date(iso).getTime()) / 86400000));
const idade = (iso) => {
  const d = diasAtras(iso);
  if (d < 1) return "hoje";
  if (d < 60) return `há ${d} dia${d === 1 ? "" : "s"}`;
  if (d < 730) return `há ${Math.round(d / 30)} meses`;
  return `há ${Math.round(d / 365)} anos`;
};

function ultimosDias(hoje, n) {
  const base = new Date(`${hoje}T12:00:00Z`).getTime();
  return Array.from({ length: n }, (_, i) => new Date(base - (n - 1 - i) * 86400000).toISOString().slice(0, 10));
}

// Teto "redondo" para a escala: 1, 2, 5 × 10^k.
function tetoRedondo(v) {
  if (v <= 4) return 4;
  const p = 10 ** Math.floor(Math.log10(v));
  return [1, 2, 2.5, 5, 10].map((m) => m * p).find((t) => t >= v);
}

const LARG = 600;
const ALT = 190;
const M = { esq: 34, dir: 10, topo: 12, base: 24 };

// Barra com ponta arredondada (4px) em cima e reta na base.
function caminhoColuna(x, y, l, a, arredondar) {
  if (a <= 0) return "";
  const r = arredondar ? Math.min(4, l / 2, a) : 0;
  return `M${x},${y + a}V${y + r}Q${x},${y} ${x + r},${y}H${x + l - r}Q${x + l},${y} ${x + l},${y + r}V${y + a}Z`;
}

function eixoY(teto, alturaPlot) {
  return [0, teto / 2, teto]
    .map((v) => {
      const y = M.topo + alturaPlot - (v / teto) * alturaPlot;
      return `<line class="grade" x1="${M.esq}" x2="${LARG - M.dir}" y1="${y}" y2="${y}"/>
        <text class="eixo" x="${M.esq - 6}" y="${y + 4}" text-anchor="end">${fmt(Math.round(v))}</text>`;
    })
    .join("");
}

function eixoX(dias, posX) {
  return dias
    .map((d, i) =>
      i % 7 === 6 || i === dias.length - 1
        ? `<text class="eixo" x="${posX(i)}" y="${ALT - 6}" text-anchor="middle">${dataCurtaPainel(d)}</text>`
        : ""
    )
    .join("");
}

// Colunas por dia, empilhadas quando há mais de uma série. `pontos`:
// [{ dia, partes: [v1, v2...] }]; `series`: [{ nome, classe }].
function graficoColunas(dias, pontos, series, unidade) {
  const porDia = new Map(pontos.map((p) => [p.dia, p.partes]));
  const totais = dias.map((d) => (porDia.get(d) ?? []).reduce((a, b) => a + (b ?? 0), 0));
  const teto = tetoRedondo(Math.max(...totais, 0));
  const larguraPlot = LARG - M.esq - M.dir;
  const alturaPlot = ALT - M.topo - M.base;
  const faixa = larguraPlot / dias.length;
  const largura = Math.min(14, faixa * 0.62);
  const posX = (i) => M.esq + faixa * i + faixa / 2;

  const colunas = dias
    .map((d, i) => {
      const partes = porDia.get(d) ?? [];
      let topo = M.topo + alturaPlot;
      const ultimaComValor = partes.reduce((u, v, k) => (v > 0 ? k : u), -1);
      const segmentos = partes
        .map((v, k) => {
          if (!v) return "";
          const a = (v / teto) * alturaPlot;
          topo -= a;
          // 2px de folga entre segmentos empilhados.
          const altura = k < ultimaComValor ? Math.max(0, a - 2) : a;
          return `<path class="${series[k].classe}" d="${caminhoColuna(posX(i) - largura / 2, topo, largura, altura, k === ultimaComValor)}"/>`;
        })
        .join("");
      const dica = `${dataCurtaPainel(d)} · ${series
        .map((s, k) => `${s.nome}: ${fmt(partes[k] ?? 0)}`)
        .join(" · ")}${series.length > 1 ? ` · total ${fmt(totais[i])}` : ""}`;
      return `<g class="alvo" data-dica="${escapar(dica)}">
          <rect class="area-alvo" x="${M.esq + faixa * i}" y="${M.topo}" width="${faixa}" height="${alturaPlot}"/>
          ${segmentos}
        </g>`;
    })
    .join("");

  const total = totais.reduce((a, b) => a + b, 0);
  return `<svg class="grafico-svg" viewBox="0 0 ${LARG} ${ALT}" role="img" aria-label="${escapar(unidade)} por dia, ${fmt(total)} no período">
      ${eixoY(teto, alturaPlot)}${colunas}${eixoX(dias, posX)}
    </svg>`;
}

// Linha de um valor ao longo dos dias (área bem clara por baixo, ponto e
// rótulo só no último dia).
function graficoLinha(dias, valores, nome) {
  const porDia = new Map(valores.map((p) => [p.dia, p.v]));
  // Dia sem retrato repete o anterior (o retrato é diário, mas pode falhar).
  let anterior = null;
  const serie = dias.map((d) => (porDia.has(d) ? (anterior = porDia.get(d)) : anterior));
  const conhecidos = serie.filter((v) => v !== null);
  if (!conhecidos.length) return `<p class="fraco">Ainda sem dados.</p>`;
  const minimo = Math.min(...conhecidos);
  const base = Math.max(0, Math.floor(minimo * 0.8));
  const teto = base + tetoRedondo(Math.max(...conhecidos) - base);
  const larguraPlot = LARG - M.esq - M.dir;
  const alturaPlot = ALT - M.topo - M.base;
  const faixa = larguraPlot / dias.length;
  const posX = (i) => M.esq + faixa * i + faixa / 2;
  const posY = (v) => M.topo + alturaPlot - ((v - base) / (teto - base)) * alturaPlot;

  const pts = serie.map((v, i) => (v === null ? null : [posX(i), posY(v)])).filter(Boolean);
  const linha = pts.map(([x, y], i) => `${i ? "L" : "M"}${x.toFixed(1)},${y.toFixed(1)}`).join("");
  const area = `${linha}L${pts[pts.length - 1][0]},${M.topo + alturaPlot}L${pts[0][0]},${M.topo + alturaPlot}Z`;
  const [ux, uy] = pts[pts.length - 1];
  const ultimo = conhecidos[conhecidos.length - 1];

  const grade = [base, (base + teto) / 2, teto]
    .map((v) => {
      const y = posY(v);
      return `<line class="grade" x1="${M.esq}" x2="${LARG - M.dir}" y1="${y}" y2="${y}"/>
        <text class="eixo" x="${M.esq - 6}" y="${y + 4}" text-anchor="end">${fmt(Math.round(v))}</text>`;
    })
    .join("");
  const alvos = dias
    .map((d, i) =>
      serie[i] === null
        ? ""
        : `<g class="alvo" data-dica="${escapar(`${dataCurtaPainel(d)} · ${nome}: ${fmt(serie[i])}`)}">
            <rect class="area-alvo" x="${M.esq + faixa * i}" y="${M.topo}" width="${faixa}" height="${alturaPlot}"/>
            <circle class="ponto-hover" cx="${posX(i)}" cy="${posY(serie[i])}" r="4"/>
          </g>`
    )
    .join("");

  return `<svg class="grafico-svg" viewBox="0 0 ${LARG} ${ALT}" role="img" aria-label="${escapar(nome)}: ${fmt(ultimo)} hoje">
      ${grade}
      <path class="area-serie-1" d="${area}"/>
      <path class="linha-serie-1" d="${linha}"/>
      ${alvos}
      <circle class="ponto-fim" cx="${ux}" cy="${uy}" r="4.5"/>
      <text class="rotulo-fim" x="${Math.min(ux, LARG - M.dir - 4)}" y="${uy - 10}" text-anchor="end">${fmt(ultimo)}</text>
      ${eixoX(dias, posX)}
    </svg>`;
}

// Barras horizontais com o valor na ponta. itens: [{ rotulo, valor, extra }].
function barrasHorizontais(itens, vazio) {
  if (!itens.length) return `<p class="fraco">${vazio}</p>`;
  const maior = Math.max(...itens.map((i) => i.valor), 1);
  return `<div class="barras-h">${itens
    .map(
      (i) => `<div class="barra-h alvo" data-dica="${escapar(`${i.rotuloTexto ?? i.rotulo}: ${fmt(i.valor)}${i.extraTexto ? ` · ${i.extraTexto}` : ""}`)}">
        <span class="barra-h-rotulo">${i.rotulo}</span>
        <span class="barra-h-trilho"><i style="width:${Math.max(2, (i.valor / maior) * 100)}%"></i></span>
        <span class="barra-h-valor">${fmt(i.valor)}${i.extra ? ` <small>${i.extra}</small>` : ""}</span>
      </div>`
    )
    .join("")}</div>`;
}

// Número grande com a variação da semana e um minigráfico dos últimos dias.
function numeroDestaque(rotulo, valor, { variacao = null, periodo = "vs. 7 dias atrás", serie = [], detalhe = "" } = {}) {
  let mini = "";
  if (serie.length > 1) {
    const max = Math.max(...serie, 1);
    const min = Math.min(...serie, 0);
    const pts = serie
      .map((v, i) => `${((i / (serie.length - 1)) * 100).toFixed(1)},${(26 - ((v - min) / (max - min || 1)) * 22).toFixed(1)}`)
      .join(" ");
    mini = `<svg class="mini" viewBox="0 0 100 28" preserveAspectRatio="none" aria-hidden="true"><polyline points="${pts}"/></svg>`;
  }
  const delta =
    variacao === null
      ? ""
      : `<span class="delta ${variacao > 0 ? "sobe" : variacao < 0 ? "desce" : "fraco"}">${
          variacao > 0 ? "▲ +" : variacao < 0 ? "▼ " : "= "
        }${fmt(variacao)} <small>${periodo}</small></span>`;
  return `<div class="kpi">
      <span class="kpi-rotulo">${rotulo}</span>
      <strong class="kpi-valor">${valor}</strong>
      ${delta}
      ${detalhe ? `<span class="kpi-detalhe">${detalhe}</span>` : ""}
      ${mini}
    </div>`;
}

// Instalações dos últimos 30 dias: de onde vieram (etiqueta do link, canal
// do site ou "fora do site" — botão da lista de bots, perfil do bot no
// Discord) e quais servidores entraram e saíram.
// "criado" vem do SQLite em UTC ("2026-12-09 22:45:04"): mostra dia e hora de Brasília.
// Um formatador só: criar um por mensagem custa caro, e o chat se atualiza a
// cada 10 s (o plano free dá 10 ms de CPU por pedido).
const FORMATO_QUANDO = new Intl.DateTimeFormat("pt-BR", { timeZone: "America/Sao_Paulo", day: "2-digit", month: "2-digit", hour: "2-digit", minute: "2-digit" });
function quandoBrasil(iso) {
  const d = new Date(String(iso).replace(" ", "T") + (/[zZ]|[+-]\d\d:?\d\d$/.test(String(iso)) ? "" : "Z"));
  if (isNaN(d)) return dataCurtaPainel(String(iso).slice(0, 10));
  return FORMATO_QUANDO.format(d).replace(",", " ·");
}

// Quem ligou, desligou ou trocou o canal de algum aviso (pelo site ou pelo /avisos).
const NOMES_AVISO = { patch: "Patch", news: "Notícias", sale: "Promoções", skins: "Skins novas", youtube: "Vídeos", pbe: "Spoilers", wildrift: "Wild Rift · Novidades", wrpatch: "Wild Rift · Patch", wrvideos: "Wild Rift · Vídeos", wrskins: "Wild Rift · Skins", wrsocial: "Wild Rift · Novidades", wrcomandos: "Wild Rift · Comandos" };
export function cartaoMudancasAvisos(lista = [], servidores, periodo, nomesVistos = new Map()) {
  const nomes = new Map(servidores.map((g) => [g.id, g.name]));
  const ligaram = lista.filter((m) => m.acao === "ligou").length;
  const desligaram = lista.filter((m) => m.acao === "desligou").length;
  const acao = { ligou: "✅ Ligou", desligou: "➖ Desligou", canal: "🔁 Trocou o canal de", ajuste: "🎨 Mudou o layout de" };
  const ajustes = lista.filter((m) => m.acao === "ajuste").length;
  const linhas = lista
    .slice(0, 40)
    .map((m) => {
      const servidor = nomes.get(m.guild_id) ?? nomesVistos.get(m.guild_id) ?? "servidor de onde o Ward saiu";
      const pessoa = m.usuario_id
        ? `<a href="https://discord.com/users/${escapar(m.usuario_id)}" target="_blank" rel="noopener">${escapar(m.usuario_nome ?? m.usuario_id)}</a>`
        : "—";
      return `<tr><td>${quandoBrasil(m.criado)}</td><td><a href="#s${escapar(m.guild_id)}">${escapar(servidor)}</a></td><td>${pessoa}</td><td>${
        acao[m.acao] ?? escapar(m.acao)
      } <strong>${escapar(NOMES_AVISO[m.aviso] ?? m.aviso)}</strong>${
        m.acao === "ajuste" && m.detalhe ? `<br><span class="fraco">${escapar(m.detalhe)}</span>` : ""
      } <span class="fraco">${m.origem === "discord" ? "pelo /avisos" : "pelo site"}</span></td></tr>`;
    })
    .join("");
  return `
      <div class="cartao">
        <h2>Quem mexeu nos avisos</h2>
        <p class="fraco">${escapar(periodo.rotulo)}: <strong>${fmt(ligaram)}</strong> aviso${ligaram === 1 ? "" : "s"} ligado${ligaram === 1 ? "" : "s"}
        e <strong>${fmt(desligaram)}</strong> desligado${desligaram === 1 ? "" : "s"}${
          ajustes ? `, e <strong>${fmt(ajustes)}</strong> mudança${ajustes === 1 ? "" : "s"} de layout` : ""
        }. O registro começou em 10/12; antes disso não se guardava quem mudou.</p>
        ${
          linhas
            ? `<table class="tabela-estat colunas" style="margin-top:14px"><tr><th>Quando</th><th>Servidor</th><th>Quem</th><th>O que</th></tr>${linhas}</table>`
            : `<p class="fraco">Ninguém mexeu nos avisos nesse período.</p>`
        }
      </div>`;
}

function cartaoInstalacoes(dados, servidores, info, periodo = { chave: "mes", rotulo: "Últimos 30 dias" }, extra = {}) {
  const lista = dados?.lista ?? [];
  const saidas = dados?.saidas ?? [];
  const nomes = new Map(servidores.map((g) => [g.id, g.name]));
  const porOrigem = new Map();
  for (const l of lista) porOrigem.set(l.origem, (porOrigem.get(l.origem) ?? 0) + 1);
  const barras = barrasHorizontais(
    [...porOrigem.entries()]
      .sort((a, b) => b[1] - a[1])
      .map(([o, v]) => ({ rotulo: escapar(o), rotuloTexto: o, valor: v })),
    "Nenhuma instalação registrada ainda — a contagem começou em 01/12/2026."
  );
  // "criado" vem do SQLite em UTC ("2026-12-09 22:45:04"): mostra dia e hora de Brasília.
  const quando = quandoBrasil;
  const nomeDe = (id) =>
    escapar(nomes.get(id) ?? (extra.nomesVistos?.get(id) ? `${extra.nomesVistos.get(id)} (o Ward saiu)` : "servidor de onde o Ward saiu"));
  const inicioLista = extra.inicios?.instalacoes;
  const aviso =
    periodo.chave === "tudo" && inicioLista
      ? ` A lista de entradas começou em <strong>${dataCurtaPainel(inicioLista)}</strong>${
          extra.servidoresAntes != null ? `, quando o Ward já estava em ${fmt(extra.servidoresAntes)} servidores` : ""
        }: quem entrou antes disso não aparece aqui.`
      : "";
  const linhas = lista
    .slice(0, periodo.chave === "tudo" ? 30 : 15)
    .map(
      (l) => `<tr><td>${quando(l.criado)}</td><td><a href="#s${escapar(l.guild_id)}">${nomeDe(l.guild_id)}</a></td><td>${escapar(l.origem)}</td></tr>`
    )
    .join("");
  return `
      <div class="cartao">
        <h2>Instalações</h2>
        <p class="fraco">${escapar(periodo.rotulo)}: <strong>${fmt(lista.length)}</strong> entrada${lista.length === 1 ? "" : "s"}
        e <strong>${fmt(saidas.length)}</strong> saída${saidas.length === 1 ? "" : "s"}. Para saber de onde veio quem adiciona pelas listas de bots,
        use nelas o link <code>wardbot.com.br/convidar?ref=nome-da-lista</code>.${aviso}</p>
        ${barras}
        ${linhas ? `<table class="tabela-estat colunas" style="margin-top:14px"><tr><th>Quando</th><th>Servidor</th><th>Origem</th></tr>${linhas}</table>` : ""}
      </div>`;
}

// Os servidores que mais usaram comandos no período (o painel do site e o
// marcador de limite não contam), com o de hoje ao lado.
function cartaoMaisUsam(porServidor, usoRecente, servidores, periodo, nomesVistos = new Map()) {
  const nomes = new Map(servidores.map((g) => [g.id, g.name]));
  const itens = [...porServidor.entries()]
    .filter(([, total]) => total > 0)
    .sort((a, b) => b[1] - a[1])
    .slice(0, 10)
    .map(([id, total]) => {
      const nome = nomes.get(id) ?? (nomesVistos.get(id) ? `${nomesVistos.get(id)} (o Ward saiu)` : "servidor de onde o Ward saiu antes de 10/12");
      const hoje = usoRecente.get(id)?.hoje ?? 0;
      return {
        rotulo: `<a href="#s${escapar(id)}">${escapar(nome)}</a>`,
        rotuloTexto: nome,
        valor: total,
        extra: hoje && periodo.chave !== "hoje" ? `${fmt(hoje)} hoje` : "",
        extraTexto: `${fmt(hoje)} hoje`,
      };
    });
  return `
      <div class="cartao">
        <h2>Quem mais usa os comandos</h2>
        <p class="fraco">Os servidores com mais comandos · <strong>${escapar(periodo.rotulo.toLowerCase())}</strong>. Clique no nome para ver o servidor na lista.</p>
        ${barrasHorizontais(itens, "Nenhum comando nesse período.")}
      </div>`;
}

// Sinais de servidor que vale olhar de perto (bot, conta falsa, teste).
function sinaisDoServidor(g, info) {
  const sinais = [];
  if (info?.criado && diasAtras(info.criado) < 7) sinais.push("servidor criado há menos de 7 dias");
  if (info?.dono?.criado && diasAtras(info.dono.criado) < 30) sinais.push("dono com conta de menos de 30 dias");
  if (info?.dono?.bot) sinais.push("o dono é um bot");
  const membros = info?.membros ?? g.approximate_member_count ?? 0;
  if (membros < 5) sinais.push(`só ${membros} membro${membros === 1 ? "" : "s"}`);
  if (info?.online === 0) sinais.push("ninguém online");
  return sinais;
}

const urlIconeServidor = (g, info) =>
  info?.icone ? `https://cdn.discordapp.com/icons/${g.id}/${info.icone}.png?size=96` : null;
const urlAvatar = (dono) =>
  dono?.avatar
    ? `https://cdn.discordapp.com/avatars/${dono.id}/${dono.avatar}.png?size=64`
    : `https://cdn.discordapp.com/embed/avatars/${dono?.id ? Number((BigInt(dono.id) >> 22n) % 6n) : 0}.png`;

const NOMES_AVISOS = [
  ["Patch", "patch_enabled", "patch_channel_id"],
  ["Notícias", "news_enabled", "news_channel_id"],
  ["Promoções", "sale_enabled", "sale_channel_id"],
  ["Skins", "skins_enabled", "skins_channel_id"],
  ["Vídeos", "youtube_enabled", "youtube_channel_id"],
  ["Spoilers", "pbe_enabled", "pbe_channel_id"],
  ["WR Novidades", "wildrift_enabled", "wildrift_channel_id"],
  ["WR Patch", "wrpatch_enabled", "wrpatch_channel_id"],
  ["WR Vídeos", "wrvideos_enabled", "wrvideos_channel_id"],
  ["WR Skins", "wrskins_enabled", "wrskins_channel_id"],
];

// Painel privado de acompanhamento (rota /admin/uso). Mostra só dados de
// servidor e contagem de comandos — nada que identifique quem usou.
export function paginaUso(servidores, configs, uso, estadoGlobal = {}) {
  const configPorGuild = new Map(configs.map((c) => [c.guild_id, c]));
  const est = estadoGlobal.estatisticas;
  const info = estadoGlobal.infoServidores ?? new Map();
  // Servidores do próprio dono do bot (suporte, testes) não são "suspeitos".
  const sinaisDe = (g) =>
    estadoGlobal.donoId && info.get(g.id)?.dono?.id === estadoGlobal.donoId ? [] : sinaisDoServidor(g, info.get(g.id));
  const usoRecente = estadoGlobal.usoRecente ?? new Map();
  const hoje = est?.hoje ?? new Date().toISOString().slice(0, 10);
  const periodo = estadoGlobal.periodo ?? { chave: "mes", rotulo: "Este mês", de: `${hoje.slice(0, 7)}-01`, ate: hoje, hoje };
  const resultado = estadoGlobal.resultadoAviso ?? {};
  const diasEntre = (de, ate) => Math.round((Date.parse(`${ate}T12:00:00Z`) - Date.parse(`${de}T12:00:00Z`)) / 86400000) + 1;
  const menosDias = (dia, n) => new Date(Date.parse(`${dia}T12:00:00Z`) - n * 86400000).toISOString().slice(0, 10);

  const comandosDia = new Map((estadoGlobal.serieComandos ?? []).map((r) => [r.dia, r.total]));
  const metricas = est?.metricas ?? [];
  const pessoasDia = new Map((est?.porDia ?? []).map((r) => [r.dia, r.pessoas]));
  const novasDia = new Map((est?.porDia ?? []).map((r) => [r.dia, r.novas]));
  const t = est?.totais ?? {};

  // Dias dos gráficos: o período, mas pelo menos 14 dias (um dia só não
  // forma gráfico); "desde o início" começa no primeiro dia com dado.
  const primeiroComDado = [...comandosDia.keys(), ...metricas.map((m) => m.dia), ...pessoasDia.keys()].sort()[0] ?? periodo.ate;
  const inicioGrafico = periodo.chave === "tudo" ? primeiroComDado : [periodo.de, est?.desde ?? periodo.de].sort()[0];
  const diasGrafico = ultimosDias(periodo.ate, Math.max(14, diasEntre(inicioGrafico, periodo.ate)));
  const legendaGrafico = diasEntre(periodo.de, periodo.ate) < 14 && periodo.chave !== "tudo" ? " · últimos 14 dias, para comparar" : "";

  // Comandos do período e do período anterior do mesmo tamanho.
  const somaComandos = (de, ate) => [...comandosDia.entries()].filter(([d]) => d >= de && d <= ate).reduce((s, [, v]) => s + v, 0);
  const usoPorComandoTotal = new Map();
  for (const u of uso) {
    if (u.comando.startsWith("painel:")) continue;
    usoPorComandoTotal.set(u.comando, (usoPorComandoTotal.get(u.comando) ?? 0) + u.total);
  }
  const tamanho = diasEntre(periodo.de, periodo.ate);
  const cmdPeriodo =
    periodo.chave === "tudo" ? [...usoPorComandoTotal.values()].reduce((a, b) => a + b, 0) : somaComandos(periodo.de, periodo.ate);
  const cmdAntes = periodo.chave === "tudo" ? null : somaComandos(menosDias(periodo.de, tamanho), menosDias(periodo.de, 1));
  const comparacao = { hoje: "vs. ontem", ontem: "vs. anteontem", mes: `vs. os ${tamanho} dias antes` }[periodo.chave] ?? "";

  // Servidores e membros: agora, comparados com o último retrato antes do período.
  // Em "desde o início" a comparação é com o primeiro retrato guardado.
  const antesDoPeriodo =
    periodo.chave === "tudo" ? metricas[0] ?? null : [...metricas].reverse().find((m) => m.dia < periodo.de) ?? null;
  const inicios = estadoGlobal.contagens?.inicios ?? {};
  const cliques = estadoGlobal.contagens?.cliques ?? 0;
  const membros = servidores.reduce((s, g) => s + (g.approximate_member_count ?? 0), 0);
  const noPeriodo = { hoje: "hoje", ontem: "ontem", mes: "este mês", tudo: "desde o início" }[periodo.chave];
  const desdeO = (dia) => (dia ? `desde ${dataCurtaPainel(dia)}` : "desde o início");

  const ativos = servidores.filter((g) => {
    const c = configPorGuild.get(g.id);
    return c && NOMES_AVISOS.some(([, l, canal]) => c[l] && c[canal]);
  }).length;
  const comFalha = servidores.filter((g) => falhasDe(configPorGuild.get(g.id)).length > 0);
  const comLimite = [...usoRecente.values()].filter((u) => u.limite24 > 0);
  const paraOlhar = servidores.filter((g) => sinaisDe(g).length);

  const novas = estadoGlobal.mensagensNovas ?? 0;
  const seletor = `
    <p><a class="botao${novas ? "" : " vazado"} discreto" href="/admin/mensagens">💬 Mensagens${novas ? ` (${novas} nova${novas === 1 ? "" : "s"})` : ""}</a></p>
    <nav class="periodos" aria-label="Período das estatísticas">
      ${Object.entries({ hoje: "Hoje", ontem: "Ontem", mes: "Este mês", tudo: "Desde o início" })
        .map(([k, nome]) => `<a href="/admin/uso?periodo=${k}"${k === periodo.chave ? ' class="ativo" aria-current="true"' : ""}>${nome}</a>`)
        .join("")}
    </nav>`;

  const kpis = `
    <div class="kpis">
      ${numeroDestaque("Servidores", fmt(servidores.length), {
        // Entradas menos saídas do período (a lista de instalações é exata;
        // o retrato diário pode ter buraco nos dias em que ninguém abriu o painel).
        variacao:
          periodo.chave === "tudo"
            ? antesDoPeriodo
              ? servidores.length - antesDoPeriodo.servidores
              : null
            : (estadoGlobal.instalacoes?.lista?.length ?? 0) - (estadoGlobal.instalacoes?.saidas?.length ?? 0),
        periodo: periodo.chave === "tudo" ? desdeO(antesDoPeriodo?.dia) : noPeriodo,
        serie: metricas.slice(-14).map((m) => m.servidores),
        detalhe: `${ativos} com algum aviso ligado`,
      })}
      ${numeroDestaque("Membros alcançados", fmt(membros), {
        variacao: antesDoPeriodo ? membros - antesDoPeriodo.membros : null,
        periodo: periodo.chave === "tudo" ? desdeO(antesDoPeriodo?.dia) : noPeriodo,
        serie: metricas.slice(-14).map((m) => m.membros),
      })}
      ${numeroDestaque(`Comandos · ${noPeriodo}`, fmt(cmdPeriodo), {
        variacao: cmdAntes !== null && (cmdAntes || cmdPeriodo) ? cmdPeriodo - cmdAntes : null,
        periodo: comparacao,
        serie: diasGrafico.slice(-14).map((d) => comandosDia.get(d) ?? 0),
        detalhe:
          periodo.chave === "tudo" && inicios.comandosPorDia
            ? `por dia só desde ${dataCurtaPainel(inicios.comandosPorDia)} (${fmt(somaComandos("2000-01-01", periodo.ate))} deles)`
            : "",
      })}
      ${numeroDestaque(`Pessoas no site · ${noPeriodo}`, fmt(t.pessoas ?? 0), {
        serie: diasGrafico.slice(-14).map((d) => pessoasDia.get(d) ?? 0),
        detalhe: `${periodo.chave === "tudo" ? `contagem ${desdeO(inicios.pessoas)}` : `${fmt(t.novas ?? 0)} novas`}${est?.robos?.total ? ` · ${fmt(est.robos.total)} robôs fora da conta` : ""}`,
      })}
      ${numeroDestaque(`Clicaram em adicionar · ${noPeriodo}`, fmt(t.convidaram ?? 0), {
        detalhe: `${fmt(cliques)} clique${cliques === 1 ? "" : "s"} no botão · ${
          t.pessoas ? `${((t.convidaram / t.pessoas) * 100).toFixed(1).replace(".", ",")}% de quem visitou` : "ninguém visitou nesse período"
        }`,
      })}
    </div>`;

  // ---- saúde: o que precisa de atenção agora ----
  const itemSaude = (ok, texto) =>
    `<li class="${ok ? "ok" : "atencao"}"><span aria-hidden="true">${ok ? "●" : "▲"}</span> ${texto}</li>`;
  const saude = `
    <div class="cartao">
      <h2>Precisa de atenção?</h2>
      <ul class="saude">
        ${itemSaude(!comLimite.length, comLimite.length ? `${comLimite.length} servidor(es) bateram no limite de comandos nas últimas 24h — possível spam` : "Sem sinal de spam nas últimas 24h")}
        ${itemSaude(!comFalha.length, comFalha.length ? `${comFalha.length} servidor(es) com aviso falhando (veja o cartão de cada um)` : "Todos os avisos estão chegando")}
        ${itemSaude(!estadoGlobal.opggErro, estadoGlobal.opggErro ? `A fonte do /build (OP.GG) falhou ${escapar(quandoFalhou(estadoGlobal.opggErroEm) || "")}` : `/build respondendo · ${fmt(estadoGlobal.buildsEmCache)} builds em cache`)}
        ${itemSaude(!paraOlhar.length, paraOlhar.length ? `${paraOlhar.length} servidor(es) com sinais de bot ou teste — <a href="#servidores">ver abaixo</a>` : "Nenhum servidor com cara de bot ou teste")}
      </ul>
    </div>`;

  // ---- gráficos ----
  const usoPorComando =
    periodo.chave === "tudo"
      ? usoPorComandoTotal
      : new Map((estadoGlobal.comandosPeriodo?.porComando ?? []).map((r) => [r.comando, r.total]));
  const topComandos = [...usoPorComando.entries()]
    .sort((a, b) => b[1] - a[1])
    .slice(0, 8)
    .map(([c, v]) => ({ rotulo: `<code>/${escapar(c)}</code>`, rotuloTexto: `/${c}`, valor: v }));

  const canais = (est?.canais ?? []).slice(0, 8).map((c) => {
    const taxa = c.pessoas ? `${((c.convidaram / c.pessoas) * 100).toFixed(0)}% adicionou` : "";
    return {
      rotulo: c.origem === "direto" ? "direto" : escapar(c.origem),
      rotuloTexto: c.origem,
      valor: c.pessoas,
      extra: c.convidaram ? taxa : "",
      extraTexto: `${fmt(c.convidaram)} clicaram em adicionar`,
    };
  });

  const graficos = `
    <div class="graficos">
      <div class="cartao">
        <h2>Servidores</h2>
        <p class="fraco">Quantos servidores têm o Ward, dia a dia${legendaGrafico}.</p>
        ${graficoLinha(diasGrafico, metricas.map((m) => ({ dia: m.dia, v: m.servidores })), "servidores")}
      </div>
      <div class="cartao">
        <h2>Comandos por dia</h2>
        <p class="fraco">/build, /counter, /patch… em todos os servidores${legendaGrafico}. Contagem por dia desde 18/11.</p>
        ${graficoColunas(diasGrafico, diasGrafico.map((d) => ({ dia: d, partes: [comandosDia.get(d) ?? 0] })), [{ nome: "comandos", classe: "serie-1" }], "Comandos")}
      </div>
      <div class="cartao">
        <h2>Pessoas no site</h2>
        <div class="legenda-serie"><span><i class="serie-1"></i>novas</span><span><i class="serie-2"></i>voltaram</span></div>
        ${graficoColunas(
          diasGrafico,
          diasGrafico.map((d) => {
            const p = pessoasDia.get(d) ?? 0;
            const n = novasDia.get(d) ?? 0;
            return { dia: d, partes: [n, p - n] };
          }),
          [
            { nome: "novas", classe: "serie-1" },
            { nome: "voltaram", classe: "serie-2" },
          ],
          "Pessoas"
        )}
      </div>
      <div class="cartao">
        <h2>Comandos mais usados</h2>
        <p class="fraco">Todos os servidores · <strong>${escapar(periodo.rotulo.toLowerCase())}</strong>.</p>
        ${barrasHorizontais(topComandos, "Ninguém usou comandos ainda.")}
      </div>
      <div class="cartao">
        <h2>De onde vêm as pessoas</h2>
        <p class="fraco">Por onde chegou quem visitou pela primeira vez · <strong>${escapar(periodo.rotulo.toLowerCase())}</strong>. Use links com <code>?ref=</code> para saber de onde vem quem clica no app do Discord.</p>
        ${barrasHorizontais(canais, "Ninguém contado ainda.")}
      </div>
<div class="cartao">
        <h2>Caminho até adicionar</h2>
        <p class="fraco">Das pessoas que entraram no site · <strong>${escapar(periodo.rotulo.toLowerCase())}</strong>.</p>
        ${barrasHorizontais(
          [
            { rotulo: "Entraram no site", valor: t.pessoas ?? 0 },
            { rotulo: "Viram alguma build", valor: t.viramBuild ?? 0 },
            { rotulo: "Clicaram em adicionar", valor: t.convidaram ?? 0 },
            { rotulo: "Entraram no painel", valor: t.entraram ?? 0 },
          ],
          "Sem visitas ainda."
        )}
      </div>
      <div class="cartao">
        <h2>Prováveis robôs</h2>
        <p class="fraco">Abriram páginas mas nunca rolaram, tocaram, mexeram o mouse ou apertaram tecla. Ficam fora de todos os números acima.</p>
        <p><strong>${fmt(est?.robos?.total ?? 0)}</strong> ${escapar(noPeriodo)} · <strong>${fmt(est?.robos?.emBuilds ?? 0)}</strong> só em páginas de build</p>
        ${barrasHorizontais(
          (est?.robos?.redes ?? []).map((r) => ({ rotulo: escapar(r.rede), rotuloTexto: r.rede, valor: r.total })),
          "Nenhum robô contado ainda."
        )}
        <p class="fraco">Rede = empresa dona do endereço de internet, como o Cloudflare informa. Só aparece para quem chegou depois de 03/12.</p>
      </div>
    </div>`;

  // ---- servidores ----
  const RESULTADOS_AVISO = {
    dm: "✓ Aviso enviado por mensagem privada ao dono.",
    canal: "✓ O dono não aceita mensagem privada — o aviso foi postado no canal de boas-vindas do servidor, marcando ele.",
    outro_canal: "✓ O dono não aceita mensagem privada e o Ward não pode postar nas boas-vindas — o aviso foi postado em outro canal do servidor, marcando ele.",
    dm_fechada: "O dono não aceita mensagem privada e o servidor não tem canal de boas-vindas. Não deu para avisar.",
    sem_onde: "Não deu para avisar: o dono não aceita mensagem privada e o Ward não tem permissão de postar em nenhum canal desse servidor. Só alguém de lá pode liberar.",
    erro: "Não consegui mandar o aviso agora — tenta de novo em instantes.",
    link_ok: "✓ Link salvo. O ícone deste servidor no site já leva para ele.",
    link_tirado: "✓ Link tirado. O ícone volta a usar o endereço personalizado do servidor, se ele tiver um.",
    link_invalido: "Esse convite não existe ou está escrito errado. Confira o link e tente de novo.",
    link_outro: "Esse convite é de outro servidor, não deste.",
    link_expira: "Esse convite expira. Peça ao dono um convite que nunca expira (Convidar pessoas → Editar link → Nunca).",
  };
  const usoPorGuild = new Map();
  for (const u of uso) {
    if (!usoPorGuild.has(u.guild_id)) usoPorGuild.set(u.guild_id, []);
    usoPorGuild.get(u.guild_id).push(u);
  }

  const cartaoServidor = (g) => {
    const c = configPorGuild.get(g.id);
    const i = info.get(g.id);
    const sinais = sinaisDe(g);
    const recente = usoRecente.get(g.id);
    const icone = urlIconeServidor(g, i);
    const iniciais = escapar(
      String(g.name)
        .split(/\s+/)
        .map((p) => [...p][0] ?? "")
        .join("")
        .slice(0, 3)
    );
    const nomeSeguro = escapar(String(g.name).replace(/['"\\]/g, ""));
    const banner =
      resultado.servidor === g.id && RESULTADOS_AVISO[resultado.tipo]
        ? `<p class="banner${["dm_fechada", "sem_onde", "erro", "link_invalido", "link_outro", "link_expira"].includes(resultado.tipo) ? " atencao" : ""}">${RESULTADOS_AVISO[resultado.tipo]}${
            resultado.erro ? `<br><span class="fraco">O que o Discord respondeu: ${escapar(resultado.erro)}</span>` : ""
          }</p>`
        : "";
    const falhas = falhasDe(c)
      .map(
        ([nome, erro, quando]) =>
          `<p class="banner atencao">${nome}: ${escapar(explicarFalha(erro))}${
            quandoFalhou(quando) ? ` <span class="fraco">(${quandoFalhou(quando)})</span>` : ""
          }</p>`
      )
      .join("");
    const chips = NOMES_AVISOS.map(([nome, l, canal]) => {
      const estado = !c?.[l] ? "desligado" : c?.[canal] ? "ligado" : "sem-canal";
      const simbolo = estado === "ligado" ? "✓" : estado === "sem-canal" ? "!" : "–";
      return `<span class="chip ${estado}" title="${nome}: ${estado.replace("-", " ")}">${simbolo} ${nome}</span>`;
    }).join("");
    const comandos = (usoPorGuild.get(g.id) ?? [])
      .filter((u) => !u.comando.startsWith("painel:"))
      .map((u) => `<code>/${escapar(u.comando)}</code> ${fmt(u.total)}`)
      .join(" · ");
    const dono = i?.dono;
    const membrosG = i?.membros ?? g.approximate_member_count;
    const linkManual = estadoGlobal.linksPublicos?.get(g.id) ?? null;
    const linkDoServidor = linkManual ?? i?.convite ?? null;

    return `
      <article class="servidor${sinais.length ? " suspeito" : ""}" id="s${g.id}">
        <header class="servidor-topo">
          ${icone ? `<img class="servidor-icone" src="${icone}" alt="" width="48" height="48" loading="lazy">` : `<span class="servidor-icone sem">${iniciais}</span>`}
          <div>
            <h3>${escapar(g.name)}</h3>
            <p class="fraco">${fmt(membrosG)} membros${i?.online != null ? ` · ${fmt(i.online)} online` : ""}${i?.criado ? ` · criado ${idade(i.criado)}` : ""}</p>
          </div>
        </header>
        ${banner}${falhas}
        ${
          sinais.length
            ? `<p class="sinais">▲ Vale olhar: ${sinais.map(escapar).join(" · ")}</p>`
            : i
              ? `<p class="sinais ok">● Parece um servidor normal</p>`
              : ""
        }
        <div class="dono">
          ${
            dono?.usuario
              ? `<img src="${urlAvatar(dono)}" alt="" width="36" height="36" loading="lazy">
                 <div>
                   <strong>${escapar(dono.nome)}</strong> <span class="fraco">@${escapar(dono.usuario)}${dono.bot ? " · bot" : ""}</span>
                   <span class="fraco">Dono · conta criada ${idade(dono.criado)}</span>
                 </div>`
              : `<div><span class="fraco">Dono: ${dono?.id ? `id ${escapar(dono.id)}` : "carregando nos próximos acessos…"}</span></div>`
          }
          <div class="dono-acoes">
            ${dono?.id ? `<a class="botao vazado discreto" href="https://discord.com/users/${escapar(dono.id)}" target="_blank" rel="noopener">Ver perfil do dono</a>` : ""}
            ${
              linkDoServidor
                ? `<a class="botao vazado discreto" href="https://discord.gg/${escapar(linkDoServidor)}" target="_blank" rel="noopener">Entrar no servidor</a>`
                : `<span class="fraco sem-convite" title="Sem link público. Para entrar, peça um convite ao dono.">sem convite público</span>`
            }
          </div>
        </div>
        <div class="chips">${chips}</div>
        <p class="uso-servidor">${
          recente
            ? `<strong>${fmt(recente.hoje)}</strong> comandos hoje · <strong>${fmt(recente.semana)}</strong> em 7 dias${
                recente.limite24 ? ` <span class="tag atencao">limite ${recente.limite24}× em 24h</span>` : ""
              }`
            : `<span class="fraco">Nenhum comando nos últimos 7 dias</span>`
        }</p>
        ${comandos ? `<p class="fraco comandos-servidor">${comandos}</p>` : ""}
        ${
          estadoGlobal.podeAvisarDono
            ? `<details class="acoes-servidor">
                <summary>Ações</summary>
                <form method="POST" action="/admin/avisar-dono/${g.id}" onsubmit="return confirm('Mandar para o dono de ${nomeSeguro} o que falta configurar?')">
                  <button class="botao vazado discreto" type="submit">Avisar o dono${
                    faltaConfigurar(c).length ? ` (faltam ${faltaConfigurar(c).length})` : " (tudo ligado)"
                  }</button>
                  <span class="fraco">${
                    estadoGlobal.avisosAoDono?.get(g.id) ? `último aviso ${escapar(quandoFalhou(estadoGlobal.avisosAoDono.get(g.id)))}` : "nunca avisado"
                  }</span>
                </form>
                <form method="POST" action="/admin/link-servidor/${g.id}" class="form-link">
                  <label for="link-${g.id}">Link do servidor no site</label>
                  <input id="link-${g.id}" name="link" type="text" inputmode="url" placeholder="discord.gg/convite"
                    value="${linkManual ? `discord.gg/${escapar(linkManual)}` : ""}">
                  <button class="botao vazado discreto" type="submit">Salvar link</button>
                  <span class="fraco">${
                    linkManual
                      ? "Posto à mão. Apague e salve para tirar."
                      : i?.convite
                        ? `Hoje usa o endereço do próprio servidor (discord.gg/${escapar(i.convite)}).`
                        : "Sem link: o ícone no site não leva a lugar nenhum."
                  }</span>
                </form>
                <form method="POST" action="/admin/sair/${g.id}" onsubmit="return confirm('Tirar o Ward do servidor ${nomeSeguro}? Para voltar, alguém de lá teria que adicionar de novo.')">
                  <input type="hidden" name="nome" value="${escapar(String(g.name))}">
                  <button class="botao vazado discreto perigo" type="submit">Tirar o Ward deste servidor</button>
                </form>
                <p class="fraco">id ${g.id}</p>
              </details>`
            : ""
        }
      </article>`;
  };

  // Os maiores primeiro; os com sinais de bot ou teste vão para o fim.
  const ordenados = [...servidores].sort(
    (a, b) =>
      Number(sinaisDe(a).length > 0) - Number(sinaisDe(b).length > 0) ||
      (b.approximate_member_count ?? 0) - (a.approximate_member_count ?? 0)
  );

  const idsAtuais = new Set(servidores.map((g) => g.id));
  const saiu = configs.filter((c) => !idsAtuais.has(c.guild_id));

  return `
    <a class="voltar" href="/">← início</a>
    <h1>Painel do Ward</h1>
    ${
      resultado.tipo === "saiu"
        ? `<p class="banner">✓ O Ward saiu do servidor${resultado.nome ? ` <strong>${escapar(resultado.nome)}</strong>` : ""}
           e a configuração dele foi apagada.</p>`
        : resultado.tipo === "erro_saida"
          ? `<p class="banner atencao">Não consegui tirar o Ward${resultado.nome ? ` de <strong>${escapar(resultado.nome)}</strong>` : " desse servidor"} agora — tenta de novo.
             ${resultado.erro ? `<span class="fraco">Resposta do Discord: ${escapar(resultado.erro)}</span>` : ""}</p>`
          : ""
    }
    ${seletor}
    ${kpis}
    ${saude}
    ${cartaoMaisUsam(
      periodo.chave === "tudo"
        ? uso.reduce((m, u) => (u.comando.startsWith("painel:") ? m : m.set(u.guild_id, (m.get(u.guild_id) ?? 0) + u.total)), new Map())
        : estadoGlobal.comandosPeriodo?.porServidor ?? new Map(),
      usoRecente,
      servidores,
      periodo,
      estadoGlobal.nomesVistos
    )}
    ${cartaoMudancasAvisos(estadoGlobal.mudancas, servidores, periodo, estadoGlobal.nomesVistos)}
    ${cartaoInstalacoes(estadoGlobal.instalacoes, servidores, info, periodo, {
      nomesVistos: estadoGlobal.nomesVistos,
      inicios,
      servidoresAntes: inicios.instalacoes ? [...metricas].reverse().find((m) => m.dia < inicios.instalacoes)?.servidores : null,
    })}
    ${est ? graficos : `<div class="cartao"><p class="fraco">Não consegui carregar as estatísticas agora.</p></div>`}
    <h2 class="titulo-servidores" id="servidores">Servidores <span class="fraco">(${servidores.length})</span></h2>
    <p class="fraco">Os maiores aparecem primeiro; os com sinais de bot ou teste ficam no fim. "Ver perfil do dono" abre o perfil dele no Discord
    para você chamar no privado. "Entrar no servidor" só aparece quando o servidor tem link público; sem ele, só o dono
    pode te convidar. Os dados de dono e servidor são atualizados a cada 12 horas.</p>
    <div class="servidores">${ordenados.map(cartaoServidor).join("")}</div>
    ${saiu.length ? `<div class="cartao"><h2>Saíram</h2><p class="fraco">${saiu.map((c) => escapar(c.guild_id)).join(", ")}</p></div>` : ""}
    <p class="aviso">Esta página conta uso por servidor. Ela não mostra (nem o bot guarda) quem executou cada comando.</p>
    <div class="dica" id="dica" role="tooltip" hidden></div>
    <script>
      (function () {
        var dica = document.getElementById("dica");
        function mostrar(e) {
          var alvo = e.target.closest && e.target.closest("[data-dica]");
          if (!alvo) { dica.hidden = true; return; }
          dica.textContent = alvo.getAttribute("data-dica");
          dica.hidden = false;
          var x = Math.min(e.clientX + 14, window.innerWidth - dica.offsetWidth - 8);
          var y = e.clientY - dica.offsetHeight - 12;
          dica.style.left = x + "px";
          dica.style.top = (y < 8 ? e.clientY + 18 : y) + "px";
        }
        document.addEventListener("pointermove", mostrar);
        document.addEventListener("pointerleave", function () { dica.hidden = true; });
      })();
    </script>
  `;
}

// Conversas privadas do Ward (/admin/mensagens): lista à esquerda, histórico
// e resposta à direita. No celular aparece uma coisa de cada vez.
export function paginaMensagens(conversas, aberta, mensagens = [], { erro = null, nonce = "" } = {}) {
  const foto = (c) =>
    `<img class="dm-foto" src="${c.avatar ? `https://cdn.discordapp.com/avatars/${escapar(c.usuario_id)}/${escapar(c.avatar)}.webp?size=64` : "https://cdn.discordapp.com/embed/avatars/0.png"}" alt="" width="40" height="40" loading="lazy">`;
  const nomeDe = (c) => escapar(c.nome || c.usuario || c.usuario_id);
  const atual = conversas.find((c) => c.usuario_id === aberta);
  const item = (c) => `
    <a class="dm-item${c.usuario_id === aberta ? " ativo" : ""}" href="/admin/mensagens/${escapar(c.usuario_id)}#fim"${c.usuario_id === aberta ? ' aria-current="true"' : ""}>
      ${foto(c)}
      <span class="dm-resumo">
        <strong>${nomeDe(c)}</strong>
        <small>${c.ultimo_texto ? `${c.ultima_do_ward ? "Ward: " : ""}${escapar(c.ultimo_texto.replace(/[#*]/g, "").replace(/\s+/g, " ").trim().slice(0, 60))}` : "sem mensagens"}</small>
      </span>
      <span class="dm-lado"><small>${c.ultima_em ? escapar(quandoBrasil(c.ultima_em)) : ""}</small>${c.nao_lidas ? `<b class="dm-novas" aria-label="${c.nao_lidas} não lidas">${c.nao_lidas}</b>` : ""}</span>
    </a>`;
  const anexosDe = (m) => {
    let lista = [];
    try { lista = JSON.parse(m.anexos ?? "[]"); } catch {}
    return lista
      .filter((a) => /^https:\/\//.test(a.url ?? ""))
      .map((a) => `<a href="${escapar(a.url)}" target="_blank" rel="noopener noreferrer">📎 ${escapar(a.nome)}</a>`)
      .join("<br>");
  };
  // Negrito e título do Discord, para o histórico não mostrar os símbolos.
  const formatar = (s) => escapar(s).replace(/^#{1,3} (.+)$/gm, "<strong>$1</strong>").replace(/\*\*([^*\n]+)\*\*/g, "<strong>$1</strong>");
  const balao = (m) => `
    <div class="dm-msg ${m.do_ward ? "do-ward" : "da-pessoa"}" data-id="${escapar(m.id ?? "")}">
      <div class="dm-balao">${formatar(m.texto)}${anexosDe(m)}</div>
      <small>${m.do_ward ? "Ward" : nomeDe(atual)} · ${escapar(quandoBrasil(m.em))}</small>
    </div>`;
  const responderam = conversas.filter((c) => c.respostas).length;
  return `
    <style>
      .dm { display: grid; grid-template-columns: 320px minmax(0, 1fr); gap: 16px; align-items: start; }
      .dm-lista, .dm-conversa { border: 1px solid var(--linha); background: var(--superficie); }
      .dm-lista { max-height: 70vh; overflow-y: auto; }
      .dm-item { display: flex; gap: 10px; align-items: center; padding: 10px 12px; color: var(--texto); text-decoration: none; border-bottom: 1px solid var(--linha); }
      .dm-item:hover, .dm-item.ativo { background: color-mix(in srgb, var(--latao) 14%, var(--superficie)); }
      .dm-foto { border-radius: 50%; flex: none; }
      .dm-resumo { flex: 1; min-width: 0; }
      .dm-resumo strong, .dm-resumo small { display: block; overflow: hidden; text-overflow: ellipsis; white-space: nowrap; }
      .dm small { color: var(--texto-fraco); font-size: .78rem; }
      .dm-lado { text-align: right; flex: none; }
      .dm-novas { display: inline-block; min-width: 20px; padding: 0 6px; border-radius: 10px; background: var(--alerta); color: #fff; font-size: .78rem; text-align: center; }
      .dm-topo { display: flex; gap: 10px; align-items: center; padding: 12px 16px; border-bottom: 1px solid var(--linha); }
      .dm-historico { height: clamp(260px, calc(100vh - 500px), 640px); overflow-y: auto; padding: 16px; }
      .dm-rolagem { position: relative; }
      .dm-descer { position: absolute; left: 50%; bottom: 14px; transform: translateX(-50%); min-height: 40px; padding: 8px 18px; border: 0; background: var(--verde); color: #0b0d0e; font: inherit; font-weight: 700; white-space: nowrap; cursor: pointer; clip-path: var(--degrau-p); }
      .dm-sino { min-height: 40px; padding: 4px 10px; border: 0; background: none; color: var(--latao-claro); font: inherit; cursor: pointer; text-decoration: underline; text-underline-offset: 3px; }
      .dm-msg { max-width: 80%; margin: 0 0 14px; }
      .dm-msg.do-ward { margin-left: auto; text-align: right; }
      .dm-balao { display: inline-block; text-align: left; padding: 9px 13px; border-radius: 12px; border: 1px solid var(--linha); white-space: pre-wrap; overflow-wrap: anywhere; }
      .do-ward .dm-balao { background: var(--verde-escuro); }
      .dm-msg small { display: block; margin-top: 3px; }
      .dm-form { display: flex; gap: 10px; align-items: flex-end; padding: 12px 16px; border-top: 1px solid var(--linha); }
      .dm-form textarea { flex: 1; min-width: 0; min-height: 52px; max-height: 200px; resize: vertical; padding: 10px; font: inherit; color: var(--texto); background: var(--fundo); border: 1px solid var(--linha); }
      .dm-erro { margin: 0; padding: 10px 16px; background: var(--alerta); color: var(--alerta-texto); }
      .dm-vazio { padding: 40px 20px; text-align: center; color: var(--texto-fraco); }
      .dm-voltar { display: none; }
      @media (max-width: 760px) {
        .dm { grid-template-columns: minmax(0, 1fr); }
        .dm.aberta .dm-lista, .dm:not(.aberta) .dm-conversa { display: none; }
        .dm-voltar { display: inline; }
      }
    </style>
    <a class="voltar" href="/admin/uso">← painel de uso</a>
    <h1>Mensagens</h1>
    <p class="fraco"><span id="dm-resumo">${conversas.length} conversa${conversas.length === 1 ? "" : "s"} · ${responderam} com resposta</span>. <span id="dm-estado">Atualiza sozinho com a página aberta.</span> <button class="dm-sino" id="dm-sino" type="button" aria-pressed="false">🔕 Ligar avisos</button><span class="so-leitor" id="dm-anuncio" role="status"></span></p>
    <div class="dm${atual ? " aberta" : ""}">
      <nav class="dm-lista" aria-label="Conversas">${conversas.map(item).join("") || '<p class="dm-vazio">Nenhuma conversa ainda.</p>'}</nav>
      <section class="dm-conversa">
        ${
          atual
            ? `<div class="dm-topo"><a class="dm-voltar" href="/admin/mensagens" aria-label="Voltar para a lista">←</a>${foto(atual)}<div><strong>${nomeDe(atual)}</strong><br><small>${atual.usuario ? `@${escapar(atual.usuario)} · ` : ""}<a href="https://discord.com/users/${escapar(atual.usuario_id)}" target="_blank" rel="noopener">ver perfil</a></small></div></div>
        ${erro ? `<p class="dm-erro" role="alert">Não foi enviada: ${escapar(erro)}.</p>` : ""}
        ${!erro && atual.erro ? '<p class="dm-erro">Não consegui buscar mensagens novas agora. O histórico abaixo pode estar atrasado.</p>' : ""}
        <div class="dm-rolagem"><div class="dm-historico" id="historico">${mensagens.map(balao).join("") || '<p class="dm-vazio">Nenhuma mensagem ainda.</p>'}<span id="fim"></span></div>
        <button class="dm-descer" id="dm-descer" type="button" hidden></button></div>
        <p class="dm-erro" id="dm-falha" role="alert" hidden></p>
        <form class="dm-form" method="POST" action="/admin/mensagens/${escapar(atual.usuario_id)}">
          <input type="hidden" name="nonce" value="${escapar(nonce)}">
          <textarea name="texto" maxlength="2000" required placeholder="Responder como Ward…" title="Enter envia, Shift+Enter pula linha" aria-label="Sua resposta"></textarea>
          <button class="botao discreto" type="submit">Enviar</button>
        </form>`
            : '<p class="dm-vazio">Escolha uma conversa para ver o histórico e responder.</p>'
        }
      </section>
    </div>
    <script>
      (function () {
        var h = document.getElementById("historico"), f = document.querySelector(".dm-form");
        var campo = f && f.querySelector("textarea"), botao = f && f.querySelector("button");
        var estado = document.getElementById("dm-estado"), titulo = document.title;
        var descer = document.getElementById("dm-descer"), sino = document.getElementById("dm-sino");
        var enviando = false, buscando = false, deNovo = false, falhas = 0, timer;
        function noFim() { return h.scrollHeight - h.scrollTop - h.clientHeight < 60; }
        function irAoFim() { h.scrollTop = h.scrollHeight; descer.hidden = true; novasAbaixo = 0; }
        var novasAbaixo = 0;
        if (h) {
          irAoFim();
          h.addEventListener("scroll", function () { if (noFim()) { descer.hidden = true; novasAbaixo = 0; } });
          descer.addEventListener("click", irAoFim);
        }

        // ---- enviar sem recarregar ----
        var falhou = null;
        function mostrarErro(texto) {
          var e = document.getElementById("dm-falha");
          e.textContent = texto || "";
          e.hidden = !texto;
        }
        function enviar() {
          var texto = campo.value;
          if (enviando || !texto.trim()) return;
          // Repetir o mesmo texto depois de uma falha usa o mesmo código, para o
          // Discord não postar duas vezes; texto mudado é mensagem nova.
          if (falhou !== null && falhou !== texto) f.elements.nonce.value = Math.random().toString(36).slice(2) + Date.now().toString(36);
          enviando = true;
          botao.disabled = true;
          botao.textContent = "Enviando…";
          fetch(f.action + "?parte=1", { method: "POST", body: new FormData(f), credentials: "same-origin" })
            .then(function (r) {
              if (r.status === 401) throw new Error("sua sessão acabou. Entre de novo no site");
              if (!r.ok || r.redirected) throw new Error("o site não respondeu direito. Tente de novo");
              return r.json();
            })
            .then(function (r) {
              if (!r.ok) throw new Error(r.erro);
              falhou = null;
              f.elements.nonce.value = r.nonce;
              if (campo.value === texto) campo.value = "";
              mostrarErro("");
            })
            .catch(function (e) {
              falhou = texto;
              mostrarErro("Não foi enviada: " + (e instanceof TypeError ? "sem conexão. Tente de novo" : e.message) + ".");
            })
            .then(function () {
              enviando = false;
              botao.disabled = false;
              botao.textContent = "Enviar";
              if (falhou === null) irAoFim();
              atualizar();
            });
        }
        if (f) {
          f.addEventListener("submit", function (e) { e.preventDefault(); enviar(); });
          // No celular o Enter continua pulando linha: não há Shift no teclado.
          campo.addEventListener("keydown", function (e) {
            if (e.key !== "Enter" || e.shiftKey || e.isComposing || matchMedia("(pointer: coarse)").matches) return;
            e.preventDefault();
            enviar();
          });
        }

        // ---- som e notificação ----
        var ligado = false, semNotificacao = false, audio;
        try { ligado = localStorage.getItem("dm-avisos") === "1"; } catch (e) {}
        function pintarSino() {
          // Bloqueada no navegador (ou no Chrome do Android, que não deixa página
          // comum notificar): sobra o som, e o botão diz isso.
          var soSom = semNotificacao || !window.Notification || Notification.permission === "denied";
          sino.textContent = !ligado ? "🔕 Ligar avisos" : soSom ? "🔔 Só com som (notificação bloqueada no navegador)" : "🔔 Avisos ligados";
          sino.setAttribute("aria-pressed", ligado);
        }
        function tocar() {
          try {
            audio = audio || new (window.AudioContext || window.webkitAudioContext)();
            audio.resume();
            var o = audio.createOscillator(), g = audio.createGain(), t = audio.currentTime;
            o.frequency.setValueAtTime(660, t);
            o.frequency.setValueAtTime(880, t + 0.12);
            g.gain.setValueAtTime(0.12, t);
            g.gain.exponentialRampToValueAtTime(0.001, t + 0.4);
            o.connect(g).connect(audio.destination);
            o.start(t);
            o.stop(t + 0.4);
          } catch (e) {}
        }
        sino.addEventListener("click", function () {
          ligado = !ligado;
          try { localStorage.setItem("dm-avisos", ligado ? "1" : "0"); } catch (e) {}
          pintarSino();
          if (!ligado) return;
          tocar();
          if (window.Notification && Notification.permission === "default") {
            Promise.resolve(Notification.requestPermission()).then(pintarSino, pintarSino);
          }
        });
        pintarSino();
        function avisar(de) {
          if (!ligado) return;
          tocar();
          if (!document.hidden || !window.Notification || Notification.permission !== "granted") return;
          try {
            var n = new Notification("Mensagem nova para o Ward", { body: de ? "De " + de : "", icon: "/icone-192.png", tag: "ward-dm" });
            n.onclick = function () { window.focus(); n.close(); };
          } catch (e) { semNotificacao = true; pintarSino(); }
        }

        // ---- atualizar sozinho ----
        // Busca só o miolo da página e troca a lista e o histórico no lugar: o
        // que estiver sendo escrito no campo não é tocado.
        function trocar(nova, seletor) {
          var de = nova.querySelector(seletor), para = document.querySelector(seletor);
          if (!de || !para || de.innerHTML === para.innerHTML) return false;
          para.innerHTML = de.innerHTML;
          return true;
        }
        function naoLidas() {
          var n = 0;
          document.querySelectorAll(".dm-novas").forEach(function (b) { n += Number(b.textContent) || 0; });
          document.title = (n ? "(" + n + ") " : "") + titulo;
          return n;
        }
        function recebidas() {
          return Array.prototype.map.call(document.querySelectorAll("#historico .da-pessoa"), function (m) { return m.dataset.id; });
        }
        var antes = naoLidas();
        // Em segundo plano confere a cada minuto (o navegador não deixa menos).
        function agendar() {
          clearTimeout(timer);
          timer = setTimeout(atualizar, document.hidden ? 60000 : Math.min(10000 * (falhas + 1), 60000));
        }
        function atualizar() {
          if (enviando) return agendar();
          if (buscando) { deNovo = true; return; }
          buscando = true;
          // "oculta": confere sem marcar como lida, porque ninguém está olhando.
          fetch(location.pathname + "?parte=1" + (document.hidden ? "&oculta=1" : ""), { cache: "no-store", credentials: "same-origin" })
            .then(function (r) {
              if (!r.ok || r.redirected) throw new Error(r.status);
              return r.text();
            })
            .then(function (html) {
              var nova = new DOMParser().parseFromString(html, "text/html");
              trocar(nova, ".dm-lista");
              trocar(nova, "#dm-resumo");
              var chegaram = 0;
              if (h) {
                var tinha = recebidas(), estavaNoFim = noFim();
                if (trocar(nova, "#historico")) {
                  chegaram = recebidas().filter(function (id) { return tinha.indexOf(id) < 0; }).length;
                  if (estavaNoFim) irAoFim();
                  else if (chegaram) {
                    novasAbaixo += chegaram;
                    descer.textContent = "↓ " + novasAbaixo + (novasAbaixo > 1 ? " mensagens novas" : " mensagem nova");
                    descer.hidden = false;
                  }
                }
              }
              var agora = naoLidas();
              if (agora > antes || chegaram) {
                var quem = document.querySelector(".dm-item:has(.dm-novas) strong");
                avisar(quem ? quem.textContent : "");
              }
              if (chegaram) document.getElementById("dm-anuncio").textContent = chegaram > 1 ? chegaram + " mensagens novas" : "Mensagem nova";
              antes = agora;
              falhas = 0;
              estado.textContent = "Atualizado às " + new Date().toLocaleTimeString("pt-BR") + ".";
            })
            .catch(function () {
              falhas++;
              estado.textContent = "Não consegui atualizar agora, vou tentar de novo. Se continuar, recarregue a página.";
            })
            .then(function () {
              buscando = false;
              if (deNovo) { deNovo = false; return atualizar(); }
              agendar();
            });
        }
        document.addEventListener("visibilitychange", function () { if (document.hidden) agendar(); else atualizar(); });
        agendar();
      })();
    </script>
  `;
}

// Endereço que não existe: diz o que houve e oferece por onde seguir.
export function paginaNaoEncontrada(texto = "O endereço pode ter mudado ou ter sido digitado errado.") {
  return `
    <div class="centro">
      <h1>Não achei essa página</h1>
      <div class="ornamento"><i></i></div>
      <p class="aviso">${escapar(texto)}</p>
      <div class="acoes">
        <a class="botao" href="/build">Builds do LoL</a>
        <a class="botao" href="/wild-rift">Builds do Wild Rift</a>
        <a class="botao vazado" href="/">Página inicial</a>
      </div>
    </div>
  `;
}

// Mostrada quando algo estoura de verdade. Sem isso, a Cloudflare entrega a
// tela branca "Error 1101", que não diz nada pra quem está usando.
export function paginaErro() {
  return `
    <div class="centro">
      <h1>Deu problema aqui do meu lado</h1>
      <div class="ornamento"><i></i></div>
      <p class="aviso">Alguma coisa quebrou ao montar essa página. Tenta de novo em instantes.</p>
      <p><a class="botao" href="/dashboard">Voltar pro painel</a></p>
    </div>
  `;
}

// Mostra as últimas notícias do site oficial e deixa postar uma na hora. O
// bot já posta sozinho quando sai notícia nova — isto é só pra ver o que está
// saindo e, se quiser, adiantar alguma.
function previaNoticias(servidor, noticias) {
  if (!noticias.length) {
    return `<p class="fraco">Não consegui carregar a prévia das notícias agora.</p>`;
  }

  const formatarData = (iso) =>
    new Date(iso).toLocaleDateString("pt-BR", { day: "2-digit", month: "short" });

  // Da mais nova para a mais antiga, no máximo 5.
  const itens = noticias
    .slice()
    .reverse()
    .slice(0, 5)
    .map(
      (n) => `
      <label class="noticia">
        <input type="radio" name="noticia_url" value="${escapar(n.url)}">
        <span>
          <strong>${escapar(n.titulo)}</strong>
          <span class="fraco">${escapar(n.categoria)} · ${formatarData(n.data)}</span>
        </span>
      </label>`
    )
    .join("");

  return `
    <p class="fraco">Últimas notícias publicadas:</p>
    <div class="noticias">${itens}</div>
    <button class="botao vazado discreto" type="submit" formaction="/dashboard/${servidor.id}/postar-noticia">Postar notícia selecionada</button>
  `;
}

// Sugestão de organização no topo do painel do servidor: três canais, um
// para cada tipo de aviso, com o passo a passo para criar e um botão que já
// escolhe os canais certos no formulário quando eles existem (pelo nome).
// Fica aberta enquanto faltar escolher canal em algum aviso; depois vira um
// cartão fechado, para quem quiser rever.
const CANAIS_SUGERIDOS = [
  {
    nome: "patch-e-noticias",
    icone: "📰",
    titulo: "Patch e notícias",
    oQue: "Patch novo (com campeões, itens e o infográfico da Riot) e as notícias oficiais: CBLOL, eventos e comunicados.",
    ritmo: "1 patch a cada 2 semanas + algumas notícias por semana.",
    campos: ["patch_channel_id", "news_channel_id"],
    reconhece: /patch|not[ií]cia|novidade|an[uú]ncio|news/i,
  },
  {
    nome: "skins",
    icone: "🎨",
    titulo: "Skins",
    oQue: "As skins em promoção da semana (com preço cheio e com desconto) e as skins novas que chegam a cada patch.",
    ritmo: "1 promoção por semana + skins novas a cada patch.",
    campos: ["sale_channel_id", "skins_channel_id"],
    reconhece: /skin|loja|promo/i,
  },
  {
    nome: "videos-lol",
    icone: "🎬",
    titulo: "Vídeos do YouTube",
    oQue: "Trailers, cinemáticas e clipes novos do canal oficial do League of Legends.",
    ritmo: "Alguns por semana, mais em época de evento e Mundial.",
    campos: ["youtube_channel_id"],
    reconhece: /v[ií]deo|youtube|clipe|trailer/i,
  },
];

function sugestaoDeCanais(config, canais) {
  const campos = CANAIS_SUGERIDOS.flatMap((s) => s.campos);
  // Canal que já existe no servidor e combina com cada sugestão (pelo nome).
  const achados = CANAIS_SUGERIDOS.map((s) => canais.find((c) => s.reconhece.test(c.name)) ?? null);
  const algumAchado = achados.some(Boolean);

  const blocos = CANAIS_SUGERIDOS.map(
    (s, i) => `
      <div class="sugestao-canal">
        <div class="sugestao-topo">
          <span class="sugestao-icone" aria-hidden="true">${s.icone}</span>
          <div>
            <strong>${s.titulo}</strong>
            <code>#${s.nome}</code>
          </div>
          ${
            achados[i]
              ? `<span class="tag ok">achei #${escapar(achados[i].name)}</span>`
              : `<span class="tag">ainda não existe</span>`
          }
        </div>
        <p>${s.oQue}</p>
        <p class="fraco">Frequência: ${s.ritmo}</p>
      </div>`
  ).join("");

  const mapa = Object.fromEntries(
    CANAIS_SUGERIDOS.flatMap((s, i) => (achados[i] ? s.campos.map((campo) => [campo, achados[i].id]) : []))
  );

  return `
    <details class="cartao sugestao">
      <summary><h2>Sugestão: organize os avisos em 3 canais</h2></summary>
      <p>Cada aviso pode ir para qualquer canal, mas o jeito que funciona melhor é separar
      por assunto. Assim quem só quer saber de skin não precisa rolar o patch inteiro, e
      cada pessoa pode silenciar o canal que não interessa.</p>
      <div class="sugestoes">${blocos}</div>

      <h3>Como fazer</h3>
      <ol class="passos">
        <li><strong>Crie os 3 canais no Discord.</strong> No servidor, clique no <strong>+</strong> ao lado
          de uma categoria (ou em <em>Criar canal</em>), escolha <em>Texto</em> e use os nomes acima
          — pode pôr emoji, como <code>📰┇patch-e-noticias</code>.</li>
        <li><strong>Deixe o Ward postar neles.</strong> Se o canal for fechado, em
          <em>Editar canal → Permissões</em> adicione o <strong>Ward</strong> com
          <em>Ver canal</em>, <em>Enviar mensagens</em> e <em>Inserir links</em>.</li>
        <li><strong>Dica:</strong> deixe os canais só para leitura (tire <em>Enviar mensagens</em> do
          @everyone). Assim os avisos não se perdem no meio da conversa.</li>
        <li><strong>Volte aqui</strong>, atualize a página e escolha cada canal no aviso certo — ou
          use o botão abaixo, que preenche sozinho. As mudanças salvam sozinhas.</li>
      </ol>
      <div class="acoes-sugestao">
        ${
          algumAchado
            ? `<button class="botao" type="button" id="aplicar-sugestao">Preencher os canais com a sugestão</button>`
            : ""
        }
        <a class="botao vazado discreto" href="">Já criei os canais — atualizar a lista</a>
      </div>
      ${
        algumAchado
          ? `<p class="fraco">O botão escolhe os canais que achei pelo nome, liga os avisos e já salva.</p>
             <script>
               document.getElementById("aplicar-sugestao").addEventListener("click", function () {
                 var mapa = ${JSON.stringify(mapa)};
                 var form = document.getElementById("form-config");
                 Object.keys(mapa).forEach(function (campo) {
                   var select = form.querySelector('select[name="' + campo + '"]');
                   if (!select) return;
                   select.value = mapa[campo];
                   var ligar = form.querySelector('input[name="' + campo.replace("_channel_id", "_enabled") + '"]');
                   if (ligar) ligar.checked = true;
                   select.closest(".cartao").classList.add("destaque-sugestao");
                 });
                 form.dispatchEvent(new Event("change", { bubbles: true }));
                 form.scrollIntoView({ behavior: "smooth" });
               });
             </script>`
          : ""
      }
    </details>`;
}

// Escolha do formato do post de vídeo (cartão ou player), com prévia como a
// do patch: escondida até clicar em "Ver prévia".
function blocoFormatoVideo(config, campo = "youtube_formato", titulo = "Formato do post", origem = "Vídeo novo no canal oficial do LoL", canalYt = "League of Legends") {
  const formato = config[campo] === "player" ? "player" : "cartao";
  const opcao = (valor, nome, desc) => `
      <label class="fp-opcao">
        <input type="radio" name="${campo}" value="${valor}"${formato === valor ? " checked" : ""}>
        <span><strong>${nome}</strong><em>${desc}</em></span>
      </label>`;
  return `
    <div class="formato-video">
      <h3>${titulo}</h3>
      <div class="fp-opcoes">
        ${opcao("cartao", "Cartão", "Capa grande, título e botão para o YouTube")}
        ${opcao("player", "Player", "O vídeo toca dentro do Discord")}
      </div>
      <details class="fp-ver">
        <summary>Ver prévia</summary>
        <div class="fp-previa" aria-hidden="true">
          <div class="fp-msg fp-msg-video" data-parte="cartao">
            <small>🎬 ${origem}</small>
            <div class="fp-img">capa do vídeo</div>
            <b class="fp-titulo">Título do vídeo</b>
            <span class="fp-botao">▶ Assistir no YouTube</span>
          </div>
          <div class="fp-simples" data-parte="player">
            <small>🎬 ${origem}</small>
            <span class="fp-link">▶ Assistir</span>
            <div class="fp-youtube">
              <small>YouTube</small>
              <b>${canalYt}</b>
              <span class="fp-link">Título do vídeo</span>
              <div class="fp-img fp-play">▶</div>
            </div>
          </div>
        </div>
      </details>
      <script>
        (function () {
          var raiz = document.currentScript.closest(".formato-video");
          function atualizar() {
            var f = (raiz.querySelector('input[name="${campo}"]:checked') || {}).value || "cartao";
            raiz.querySelector('[data-parte="cartao"]').hidden = f !== "cartao";
            raiz.querySelector('[data-parte="player"]').hidden = f !== "player";
          }
          raiz.addEventListener("change", atualizar);
          atualizar();
        })();
      </script>
    </div>`;
}

// Escolha do formato do post de patch (completo, resumido, compacto) com os
// ajustes finos e uma prévia que muda na hora. Tudo salva sozinho (o
// formulário inteiro tem salvamento automático).
function blocoFormatoPatch(config) {
  const formato = ["completo", "resumido", "compacto"].includes(config.patch_formato) ? config.patch_formato : "completo";
  const ligado = (v) => v === undefined || v === null || Number(v) === 1;
  const opcao = (valor, nome, desc) => `
      <label class="fp-opcao">
        <input type="radio" name="patch_formato" value="${valor}"${formato === valor ? " checked" : ""}>
        <span><strong>${nome}</strong><em>${desc}</em></span>
      </label>`;
  const ajuste = (campo, texto, vale) => `
      <label class="fp-ajuste" data-vale="${vale}">
        <input type="checkbox" name="${campo}" ${ligado(config[campo]) ? "checked" : ""}>
        ${texto}
      </label>`;
  return `
    <div class="formato-patch">
      <h3>Formato do post</h3>
      <div class="fp-opcoes">
        ${opcao("completo", "Completo", "Tudo do patch, pode ocupar 2 ou 3 mensagens")}
        ${opcao("resumido", "Resumido", "Só os nomes do que mudou, em 1 mensagem")}
        ${opcao("compacto", "Compacto", "Título, números e o link, bem curto")}
      </div>
      <div class="fp-ajustes">
        ${ajuste("patch_arte", "Arte do patch e imagem de destaques", "completo resumido")}
        ${ajuste("patch_detalhes", "Linha com o detalhe de cada mudança", "completo")}
        ${ajuste("patch_skins", "Skins novas", "completo resumido")}
      </div>
      <details class="fp-ver">
        <summary>Ver prévia</summary>
      <div class="fp-previa" aria-hidden="true">
        <div class="fp-msg">
          <div class="fp-img" data-parte="arte">arte do patch</div>
          <b class="fp-titulo" data-parte="titulo">Patch 26.24</b>
          <b class="fp-titulo" data-parte="titulo-compacto">Saiu o patch 26.24</b>
          <p data-parte="intro" class="fp-intro">Resumo oficial da Riot sobre o patch…</p>
          <p data-parte="numeros">Mudanças em 14 campeões, 5 itens e 6 skins novas.</p>
          <div class="fp-img fp-baixa" data-parte="destaques">imagem de destaques</div>
          <div data-parte="lista-completa">
            <b>Campeões</b>
            <p><strong>Ahri</strong> · Q, R</p><small data-parte="detalhe">Q · Dano: 40/65/90 ⇒ 45/70/95</small>
            <p><strong>Garen</strong> · Atributos</p><small data-parte="detalhe">Vida base: 690 ⇒ 670</small>
            <b>Itens</b>
            <p><strong>Gume do Infinito</strong></p><small data-parte="detalhe">Dano crítico: 40% ⇒ 35%</small>
          </div>
          <div data-parte="lista-resumida">
            <p><strong>Campeões (14)</strong><br>Ahri, Garen, Jinx, Lee Sin, Lux e mais 9</p>
            <p><strong>Itens (5)</strong><br>Gume do Infinito, Coração de Aço e mais 3</p>
          </div>
          <div data-parte="skins">
            <b data-parte="skins-titulo">Skins novas</b>
            <div class="fp-skins" data-parte="skins-arte"><span></span><span></span><span></span></div>
            <p data-parte="skins-nomes"><strong>Skins novas (6)</strong><br>Ahri Florescer Espiritual, Lux Guardiã Estelar e mais 4</p>
          </div>
          <span class="fp-botao">Ler as notas completas</span>
        </div>
      </div>
      </details>
      <script>
        (function () {
          var raiz = document.currentScript.closest(".formato-patch");
          function q(s) { return raiz.querySelectorAll(s); }
          function liga(campo) { var c = raiz.querySelector('input[name="' + campo + '"]'); return c && c.checked; }
          function mostra(parte, sim) { q('[data-parte="' + parte + '"]').forEach(function (e) { e.hidden = !sim; }); }
          function atualizar() {
            var f = (raiz.querySelector('input[name="patch_formato"]:checked') || {}).value || "completo";
            q(".fp-ajuste").forEach(function (a) {
              var vale = a.dataset.vale.split(" ").indexOf(f) >= 0;
              a.classList.toggle("fp-off", !vale);
              a.title = vale ? "" : "Não muda nada no formato " + f;
            });
            var c = f === "completo", r = f === "resumido", k = f === "compacto";
            mostra("arte", !k && liga("patch_arte"));
            mostra("destaques", c && liga("patch_arte"));
            mostra("titulo", !k); mostra("titulo-compacto", k);
            mostra("intro", !k); mostra("numeros", k);
            mostra("lista-completa", c); mostra("lista-resumida", r);
            mostra("detalhe", c && liga("patch_detalhes"));
            mostra("skins", !k && liga("patch_skins"));
            mostra("skins-titulo", c); mostra("skins-arte", c); mostra("skins-nomes", r);
          }
          raiz.addEventListener("change", atualizar);
          atualizar();
        })();
      </script>
    </div>`;
}

export function formularioConfig(servidor, config, canais, salvo, status, noticias = [], cargos = []) {
  // Cargo opcional para marcar junto com cada aviso.
  const campoCargo = (nome) => `
        <label class="campo"><span>Marcar cargo <em class="opcional">opcional</em></span><select name="${nome}">${[
          `<option value="">— não marcar ninguém —</option>`,
          ...cargos.map(
            (c) => `<option value="${c.id}"${c.id === config[nome] ? " selected" : ""}>@${escapar(c.name)}</option>`
          ),
        ].join("")}</select></label>`;

  const opcoesCanais = (selecionado) =>
    [`<option value="">— escolher canal —</option>`]
      .concat(
        canais.map(
          (c) =>
            `<option value="${c.id}"${c.id === selecionado ? " selected" : ""}>#${escapar(c.name)}</option>`
        )
      )
      .join("");

  const bannerSalvo = salvo ? `<p class="banner">✓ Salvo!</p>` : "";
  const bannerStatus =
    status && MENSAGENS_STATUS[status]
      ? `<p class="banner${STATUS_DE_ATENCAO.has(status) ? " atencao" : ""}">${MENSAGENS_STATUS[status]}</p>`
      : "";

  return `
    <a class="voltar" href="/dashboard">← voltar</a>
    <h1>${escapar(servidor.name)}</h1>
    ${bannerSalvo}${bannerStatus}
    ${sugestaoDeCanais(config, canais)}
    <p class="fraco dica-cargo">Cada aviso pode <strong>marcar um cargo</strong> quando for postado (por exemplo
    <code>@Patch</code> ou <code>@Skins</code>) — é opcional. Para a marcação notificar as pessoas, o cargo precisa
    estar com <em>"Permitir que qualquer pessoa @mencione este cargo"</em> ligado nas configurações do cargo.</p>
    <nav class="periodos abas-avisos" id="abas-avisos" aria-label="Jogo dos avisos" hidden>
      <a href="#lol" data-aba="lol">⚔️ League of Legends</a>
      <a href="#wildrift" data-aba="wildrift">📱 Wild Rift</a>
      <a href="#pbe" data-aba="pbe">🧪 PBE (Spoilers)</a>
    </nav>
    <form method="POST" id="form-config">
      <div class="cartao">
        <h2>Aviso de patch novo</h2>
        ${avisoDeFalha(config.patch_last_error, config.patch_last_error_at)}
        <label class="interruptor">
          <input type="checkbox" name="patch_enabled" ${config.patch_enabled ? "checked" : ""}>
          Avisar quando sair patch novo
        </label>
        <label class="campo"><span>Canal</span><select name="patch_channel_id">${opcoesCanais(config.patch_channel_id)}</select></label>${campoCargo("patch_role_id")}
        <p class="fraco">Avisa só quando sai patch novo (a cada duas semanas, mais ou menos).</p>
        ${blocoFormatoPatch(config)}
        <button class="botao vazado discreto" type="submit" formaction="/dashboard/${servidor.id}/postar-patch">Postar patch agora</button>
      </div>
      <div class="cartao">
        <h2>Notícias oficiais</h2>
        ${avisoDeFalha(config.news_last_error, config.news_last_error_at)}
        <label class="interruptor">
          <input type="checkbox" name="news_enabled" ${config.news_enabled ? "checked" : ""}>
          Postar as notícias do site oficial
        </label>
        <label class="campo"><span>Canal</span><select name="news_channel_id">${opcoesCanais(config.news_channel_id)}</select></label>${campoCargo("news_role_id")}
        <p class="fraco">CBLOL e outros esports, skins, atualizações do jogo e
        comunicados, em português.</p>
        ${previaNoticias(servidor, noticias)}
      </div>
      <div class="cartao">
        <h2>Skins em promoção</h2>
        ${avisoDeFalha(config.sale_last_error, config.sale_last_error_at)}
        <label class="interruptor">
          <input type="checkbox" name="sale_enabled" ${config.sale_enabled ? "checked" : ""}>
          Avisar quando entrar promoção nova na loja
        </label>
        <label class="campo"><span>Canal</span><select name="sale_channel_id">${opcoesCanais(config.sale_channel_id)}</select></label>${campoCargo("sale_role_id")}
        <p class="fraco">A loja troca as skins em promoção uma vez por semana. O aviso traz cada
        skin com o preço cheio, o preço com desconto e até quando vale.</p>
        <button class="botao vazado discreto" type="submit" formaction="/dashboard/${servidor.id}/postar-promocoes">Postar promoções agora</button>
      </div>
      <div class="cartao">
        <h2>Skins novas</h2>
        ${avisoDeFalha(config.skins_last_error, config.skins_last_error_at)}
        <label class="interruptor">
          <input type="checkbox" name="skins_enabled" ${config.skins_enabled ? "checked" : ""}>
          Avisar quando chegarem skins novas ao jogo
        </label>
        <label class="campo"><span>Canal</span><select name="skins_channel_id">${opcoesCanais(config.skins_channel_id)}</select></label>${campoCargo("skins_role_id")}
        <p class="fraco">Sai junto com o patch em que as skins entram no jogo, com a arte de cada uma.</p>
        <div class="fp-ajustes">
          <label class="fp-ajuste">
            <input type="checkbox" name="youtube_spotlight" ${Number(config.youtube_spotlight ?? 1) ? "checked" : ""}>
            Incluir os vídeos do <a href="https://www.youtube.com/@SpotlightBrasil/videos" target="_blank" rel="noopener">Spotlight Brasil</a>: cada skin nova mostrada por completo e as falas em PT-BR, neste mesmo canal
          </label>
        </div>
        ${blocoFormatoVideo(config, "spotlight_formato", "Formato dos vídeos do Spotlight", "Spotlight Brasil", "Spotlight Brasil")}
      </div>
      <div class="cartao">
        <h2>Vídeos do YouTube</h2>
        ${avisoDeFalha(config.youtube_last_error, config.youtube_last_error_at)}
        <label class="interruptor">
          <input type="checkbox" name="youtube_enabled" ${config.youtube_enabled ? "checked" : ""}>
          Avisar os vídeos novos do canal oficial do LoL
        </label>
        <label class="campo"><span>Canal</span><select name="youtube_channel_id">${opcoesCanais(config.youtube_channel_id)}</select></label>${campoCargo("youtube_role_id")}
        <p class="fraco">Trailers, cinemáticas, clipes e lançamentos do
        <a href="https://www.youtube.com/@leagueoflegends/videos" target="_blank" rel="noopener">canal oficial</a>,
        no formato que você escolher abaixo.</p>
        ${blocoFormatoVideo(config)}
        <button class="botao vazado discreto" type="submit" formaction="/dashboard/${servidor.id}/postar-youtube">Postar último vídeo agora</button>
      </div>
      <div class="cartao" data-aba="pbe">
        <h2>Spoilers</h2>
        ${avisoDeFalha(config.pbe_last_error, config.pbe_last_error_at)}
        <label class="interruptor">
          <input type="checkbox" name="pbe_enabled" ${config.pbe_enabled ? "checked" : ""}>
          Avisar os spoilers: skins e ícones novos que chegam ao PBE
        </label>
        <label class="campo"><span>Canal</span><select name="pbe_channel_id">${opcoesCanais(config.pbe_channel_id)}</select></label>${campoCargo("pbe_role_id")}
        <p class="fraco">Opcional. O PBE é o servidor de testes da Riot: o que aparece lá chega ao LoL
        uma ou duas atualizações depois. O aviso traz a arte de cada skin nova em destaque e os ícones novos.</p>
        <button class="botao vazado discreto" type="submit" formaction="/dashboard/${servidor.id}/postar-pbe">Postar últimos spoilers</button>
      </div>
${!temWildRiftCompleto(servidor.id) ? "" : `
      <div class="cartao" data-aba="wildrift">
        <h2>🎮 Builds do Wild Rift <span class="selo-novo">Novo</span></h2>
        <label class="interruptor">
          <input type="checkbox" name="wrcomandos_enabled" ${Number(config.wrcomandos_enabled ?? 0) ? "checked" : ""}>
          Mostrar os comandos do Wild Rift neste servidor
        </label>
        <p><code>/wr-build</code> traz itens, runas, feitiços e habilidades por rota.
        <code>/wr-build-aram</code> traz a build do ARAM e do AAA ARAM.</p>
        <p class="fraco">Desligado, os comandos nem aparecem no Discord. O <code>/build</code> do LoL de PC continua igual
        nos dois casos. Qualquer pessoa do servidor pode usar, e só ela vê a resposta.</p>
      </div>
`}      <div class="cartao" data-aba="wildrift">
        <h2>📄 Aviso de patch novo <span class="selo-novo">Novo</span></h2>
        ${avisoDeFalha(config.wrpatch_last_error, config.wrpatch_last_error_at)}
        <label class="interruptor">
          <input type="checkbox" name="wrpatch_enabled" ${config.wrpatch_enabled ? "checked" : ""}>
          Avisar quando sair patch novo
        </label>
        <label class="campo"><span>Canal</span><select name="wrpatch_channel_id">${opcoesCanais(config.wrpatch_channel_id)}</select></label>${campoCargo("wrpatch_role_id")}
        <p class="fraco">Avisa só quando sai patch novo do Wild Rift (7.3h, 8.0…), com as mudanças de campeões, itens e modos
        detalhadas. Ao ligar, o patch atual já chega no canal.</p>
        <button class="botao vazado discreto" type="submit" formaction="/dashboard/${servidor.id}/postar-wrpatch">Postar patch agora</button>
      </div>
      <div class="cartao" data-aba="wildrift">
        <h2>✨ Novidades do Wild Rift <span class="selo-novo">Novo</span></h2>
        ${avisoDeFalha(config.wildrift_last_error, config.wildrift_last_error_at)}${avisoDeFalha(config.wrsocial_last_error, config.wrsocial_last_error_at)}
        <label class="interruptor">
          <input type="checkbox" name="wildrift_enabled" ${config.wildrift_enabled ? "checked" : ""}>
          Avisar as novidades do site oficial
        </label>
        <label class="campo"><span>Canal</span><select name="wildrift_channel_id">${opcoesCanais(config.wildrift_channel_id)}</select></label>${campoCargo("wildrift_role_id")}
        <div class="fp-ajustes">
          <label class="fp-ajuste">
            <input type="checkbox" name="wildrift_torneios" ${Number(config.wildrift_torneios) ? "checked" : ""}>
            Incluir os Torneios de Comunidade (saem toda semana)
          </label>
          <label class="fp-ajuste">
            <input type="checkbox" name="wrsocial_enabled" ${Number(config.wrsocial_enabled) ? "checked" : ""}>
            Extra: incluir também as publicações do YouTube (quase todo dia)
          </label>
        </div>
        <p class="fraco">Cada post do <a href="https://wildrift.leagueoflegends.com/pt-br/news/" target="_blank" rel="noopener">site oficial do Wild Rift</a>:
        campeões novos, eventos, prévias e comunicados, com imagem, resumo e link. As notas de atualização
        não entram aqui, vão só no aviso de patch. O extra do YouTube traz as imagens e os vídeos curtos do <a href="https://www.youtube.com/@wildriftBR/posts" target="_blank" rel="noopener">Wild Rift Brasil</a>, no mesmo canal.</p>
        <button class="botao vazado discreto" type="submit" formaction="/dashboard/${servidor.id}/postar-wildrift">Postar última novidade</button>
      </div>
${!temWildRiftCompleto(servidor.id) ? "" : `
      <div class="cartao" data-aba="wildrift">
        <h2>🎨 Skins novas do Wild Rift <span class="selo-novo">Novo</span></h2>
        ${avisoDeFalha(config.wrskins_last_error, config.wrskins_last_error_at)}
        <label class="interruptor">
          <input type="checkbox" name="wrskins_enabled" ${config.wrskins_enabled ? "checked" : ""}>
          Avisar cada skin nova, com o vídeo dela
        </label>
        <label class="campo"><span>Canal</span><select name="wrskins_channel_id">${opcoesCanais(config.wrskins_channel_id)}</select></label>${campoCargo("wrskins_role_id")}
        <p class="fraco">Cada skin mostrada por completo dentro do jogo, pelo <a href="https://www.youtube.com/@SkinSpotlightsWildRift/videos" target="_blank" rel="noopener">SkinSpotlights Wild Rift</a>.</p>
        ${blocoFormatoVideo(config, "wrskins_formato", "Formato do post", "Skin nova do Wild Rift", "SkinSpotlights Wild Rift")}
        <button class="botao vazado discreto" type="submit" formaction="/dashboard/${servidor.id}/postar-wrskins">Postar última skin</button>
      </div>
      <div class="cartao" data-aba="wildrift">
        <h2>🎬 Vídeos do Wild Rift <span class="selo-novo">Novo</span></h2>
        ${avisoDeFalha(config.wrvideos_last_error, config.wrvideos_last_error_at)}
        <label class="interruptor">
          <input type="checkbox" name="wrvideos_enabled" ${config.wrvideos_enabled ? "checked" : ""}>
          Avisar os vídeos novos do canal oficial
        </label>
        <label class="campo"><span>Canal</span><select name="wrvideos_channel_id">${opcoesCanais(config.wrvideos_channel_id)}</select></label>${campoCargo("wrvideos_role_id")}
        <p class="fraco">Trailers, prévias de atualização e apresentação de campeões do <a href="https://www.youtube.com/@wildriftBR/videos" target="_blank" rel="noopener">canal oficial brasileiro</a>.</p>
        ${blocoFormatoVideo(config, "wrvideos_formato", "Formato do post", "Vídeo novo do Wild Rift", "WildRiftBR")}
        <button class="botao vazado discreto" type="submit" formaction="/dashboard/${servidor.id}/postar-wrvideos">Postar último vídeo</button>
      </div>
`}      <div class="cartao">
        <h2>Build do meta</h2>
        <p>Não precisa configurar: qualquer pessoa do servidor pode usar
        <code>/build</code> (ou <code>/build-aram</code>) em qualquer canal onde o Ward consiga responder.</p>
        <p class="fraco">Também dá para ver pelo site: <a href="/build">lista de builds</a>.</p>
      </div>
      <button class="botao" type="submit">Salvar</button>
      <p class="fraco" id="aviso-autosave">As mudanças salvam sozinhas assim que você marca ou escolhe algo.</p>
      <div class="toast-salvo" id="toast-salvo" role="status" aria-live="polite" hidden></div>
      <script>
        (function () {
          var nav = document.getElementById("abas-avisos");
          var cartoes = document.querySelectorAll("#form-config > .cartao");
          if (!nav) return;
          nav.hidden = false;
          var status = new URLSearchParams(location.search).get("status");
          var inicial = (location.hash || "").slice(1) || (/^w(ildrift|r)/.test(status || "") ? "wildrift" : status === "pbe" ? "pbe" : "lol");
          function mostrar(aba) {
            if (!/^(lol|wildrift|pbe)$/.test(aba)) aba = "lol";
            cartoes.forEach(function (c) { c.hidden = (c.getAttribute("data-aba") || "lol") !== aba; });
            nav.querySelectorAll("a").forEach(function (a) {
              var ativo = a.getAttribute("data-aba") === aba;
              a.classList.toggle("ativo", ativo);
              if (ativo) a.setAttribute("aria-current", "true"); else a.removeAttribute("aria-current");
            });
          }
          nav.addEventListener("click", function (e) {
            var a = e.target.closest("a[data-aba]");
            if (!a) return;
            e.preventDefault();
            history.replaceState(null, "", "#" + a.getAttribute("data-aba"));
            mostrar(a.getAttribute("data-aba"));
          });
          mostrar(inicial);
        })();
      </script>
      <script>
        (function () {
          var form = document.getElementById("form-config");
          var toast = document.getElementById("toast-salvo");
          if (!form || !window.fetch) return;
          var timer = null, salvando = false, pendente = false, esconder = null;
          function aviso(texto, erro) {
            toast.textContent = texto;
            toast.className = "toast-salvo" + (erro ? " erro" : "");
            toast.hidden = false;
            clearTimeout(esconder);
            if (!erro) esconder = setTimeout(function () { toast.hidden = true; }, 2200);
          }
          function salvar() {
            if (salvando) { pendente = true; return; }
            salvando = true;
            aviso("Salvando…");
            fetch(form.action || location.href, { method: "POST", body: new FormData(form), headers: { "X-Autosave": "1" }, credentials: "same-origin" })
              .then(function (r) { if (!r.ok) throw new Error(r.status); return r.json(); }).then(function (d) { aviso(d.aviso || "✓ Salvo", !!d.aviso); })
              .catch(function () { aviso("Não consegui salvar — tenta de novo ou clique em Salvar lá embaixo.", true); })
              .finally(function () { salvando = false; if (pendente) { pendente = false; salvar(); } });
          }
          // Caixinha, lista de canal ou de cargo: salva 0,4 s depois da última mudança.
          form.addEventListener("change", function () { clearTimeout(timer); timer = setTimeout(salvar, 400); });
        })();
      </script>
    </form>
  `;
}

// Página das skins em promoção (/promocoes): a arte de cada uma, preço cheio
// riscado, preço com desconto e um botão para a página do campeão no site
// oficial, onde ficam todas as skins dele. Os dados vêm do OP.GG (o mesmo
// aviso do Discord) e são atualizados pelo cron.
export function paginaPromocoes(dados) {
  const lista = dados?.lista ?? [];
  const fim = dados?.termina ? new Date(dados.termina) : null;
  const dataFim = fim
    ? fim.toLocaleDateString("pt-BR", { weekday: "long", day: "2-digit", month: "long", timeZone: "America/Sao_Paulo" })
    : null;
  const cartoes = lista
    .map((s) => {
      const arte = s.arquivoCampeao
        ? `${DDRAGON}/cdn/img/champion/loading/${escapar(s.arquivoCampeao)}_${s.skinId % 1000}.jpg`
        : "";
      const pagina = s.arquivoCampeao
        ? `https://www.leagueoflegends.com/pt-br/champions/${escapar(s.arquivoCampeao.toLowerCase())}/`
        : "https://www.leagueoflegends.com/pt-br/champions/";
      return `
        <article class="promo">
          <a class="promo-arte" href="${pagina}" target="_blank" rel="noopener">
            ${arte ? `<img src="${arte}" alt="${escapar(s.nome)}" loading="lazy" width="308" height="560">` : ""}
            <span class="promo-desconto">-${s.desconto}%</span>
          </a>
          <div class="promo-corpo">
            <h3>${escapar(s.nome)}</h3>
            <p class="promo-preco"><s>${s.precoCheio} RP</s> <strong>${s.preco} RP</strong></p>
            <a class="botao vazado discreto" href="${pagina}" target="_blank" rel="noopener">Ver no site do LoL ↗</a>
          </div>
        </article>`;
    })
    .join("");

  return `
    <a class="voltar" href="/">← início</a>
    <h1>Skins em promoção</h1>
    <p class="fraco">${
      dataFim ? `A promoção da semana vai até <strong>${escapar(dataFim)}</strong>.` : "Promoção da semana na loja do League of Legends."
    } Preços em RP; a lista muda toda semana.</p>
    ${
      lista.length
        ? `<div class="promos">${cartoes}</div>`
        : `<div class="cartao"><p>Não consegui carregar as promoções agora. Tenta de novo em alguns minutos.</p></div>`
    }
    <div class="cartao">
      <h2>Receba no seu Discord</h2>
      <p>O Ward posta a promoção nova no canal que você escolher, toda semana, sem ninguém precisar lembrar.</p>
      <a class="botao" href="/convidar">Adicionar ao Discord</a>
    </div>
    <p class="aviso">Dados de preço: OP.GG. Arte das skins: Riot Games. O Ward não é endossado pela Riot Games.</p>
  `;
}

// Depois de adicionar o bot, o Discord traz a pessoa de volta para cá.
// O próximo passo que importa é escolher os canais — sem isso o Ward não
// posta nada sozinho.
export function paginaConviteObrigado(guildId) {
  return `
    <div class="centro">
      <h1>O Ward chegou no seu servidor!</h1>
      <div class="ornamento"><i></i></div>
      <p>Falta um passo: escolher em qual canal cada aviso deve chegar (patch, notícias, skins e vídeos).
      Leva menos de um minuto.</p>
      <p><a class="botao destaque" href="/dashboard/${escapar(guildId)}">Configurar os avisos agora</a></p>
      <div class="cartao" style="text-align:left">
        <h2>Já dá para usar no Discord</h2>
        <ul>
          <li><code>/build Jinx</code> — a build do meta no patch, com itens, runas e habilidades</li>
          <li><code>/build-aram Jinx</code> — o mesmo para o ARAM</li>
          <li><code>/counter Fizz</code> — contra quem o campeão vai bem e contra quem sofre</li>
          <li><code>/patch</code> — o resumo do patch atual</li>
        </ul>
        <p class="fraco">Os comandos aparecem para todo mundo do servidor em até alguns minutos.</p>
      </div>
    </div>`;
}

// Quem somos: de onde veio o Ward, o que ele faz e quem cuida dele. O cartão
// do criador imita um perfil do Discord (faixa no alto, avatar redondo
// "furando" a faixa, bolinha de status e o "Sobre mim").
// Convite permanente do servidor de ajuda e sugestões do Ward.
export const SUPORTE = "https://discord.gg/RcTKhsbpRC";

// Portfólio do criador, com os outros projetos dele.
const PORTFOLIO = "https://portfolio-rafaelcorreia.pages.dev/";

export function paginaQuemSomos(vitrine) {
  const icone = (miolo) =>
    `<span class="pilar-icone" aria-hidden="true"><svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.7" stroke-linejoin="round" stroke-linecap="round">${miolo}</svg></span>`;
  const pilar = (titulo, texto, desenho) => `
      <div class="sobre-pilar" data-sobe="0">
        ${icone(desenho)}
        <h2>${titulo}</h2>
        <p>${texto}</p>
      </div>`;
  // Números ao vivo do Ward (os mesmos da inicial). Sem dados, a faixa some.
  const alcance = vitrine?.alcance;
  const n = (v) => Number(v ?? 0).toLocaleString("pt-BR");
  const numero = (valor, rotulo) => `<div class="sobre-numero"><strong>${valor}</strong><span>${rotulo}</span></div>`;
  const numeros = alcance?.servidores
    ? `<div class="sobre-numeros">
        ${numero(n(alcance.servidores), "servidores usando o Ward")}
        ${numero(n(alcance.membros), "jogadores alcançados")}
        ${numero(n(vitrine?.comandos), "comandos usados")}
      </div>`
    : "";
  return `
    <style>
      .sobre-topo { text-align: center; max-width: 640px; margin: 0 auto 28px; }
      .sobre-topo h1 { margin-bottom: 10px; }
      .sobre-topo p { font-size: 1.05rem; line-height: 1.7; margin: 0; }

      .sobre-numeros { display: grid; grid-template-columns: repeat(3, minmax(0, 1fr)); gap: 14px; margin: 0 0 18px; }
      .sobre-numero {
        text-align: center; padding: 18px 10px; border-radius: 12px;
        background: var(--superficie-2); border: 1px solid var(--linha);
      }
      .sobre-numero strong { display: block; font-family: "Big Shoulders Display", "Arial Narrow", sans-serif; font-weight: 800; font-size: 2.3rem; line-height: 1.1; color: var(--latao-claro); }
      .sobre-numero span { display: block; margin-top: 4px; font-size: .85rem; color: var(--texto-fraco); }

      .sobre-pilares { display: grid; grid-template-columns: repeat(3, minmax(0, 1fr)); gap: 14px; margin: 0 0 44px; }
      .sobre-pilar h2 { font-size: 1.1rem; margin-bottom: 6px; }
      .sobre-pilar p { margin: 0; color: var(--texto-fraco); line-height: 1.55; font-size: .92rem; }
      .sobre-titulo { text-align: center; margin: 0 0 16px; }

      .perfil {
        display: grid; grid-template-columns: auto minmax(0, 1fr); gap: 26px; align-items: center;
        margin: 0 0 44px; padding: 26px 28px; border-radius: 14px;
        background:
          radial-gradient(90% 140% at 0% 0%, color-mix(in srgb, var(--verde) 14%, transparent) 0%, transparent 60%),
          var(--superficie-2);
        border: 1px solid var(--linha);
      }
      .perfil-avatar {
        position: relative; width: 128px; height: 128px; border-radius: 50%; flex: none;
        background: radial-gradient(circle at 50% 40%, #2a3134 0%, #14181a 100%);
        box-shadow: 0 0 0 3px var(--superficie-2), 0 0 0 5px color-mix(in srgb, var(--verde) 70%, transparent);
      }
      .perfil-avatar img { width: 100%; height: 100%; border-radius: 50%; object-fit: cover; transform: scale(1.12); }
      .perfil-nome { margin: 0; font-size: 1.6rem; line-height: 1.15; }
      .perfil-cargo { margin: 2px 0 0; color: var(--verde); font-size: .95rem; }
      .perfil-texto { margin: 12px 0 0; line-height: 1.65; color: var(--texto); }
      .perfil-rodape { margin-top: 16px; display: flex; flex-wrap: wrap; align-items: center; gap: 10px 16px; }
      .perfil-selos { display: flex; flex-wrap: wrap; gap: 6px; margin: 0; padding: 0; list-style: none; }
      .perfil-selos li { font-size: .76rem; padding: 4px 11px; border-radius: 999px; color: var(--texto-fraco); border: 1px solid var(--linha); }
      .perfil-links { display: flex; gap: 14px; margin-left: auto; }
      .perfil-links a { font-size: .9rem; color: var(--latao-claro); text-decoration: none; }
      .perfil-links a:hover { text-decoration: underline; }

      .sobre-fins { display: grid; grid-template-columns: repeat(2, minmax(0, 1fr)); gap: 14px; margin-bottom: 40px; }
      main.conteudo .sobre-fins .cartao { margin: 0; display: flex; flex-direction: column; align-items: center; text-align: center; }
      main.conteudo .sobre-fins .cartao p { flex: 1; }

      @media (max-width: 720px) {
        .sobre-pilares, .sobre-fins { grid-template-columns: 1fr; }
      }
      @media (max-width: 620px) {
        .sobre-numeros { gap: 8px; }
        .sobre-numero { padding: 12px 4px; }
        .sobre-numero strong { font-size: 1.35rem; }
        .sobre-numero span { font-size: .72rem; }
        .sobre-pilares { gap: 10px; margin-bottom: 32px; }
        .sobre-pilar { text-align: center; }
        .perfil { grid-template-columns: 1fr; justify-items: center; text-align: center; gap: 14px; padding: 22px 16px; }
        .perfil-avatar { width: 104px; height: 104px; }
        .perfil-rodape { flex-direction: column; }
        .perfil-selos { justify-content: center; }
        .perfil-links { margin-left: 0; }
      }
      .sobre-abre { display: grid; grid-template-columns: minmax(0, 1.35fr) minmax(0, 1fr); gap: clamp(28px, 5vw, 64px); align-items: center; margin: 8px 0 44px; }
      .sobre-abre.so { grid-template-columns: minmax(0, 1fr); }
      .sobre-abre .sobre-topo { text-align: left; margin: 0; max-width: 620px; }
      .sobre-abre .ornamento { justify-content: flex-start; }
      .sobre-abre .ornamento::before { display: none; }
      .sobre-abre .sobre-topo p { font-size: 1.15rem; }
      .sobre-abre .sobre-numeros { grid-template-columns: minmax(0, 1fr); margin: 0; padding: 6px 28px; }
      .sobre-abre .sobre-numero { display: flex; align-items: baseline; justify-content: space-between; gap: 16px; padding: 16px 0; text-align: right; }
      .sobre-abre .sobre-numero + .sobre-numero { border-left: 0; border-top: 1px solid var(--latao-escuro); }
      .sobre-abre .sobre-numero strong { font-size: clamp(1.9rem, 4vw, 3rem); }
      .sobre-abre .sobre-numero span { margin: 0; }
      .sobre-pilares .sobre-pilar { padding: 4px 26px; border-left: 1px solid var(--latao-escuro); }
      .sobre-pilares .sobre-pilar:first-child { padding-left: 0; border-left: 0; }
      @media (max-width: 760px) {
        .sobre-abre { grid-template-columns: minmax(0, 1fr); gap: 20px; margin-bottom: 28px; }
        .sobre-pilares .sobre-pilar, .sobre-pilares .sobre-pilar:first-child { padding: 14px 0 0; border-left: 0; border-top: 1px solid var(--latao-escuro); }
      }
      .outros{display:flex;align-items:center;justify-content:space-between;gap:16px 32px;margin:0 0 40px;padding:24px 32px}
      .outros::before{content:"";position:absolute;inset:1.5px;z-index:-1;clip-path:var(--degrau);background:linear-gradient(180deg,var(--superficie-2),var(--superficie))}
      .outros h2{margin:0 0 4px;color:var(--latao-claro)}
      .outros p{margin:0;line-height:1.5}
      .outros .botao{flex:none}
      @media (max-width: 720px) {
        .outros{flex-direction:column;align-items:center;text-align:center;padding:20px 18px;margin-bottom:28px}
      }
      .sobre-numeros{gap:0;padding:4px 0}.sobre-numero{background:none;border:0;border-radius:0;padding:26px 10px}.sobre-numero+.sobre-numero{border-left:1px solid var(--latao-escuro)}
      .sobre-numero strong{font-size:clamp(1.9rem,5vw,3.8rem)}.sobre-numero span{font-size:1rem}
      .sobre-pilar h2{font-size:1.4rem;color:var(--latao-claro)}.sobre-pilar p{font-size:1rem}
      .perfil{padding:40px 44px;gap:44px;border:0;background:linear-gradient(160deg,var(--latao) 0,var(--latao-escuro) 26%,var(--latao-escuro) 74%,var(--latao) 100%)}.perfil::before{background:radial-gradient(70% 130% at 0 0,color-mix(in srgb,var(--verde) 22%,transparent),transparent 62%),var(--superficie-2)}
      .perfil-avatar{width:210px;height:210px}.perfil-nome{font-size:2.6rem}.perfil-cargo,.perfil-texto{font-size:1.08rem}
      .perfil-selos li{border-radius:0;font-size:.95rem;padding:6px 14px}.perfil-links a{font-size:1.05rem}
      .perfil{margin-bottom:36px}.sobre-pilares{gap:0;margin-bottom:36px}.sobre-titulo{margin:0 0 20px;text-align:left}
      @media (max-width: 620px) {
        .perfil{padding:28px 20px;gap:20px}.perfil-avatar{width:150px;height:150px}
      }
    </style>

    <style>${EFEITOS_CSS}${ALEGRIA_CSS}</style>
    <a class="voltar" href="/">← início</a>
    <div class="sobre-abre${numeros ? "" : " so"}">
      <div class="sobre-topo">
        <h1 data-sobe="0">Quem somos</h1>
        <div class="ornamento"><i></i></div>
        <p data-sobe="0.15">O Ward leva o League of Legends e o Wild Rift para dentro do seu Discord: patch, notícias, promoções, builds e counters, em português e sem sair da call.</p>
      </div>
      ${numeros}
    </div>

    <h2 class="sobre-titulo" data-sobe="0">Quem cuida do Ward</h2>
    <article class="perfil" data-sobe="0.1">
      <div class="perfil-avatar">
        <img src="/criador.webp" alt="Fantasma de capuz verde, o personagem do criador do Ward" width="128" height="128">
      </div>
      <div>
        <h3 class="perfil-nome">Rafael</h3>
        <p class="perfil-cargo">Criador do Ward</p>
        <p class="perfil-texto">Jogador de LoL e usuário de Discord há muito tempo. Criei o Ward para ninguém precisar sair da call
        para saber o que mudou, e hoje cuido do bot e do site com base no que as comunidades pedem.</p>
        <div class="perfil-rodape">
          <ul class="perfil-selos">
            <li>Desenvolvedor</li>
            <li>Jogador de LoL</li>
          </ul>
          <div class="perfil-links">
            <a href="https://discord.com/users/360283677139402752" target="_blank" rel="noopener">Discord ↗</a>
            <a href="https://github.com/rafaelsilvacorreia22" target="_blank" rel="noopener">GitHub ↗</a>
          </div>
        </div>
      </div>
    </article>

    <section class="moldura outros" data-sobe="0">
      <div>
        <h2>Outros projetos</h2>
        <p>O Ward não é o único. Veja no meu portfólio o que mais eu ando criando.</p>
      </div>
      <a class="botao vazado" href="${PORTFOLIO}" target="_blank" rel="noopener">Conhecer ↗</a>
    </section>

    <div class="sobre-pilares">
      ${pilar("Feito no Brasil", "Projeto brasileiro e independente, pensado para as comunidades daqui.", '<path class="ic-coracao" d="M12 20.5S3.5 15.6 3.5 9.4A4.6 4.6 0 0 1 12 7a4.6 4.6 0 0 1 8.500 2.400C20.500 15.600 12 20.500 12 20.500Z"/>')}
      ${pilar("Sem vínculo com a Riot", "Usa as fontes públicas do jogo, organizadas para chegar mais rápido.", '<path class="ic-raio" d="M13.500 2.500 5 13.500h6l-1.500 8L19 10h-6.500Z"/>')}
      ${pilar("Gratuito e aberto", "Não custa nada, e o código é aberto no <a href=\"https://github.com/rafaelsilvacorreia22/ward-bot\" target=\"_blank\" rel=\"noopener\">GitHub</a>.", '<path d="M4.500 11.500v9h15v-9M12 11.500v9"/><g class="ic-tampa"><path d="M3 7.500h18v4H3zM12 7.500C9 7.500 6.500 6 7.500 4s4 0 4.500 3.500C12.500 4 15.500 2 16.500 4S15 7.500 12 7.500Z"/></g>')}
    </div>

    <div class="sobre-fins">
      <div class="cartao" data-sobe="0">
        <h2>Servidor de suporte</h2>
        <p>Dúvidas, erros e ideias para o Ward, cada assunto no seu fórum. As novidades do bot saem por lá.</p>
        <a class="botao vazado" href="${SUPORTE}" target="_blank" rel="noopener">Entrar no servidor ↗</a>
      </div>
      <div class="cartao convite" data-sobe="0">
        <h2>Leve o Ward para a sua comunidade</h2>
        <p>Leva menos de um minuto para adicionar e escolher os canais.</p>
        <a class="botao destaque" href="/convidar?ref=quem-somos">Adicionar ao Discord</a>
      </div>
    </div>
    ${rodape()}
    <div class="sobre-palco">
      <p class="balao" aria-hidden="true"><span>Miau! Eu sou a mascote do Ward.</span></p>
      <button class="mascote" type="button" aria-label="Fazer a gata do Ward pular"><img src="/arte/gata.webp" alt="" width="460" height="490"><svg class="veia" viewBox="0 0 32 32" fill="none" stroke="#ff4d3d" stroke-width="4" stroke-linecap="round" aria-hidden="true"><path d="M12 3c0 6-3 9-9 9M20 3c0 6 3 9 9 9M12 29c0-6-3-9-9-9M20 29c0-6 3-9 9-9"/></svg></button>
    </div>
    <script>${EFEITOS_JS}${ALEGRIA_JS}</script>`;
}

export function paginaConviteCancelado() {
  return `
    <div class="centro">
      <h1>O Ward não foi adicionado</h1>
      <div class="ornamento"><i></i></div>
      <p>A autorização foi cancelada ou nenhum servidor foi escolhido. Para adicionar, você precisa ter
      permissão de <strong>Gerenciar servidor</strong> no servidor escolhido.</p>
      <p><a class="botao destaque" href="/convidar">Tentar de novo</a> <a class="botao vazado" href="/">Voltar ao início</a></p>
    </div>`;
}

// Lista pública de campeões, cada um levando à sua build. No topo, o melhor
// campeão de cada rota no patch (OP.GG); depois busca, filtro por classe e a
// grade. Busca e filtro são só no navegador: a lista inteira já vem na página.
const CLASSES = [
  ["Fighter", "Lutador"],
  ["Mage", "Mago"],
  ["Assassin", "Assassino"],
  ["Marksman", "Atirador"],
  ["Support", "Suporte"],
  ["Tank", "Tanque"],
];

// Troca entre os dois jogos: as builds de um não valem no outro.
const abasDeJogo = (atual) => `
    <nav class="periodos abas-jogo" aria-label="Builds e counters">
      <a href="/build"${atual === "lol" ? ' class="ativo" aria-current="page"' : ""}>League of Legends <small>PC</small></a>
      <a href="/wild-rift"${atual === "wr" ? ' class="ativo" aria-current="page"' : ""}>Wild Rift <small>celular</small></a>
      <a href="/counter"${atual === "counter" ? ' class="ativo" aria-current="page"' : ""}>Counters <small>PC</small></a>
    </nav>`;

// "jogo" é "lol" ou "wr"; no Wild Rift cada campeão traz a "chave" dele no
// banco, e quem não existe no LoL (Norra) vem sem arquivoImagem.
export function paginaListaBuilds(campeoes, versao, destaques = [], { jogo = "lol", patch = versaoPublica(versao).split(".").slice(0, 2).join(".") } = {}) {
  const wr = jogo === "wr";
  const counter = jogo === "counter";
  const ordenados = campeoes.slice().sort((a, b) => a.nome.localeCompare(b.nome, "pt-BR"));
  const icone = (c) => `${DDRAGON}/cdn/${escapar(versao)}/img/champion/${escapar(c.arquivoImagem)}.png`;
  const link = (c) => (wr ? `/wild-rift/${encodeURIComponent(c.chave)}` : `/${counter ? "counter" : "build"}/${encodeURIComponent(c.arquivoImagem)}`);
  const itens = ordenados
    .map(
      (c) => `<a href="${link(c)}" data-nome="${normalizarNome(c.nome)}" data-classes="${escapar((c.classes ?? []).join(" "))}">
        ${c.arquivoImagem ? `<img src="${icone(c)}" alt="" width="56" height="56" loading="lazy">` : `<b class="sem-icone" aria-hidden="true">${escapar(c.nome[0])}</b>`}
        ${escapar(c.nome)}</a>`
    )
    .join("");

  const porNome = new Map(campeoes.map((c) => [c.nome.toLowerCase(), c]));
  const cartoes = destaques
    .map((d) => ({ ...d, campeao: porNome.get(String(d.nome).toLowerCase()) }))
    .filter((d) => d.campeao?.arquivoImagem)
    .map(
      (d) => `<a class="destaque-rota" href="${link(d.campeao)}">
        <img src="${DDRAGON}/cdn/img/champion/centered/${escapar(d.campeao.arquivoImagem)}_0.jpg" alt="" loading="lazy">
        <span><small>${escapar(d.rota)}</small><b>${escapar(d.campeao.nome)}</b>${
          d.taxa ? `<em>${Math.round(d.taxa * 100)}% de vitória</em>` : ""
        }</span></a>`
    )
    .join("");

  const contar = (tag) => campeoes.filter((c) => (c.classes ?? []).includes(tag)).length;
  const filtros = [`<button type="button" class="ativo" aria-pressed="true" data-classe="">Todos <span>${campeoes.length}</span></button>`]
    .concat(CLASSES.map(([tag, nome]) => `<button type="button" aria-pressed="false" data-classe="${tag}">${nome} <span>${contar(tag)}</span></button>`))
    .join("");

  return `
    <a class="voltar" href="/">← início</a>
    <h1 class="titulo-builds">${counter ? "Counters do League of Legends" : `Builds do ${wr ? "Wild Rift" : "League of Legends"}`}${patch ? ` <span class="selo-patch">Patch ${escapar(patch)}</span>` : ""}</h1>
    ${abasDeJogo(jogo)}
    <p class="aviso">${
      wr
        ? "Só para o Wild Rift, o jogo de celular. Escolha um campeão para ver itens, runas e habilidades."
        : counter
          ? "Quem ganha de quem no LoL do PC. Escolha um campeão para ver contra quem ele sofre e contra quem vai bem."
          : "Só para o League of Legends do PC. Escolha um campeão para ver itens, runas e habilidades."
    }</p>
    <input class="busca" id="busca" type="search" placeholder="Buscar campeão..." aria-label="Buscar campeão" autocomplete="off" enterkeyhint="go">
    <div class="filtro-classes" id="classes" role="group" aria-label="Filtrar por classe">${filtros}</div>
    ${cartoes ? `<section id="em-alta"><h2 class="sub-builds">Em alta neste patch</h2><div class="destaques-rota">${cartoes}</div></section>` : ""}
    <div class="grade-campeoes" id="grade">${itens}</div>
    <p class="sem-resultado" id="vazio" hidden>Nenhum campeão encontrado.</p>
    <script>
      (function () {
        var busca = document.getElementById("busca"), classe = "";
        var links = document.querySelectorAll("#grade a"), vazio = document.getElementById("vazio"), alta = document.getElementById("em-alta");
        function filtrar() {
          // Sem acento, espaço, ponto nem apóstrofo, igual ao data-nome.
          var alvo = busca.value.normalize("NFD").replace(/[^a-z0-9]/gi, "").toLowerCase(), visiveis = 0;
          links.forEach(function (a) {
            var ok = a.dataset.nome.indexOf(alvo) >= 0 && (!classe || (" " + a.dataset.classes + " ").indexOf(" " + classe + " ") >= 0);
            a.style.display = ok ? "" : "none";
            if (ok) visiveis++;
          });
          vazio.hidden = visiveis > 0;
          // Filtrando, o "Em alta" sai do caminho e o resultado sobe.
          if (alta) alta.hidden = Boolean(alvo || classe);
        }
        // Enter abre o primeiro resultado.
        busca.addEventListener("keydown", function (e) {
          if (e.key !== "Enter" || !busca.value.trim()) return;
          for (var i = 0; i < links.length; i++) if (links[i].style.display !== "none") return links[i].click();
        });
        busca.addEventListener("input", filtrar);
        document.getElementById("classes").addEventListener("click", function (e) {
          var b = e.target.closest("button");
          if (!b) return;
          classe = b.dataset.classe;
          document.querySelectorAll("#classes button").forEach(function (x) { x.classList.toggle("ativo", x === b); x.setAttribute("aria-pressed", x === b); });
          filtrar();
        });
      })();
    </script>
  `;
}

// Logo abaixo do topo da build: copiar o endereço e o que quer dizer o Tier.
const barraDaBuild = (caminho, tier = "") => `
    <div class="barra-build">
      <button class="copiar" type="button" data-copiar="${SITE}${escapar(caminho)}">🔗 Copiar link</button>
      ${tier}
    </div>`;
const explicarTier = (tier, texto) => `<details class="tier"><summary>O que é Tier ${escapar(tier)}?</summary><p>${texto} Tier baixo não impede de ganhar: quem conhece bem o campeão costuma ir melhor do que com um forte que nunca jogou.</p></details>`;

// Tabela "habilidade por nível". No Wild Rift as teclas viram 1, 2, 3 e 4.
function tabelaDeNiveis(seq, nomes = {}) {
  if (!seq.length) return "";
  return `<div class="tabela-niveis-rolagem"><table class="tabela-niveis">
        <thead><tr><th></th>${seq.map((_, i) => `<th>${i + 1}</th>`).join("")}</tr></thead>
        <tbody>${["Q", "W", "E", "R"]
          .map(
            (tecla) =>
              `<tr><th>${nomes[tecla] ?? tecla}</th>${seq
                .map((c, i) => (c === tecla ? `<td class="n-${tecla.toLowerCase()}">${i + 1}</td>` : "<td></td>"))
                .join("")}</tr>`
          )
          .join("")}</tbody></table></div>`;
}

// A build de um campeão do Wild Rift. "linha" é o que buildWR devolve; os
// ícones vêm do Data Dragon quando o item existe no LoL e de /wr quando não.
export function paginaBuildWR({ linha, dados, versao, modo, rota }) {
  const aram = modo === "aram";
  const b = aram ? null : linha.normal?.rotas.find((r) => r.rota === rota) ?? linha.normal?.rotas[0];
  const patch = (aram ? linha.aram : linha.normal)?.patch;
  const peca = (nome, chave = false) => {
    const [pt, icone] = NOMES_WR[normalizarNome(nome)] ?? [nome, ""];
    const id = icone.slice(1);
    const runa = /^r\d/.test(icone) ? dados.runas[id]?.icone : null;
    const url = icone.startsWith("wr_")
      ? `/wr/${icone}.png`
      : /^i\d/.test(icone)
        ? `${DDRAGON}/cdn/${versao}/img/item/${id}.png`
        : runa
          ? `${DDRAGON}/cdn/img/${runa}`
          : /^s\d/.test(icone) && dados.feiticos[id]?.imagem
            ? `${DDRAGON}/cdn/${versao}/img/spell/${dados.feiticos[id].imagem}`
            : null;
    return `<div class="item${chave ? " chave" : ""}">${
      url
        ? `<img src="${escapar(url)}" alt="" title="${escapar(pt)}" width="50" height="50" loading="lazy">`
        : `<b class="sem-icone" aria-hidden="true">${escapar(pt[0])}</b>`
    }<span>${escapar(pt)}</span></div>`;
  };
  const link = (m, r) => `/wild-rift/${encodeURIComponent(linha.campeao)}${m === "aram" ? "?modo=aram" : r ? `?rota=${r}` : ""}`;
  const aba = (href, nome, ativa) => `<a href="${href}"${ativa ? ' aria-current="page"' : ""}><span class="tag${ativa ? " ok" : ""}">${escapar(nome)}</span></a>`;
  const arte = linha.arquivo ? ` style="--arte:url(${DDRAGON}/cdn/img/champion/splash/${encodeURIComponent(linha.arquivo)}_0.jpg)"` : "";
  const topo = `
    <a class="voltar" href="/wild-rift">← builds do Wild Rift</a>
    <div class="build-topo"${arte}>
      ${linha.arquivo ? `<img src="${DDRAGON}/cdn/${escapar(versao)}/img/champion/${escapar(linha.arquivo)}.png" alt="" width="72" height="72">` : ""}
      <div class="build-nome">
        <p class="build-jogo">Wild Rift${linha.arquivo ? ` · <a href="/build/${encodeURIComponent(linha.arquivo)}">ver no League of Legends</a>` : ""}</p>
        <h1>${escapar(linha.nome)}</h1>
        <p class="fraco">${
          b?.vitoria != null
            ? `${escapar(ROTAS_WR[b.rota] ?? "")} · <strong class="verde">${porcentagem(b.vitoria / 100)}</strong> de vitória${b.tier ? ` · Tier ${escapar(b.tier)}` : ""} · Diamante ou acima`
            : aram ? "ARAM" : escapar(ROTAS_WR[b?.rota] ?? "Build do meta")
        }</p>
      </div>
      <div class="build-abas">
        <div class="abas">${aba(link("normal"), "Normal", !aram)}${aba(link("aram"), "ARAM", aram)}</div>
        ${b && linha.normal.rotas.length > 1 ? `<div class="abas">${linha.normal.rotas.map((r) => aba(link("normal", r.rota), ROTAS_WR[r.rota] ?? r.rota, r === b)).join("")}</div>` : ""}
      </div>
    </div>
    ${barraDaBuild(
      link(aram ? "aram" : "normal", b?.rota),
      b?.tier && b.vitoria != null ? explicarTier(b.tier, "É a nota de força que o WR-META dá ao campeão nesta rota, baseada principalmente na taxa de vitória. O melhor é <strong>S+</strong>, depois vêm <strong>S, A e B</strong>.") : ""
    )}`;
  const cartao = (titulo, corpo) => (corpo ? `<div class="cartao"><h2>${titulo}</h2>${corpo}</div>` : "");
  const passo = (rotulo, nomes) => `<div class="passo"><small>${rotulo}</small><div class="passo-itens">${nomes.map((n) => peca(n)).join("")}</div></div>`;
  const seta = '<span class="seta" aria-hidden="true">›</span>';
  // A bota entra na posição em que é comprada, sem gastar número de item.
  const ordem = (nomes, botas = []) => {
    let n = 0;
    return nomes.map((i) => (botas.includes(i) ? passo("Botas", [i]) : passo(`${++n}º item`, [i])));
  };
  const linhaDeCompra = (passos) => (passos.length ? `<div class="ordem-compra">${passos.join(seta)}</div>` : "");
  const runas = (nomes) =>
    nomes?.length ? `<div class="linha-itens runas-linha runas-wr">${nomes.map((n, i) => peca(n, i === 0).replace('class="item', 'class="item runa')).join("")}</div>` : "";
  const fim = (fonte) => `<p class="aviso">Só para o Wild Rift${patch ? `, patch ${escapar(patch)}` : ""}. Dados do ${fonte}. É sugestão, não garantia de vitória.</p>
    ${rodape()}`;

  if (aram ? !linha.aram : !b) {
    return `${topo}<div class="cartao"><p>Ainda não tenho a build de ${escapar(linha.nome)}${aram ? " no ARAM" : ""} do Wild Rift. Ela entra sozinha quando sair.</p></div>${rodape()}`;
  }
  if (aram) {
    return `${topo}
    <div class="build-wr">
      ${cartao("Build do ARAM, na ordem", linhaDeCompra(ordem(linha.aram.itens)))}
      ${cartao("Build do AAA ARAM, na ordem", linhaDeCompra(ordem(linha.aram.aaa ?? [])))}
      ${cartao("Runas", runas(linha.aram.runas))}
    </div>
    ${fim("Wild Rift Tools")}`;
  }
  const NUMERO = { Q: "1", W: "2", E: "3", R: "4" };
  const seq = [...(b.sequencia ?? "")].filter((c) => NUMERO[c]);
  const outrasBotas = b.botas.slice(0, 2).filter((n) => !b.final.includes(n));
  const habilidades = b.ordem?.length
    ? `<div class="maximizar"><span class="fraco">Maximizar</span><div class="teclas">${b.ordem
        .map((c) => `<span class="tecla">${escapar(NUMERO[c] ?? c)}</span>`)
        .join("›")}</div></div>${tabelaDeNiveis(seq, NUMERO)}<p class="fraco">1, 2 e 3 são as habilidades na ordem da tela; 4 é a ultimate.</p>`
    : "";
  return `${topo}
    <div class="build-grade">
      <div class="build-esq">
        ${cartao("O que comprar, na ordem", linhaDeCompra([...(b.inicio.length ? [passo("Início", b.inicio)] : []), ...ordem(b.final, b.botas)]))}
        ${cartao("Outra bota", outrasBotas.length ? `<div class="linha-itens">${outrasBotas.map((n) => peca(n)).join("")}</div>` : "")}
      </div>
      <div class="build-dir">
        ${cartao("Runas", runas(b.runas))}
        ${cartao("Feitiços", b.feiticos.length ? `<div class="linha-itens">${b.feiticos.map((n) => peca(n)).join("")}</div>` : "")}
      </div>
      <div class="build-hab">${cartao("Habilidades por nível", habilidades)}</div>
    </div>
    ${fim("WR-META")}`;
}

// Os confrontos de um campeão em página: contra quem sofre e contra quem vai
// bem. A porcentagem é sempre a vitória do campeão da página.
export function paginaCounter({ campeao, counters, versao, porId }) {
  const nome = escapar(campeao.nome);
  const arquivo = encodeURIComponent(campeao.arquivoImagem);
  const rota = counters?.rota ?? "";
  const aba = (href, texto, ativa) => `<a href="${href}"${ativa ? ' aria-current="page"' : ""}><span class="tag${ativa ? " ok" : ""}">${texto}</span></a>`;
  const total = (counters?.rotas ?? []).reduce((s, r) => s + r.jogos, 0);
  const rotas = (counters?.rotas ?? [])
    .filter((r) => NOMES_ROTA[r.rota] && (r.jogos >= total * 0.05 || r.rota === rota))
    .map((r) => aba(`/counter/${arquivo}?rota=${r.rota}`, NOMES_ROTA[r.rota], r.rota === rota))
    .join("");
  const lista = (confrontos, classe) =>
    confrontos.length
      ? `<ul class="counter-lista">${confrontos
          .map((c) => {
            const rival = porId.get(c.campeaoId);
            return `<li><a href="/counter/${encodeURIComponent(rival?.arquivoImagem ?? c.nome)}${rota ? `?rota=${rota}` : ""}">
              ${rival ? `<img src="${DDRAGON}/cdn/${escapar(versao)}/img/champion/${escapar(rival.arquivoImagem)}.png" alt="" width="56" height="56" loading="lazy">` : "<i></i>"}
              <span><b>${escapar(rival?.nome ?? c.nome)}</b><small>${c.jogos.toLocaleString("pt-BR")} partida${c.jogos === 1 ? "" : "s"}${c.jogos < POUCAS_PARTIDAS ? " · poucas, só referência" : ""}</small></span>
              <em class="${classe}">${Math.round(c.taxa * 100)}%</em></a></li>`;
          })
          .join("")}</ul>`
      : '<p class="fraco">Ainda não há partidas suficientes nesta rota.</p>';
  return `
    <a class="voltar" href="/counter">← counters do League of Legends</a>
    <div class="build-topo" style="--arte:url(${DDRAGON}/cdn/img/champion/splash/${arquivo}_0.jpg)">
      <img src="${DDRAGON}/cdn/${escapar(versao)}/img/champion/${escapar(campeao.arquivoImagem)}.png" alt="" width="72" height="72">
      <div class="build-nome">
        <p class="build-jogo">Counters · League of Legends</p>
        <h1>${nome}</h1>
        <p class="fraco">${NOMES_ROTA[rota] ? `${NOMES_ROTA[rota]} · ` : ""}partida normal · patch ${escapar(versaoPublica(versao))}</p>
      </div>
      <div class="build-abas">
        <div class="abas">${aba(`/build/${arquivo}${rota ? `?rota=${rota}` : ""}`, "Ver a build", false)}${aba(`/counter/${arquivo}`, "Counters", true)}</div>
        ${rotas ? `<div class="abas">${rotas}</div>` : ""}
      </div>
    </div>
    ${barraDaBuild(`/counter/${arquivo}${rota ? `?rota=${rota}` : ""}`)}
    ${
      counters
        ? `<div class="counters">
      <div class="cartao"><h2>⚠️ Sofre contra</h2><p class="fraco">Boas escolhas para enfrentar ${nome}.</p>${lista(counters.fracos, "mal")}</div>
      <div class="cartao"><h2>✅ Vai bem contra</h2><p class="fraco">Quando ${nome} é uma boa resposta.</p>${lista(counters.fortes, "bem")}</div>
    </div>
    <p class="aviso">A porcentagem é a vitória de ${nome} em cada confronto. Estatísticas do OP.GG no patch atual. É sugestão, não garantia de vitória.</p>`
        : `<div class="cartao"><p>Não consegui os counters de ${nome} agora: o OP.GG não respondeu. Tenta de novo em instantes.</p></div>`
    }
    ${rodape()}`;
}

// Todos os comandos e as dúvidas mais comuns.
export function paginaComandos() {
  const lista = (itens) => `<dl class="lista-comandos">${itens.map(([c, t]) => `<div><dt><code>${c}</code></dt><dd>${t}</dd></div>`).join("")}</dl>`;
  const duvida = (pergunta, resposta) => `<details class="duvida"><summary>${pergunta}</summary><p>${resposta}</p></details>`;
  return `
    <a class="voltar" href="/">← início</a>
    <h1>Comandos e ajuda</h1>
    <p class="aviso">Digite <code>/</code> em qualquer canal do Discord e escolha o comando na lista. Ao escrever o nome do campeão, o Ward completa para você.</p>

    <div class="cartao">
      <h2>Para todo mundo</h2>
      ${lista([
        ["/build Jinx", "A build do meta em partida normal: itens, runas, feitiços e habilidades. Se quiser outra rota, use a opção <strong>rota</strong>. Só você vê a resposta."],
        ["/build-aram Jinx", "O mesmo para o ARAM. Só você vê a resposta."],
        ["/counter Fizz", 'Contra quem o campeão vai bem e contra quem sofre. Só você vê a resposta. Também está <a href="/counter">aqui no site</a>.'],
        ["/patch", "O resumo do patch atual do LoL. Todo o canal vê."],
      ])}
    </div>

    <div class="cartao">
      <h2>📱 Wild Rift</h2>
      <p>Estes só aparecem nos servidores que ligaram: no painel, abra a aba <strong>Wild Rift</strong> e marque “Mostrar os comandos do Wild Rift neste servidor”.</p>
      ${lista([
        ["/wr-build Ahri", 'A build do Wild Rift por rota. Também está <a href="/wild-rift">aqui no site</a>.'],
        ["/wr-build-aram Ahri", "As builds do ARAM e do AAA ARAM."],
      ])}
    </div>

    <div class="cartao">
      <h2>Para quem cuida do servidor</h2>
      <p>Só aparecem para quem tem a permissão <strong>Gerenciar servidor</strong>.</p>
      ${lista([
        ["/dashboard", "O link do painel, onde você liga os avisos e escolhe o canal, o cargo e o formato."],
        ["/avisos ver", "Quais avisos estão ligados e em qual canal."],
        ["/avisos ligar", "Liga um aviso e escolhe o canal, sem sair do Discord."],
        ["/avisos desligar", "Desliga um aviso."],
        ["/avisos postar", "Posta agora o último aviso daquele tipo."],
      ])}
      <p><a class="botao" href="/dashboard">Abrir o painel</a></p>
    </div>

    <div class="cartao">
      <h2>Dúvidas comuns</h2>
      ${duvida("Adicionei o Ward e nada foi postado", "Os avisos começam desligados. Abra o painel, ligue os que quiser e escolha o canal de cada um. Depois disso, ele posta sozinho quando sair algo novo.")}
      ${duvida("O aviso está ligado, mas não chega", "Confira se o Ward pode <strong>Ver canal</strong>, <strong>Enviar mensagens</strong> e <strong>Inserir links</strong> no canal escolhido. Para testar, use <code>/avisos postar</code>.")}
      ${duvida("Os comandos não aparecem para mim", "Espere alguns minutos depois de adicionar o bot e reinicie o Discord. Se continuar, peça para a administração conferir se você pode <strong>Usar comandos de aplicativos</strong> naquele canal.")}
      ${duvida("O Ward disse que o servidor usou comandos demais", "Há um limite de 20 consultas de build e counter por minuto em cada servidor. Espere um minuto e tente de novo.")}
      ${duvida("De onde vêm as builds?", "As do LoL vêm do OP.GG; as do Wild Rift, do WR-META e do Wild Rift Tools. São estatísticas de partidas reais: valem como sugestão, não como garantia.")}
      ${duvida("O Ward é pago?", "Não. É gratuito e não lê as mensagens do seu servidor.")}
    </div>

    <div class="cartao">
      <h2>Ainda com dúvida?</h2>
      <p>Pergunte no nosso servidor de suporte.</p>
      <a class="botao" href="${SUPORTE}" target="_blank" rel="noopener">Entrar no servidor de suporte</a>
    </div>
    ${rodape()}`;
}

// A build de um campeão em página, com os ícones grandes. É para onde o
// título do embed do /build aponta.
// Abaixo disto a taxa de vitória oscila demais para confiar nela.
const POUCAS_PARTIDAS = 50;

export function paginaBuild({ campeao, build, dados, versao, modo, chaveWR = null }) {
  const img = (url, alt) =>
    `<img src="${escapar(url)}" alt="${escapar(alt)}" title="${escapar(alt)}" width="50" height="50" loading="lazy">`;
  const nomeItem = (id) => dados.itens[id]?.nome ?? `Item ${id}`;
  const item = (id, rodape = "") =>
    `<div class="item">${img(`${DDRAGON}/cdn/${versao}/img/item/${Number(id)}.png`, nomeItem(id))}<span>${escapar(
      nomeItem(id)
    )}${rodape}</span></div>`;
  const runa = (id, chave = false) => {
    const r = dados.runas[id];
    return `<div class="item runa${chave ? " chave" : ""}">${img(`${DDRAGON}/cdn/img/${r?.icone ?? ""}`, r?.nome ?? "")}<span>${escapar(
      r?.nome ?? ""
    )}</span></div>`;
  };
  const estat = (op) =>
    op ? `<p class="estat"><strong>${porcentagem(op.taxa)}</strong> de vitória em ${op.jogos.toLocaleString("pt-BR")} partida${op.jogos === 1 ? "" : "s"}${
      op.jogos < POUCAS_PARTIDAS ? ' <span class="poucas">Poucas partidas: use só como referência.</span>' : ""
    }</p>` : "";

  const linkPara = (m, rota) =>
    `/build/${encodeURIComponent(campeao.arquivoImagem)}?modo=${m}${rota ? `&rota=${rota}` : ""}`;
  const abaModo = (m, nome) => `<a href="${linkPara(m)}"${modo === m ? ' aria-current="page"' : ""}><span class="tag${modo === m ? " ok" : ""}">${nome}</span></a>`;
  const totalRotas = (build?.rotas ?? []).reduce((s, r) => s + r.jogos, 0);
  const abasRota = (build?.rotas ?? [])
    .filter((r) => NOMES_ROTA[r.rota] && (r.jogos >= totalRotas * 0.05 || r.rota === build.rota))
    .map(
      (r) =>
        `<a href="${linkPara(modo, r.rota)}"${r.rota === build.rota ? ' aria-current="page"' : ""}><span class="tag${r.rota === build.rota ? " ok" : ""}">${escapar(
          NOMES_ROTA[r.rota]
        )}</span></a>`
    )
    .join("");

  const rotaAtual = modo === "aram" ? "ARAM" : NOMES_ROTA[build?.rota] ?? "";
  const topo = `
    <a class="voltar" href="/build">← builds do League of Legends</a>
    <div class="build-topo" style="--arte:url(${DDRAGON}/cdn/img/champion/splash/${encodeURIComponent(campeao.arquivoImagem)}_0.jpg)">
      <img src="${DDRAGON}/cdn/${escapar(versao)}/img/champion/${escapar(campeao.arquivoImagem)}.png" alt="" width="72" height="72">
      <div class="build-nome">
        <p class="build-jogo">League of Legends${chaveWR ? ` · <a href="/wild-rift/${encodeURIComponent(chaveWR)}">ver no Wild Rift</a>` : ""}</p>
        <h1>${escapar(campeao.nome)}</h1>
        <p class="fraco">${
          build?.jogos
            ? `${rotaAtual ? `${escapar(rotaAtual)} · ` : ""}<strong class="verde">${porcentagem(build.taxa)}</strong> de vitória${
                build.tierRota ? ` · Tier ${escapar(build.tierRota)}` : ""
              } · ${build.jogos.toLocaleString("pt-BR")} partidas`
            : "Build do meta"
        }</p>
      </div>
      <div class="build-abas">
        <div class="abas">${abaModo("normal", "Normal")}${abaModo("aram", "ARAM")}<a href="/counter/${encodeURIComponent(campeao.arquivoImagem)}${modo !== "aram" && build?.rota ? `?rota=${build.rota}` : ""}"><span class="tag">Counters</span></a></div>
        ${abasRota ? `<div class="abas">${abasRota}</div>` : ""}
      </div>
    </div>
    ${barraDaBuild(
      `/build/${encodeURIComponent(campeao.arquivoImagem)}${modo === "aram" ? "?modo=aram" : build?.rota ? `?rota=${build.rota}` : ""}`,
      build?.jogos && build.tierRota ? explicarTier(build.tierRota, `É a nota de força que o OP.GG dá ao campeão ${modo === "aram" ? "no ARAM" : "nesta rota"} no patch atual. O melhor é <strong>OP</strong>, depois vêm <strong>1, 2, 3, 4 e 5</strong>, o mais fraco.`) : ""
    )}
  `;

  if (!build?.jogos) {
    return `${topo}
      <div class="cartao"><p>Não consegui a build de ${escapar(campeao.nome)} nesse modo agora — ou não há
      partidas suficientes, ou o OP.GG não respondeu. Tenta de novo em instantes.</p></div>`;
  }

  // Ordem de compra: itens iniciais, botas e os 3 principais, numa linha só.
  const contagem = new Map();
  for (const id of build.inicio?.ids ?? []) contagem.set(id, (contagem.get(id) ?? 0) + 1);
  const passo = (rotulo, conteudo) => `<div class="passo"><small>${rotulo}</small><div class="passo-itens">${conteudo}</div></div>`;
  const seta = `<span class="seta" aria-hidden="true">›</span>`;
  // A build principal costuma ter 3 itens, mas às vezes vem com 4: completa até 5.
  const principais = build.nucleo?.ids?.length ?? 0;
  const vagas = Math.max(0, 5 - principais);
  const passos = [
    contagem.size ? passo("Início", [...contagem.entries()].map(([id, n]) => item(id, n > 1 ? ` ×${n}` : "")).join("")) : "",
    build.botas ? passo("Botas", build.botas.ids.map((id) => item(id)).join("")) : "",
    ...(build.nucleo?.ids ?? []).map((id, i) => passo(`${i + 1}º item`, item(id))),
    ...(build.complementos ?? []).slice(0, vagas).map((o, i) => passo(`${principais + i + 1}º item`, item(o.ids[0]))),
  ].filter(Boolean);
  // Sem 4º/5º item: o OP.GG não tem partidas que bastem para indicar nesta rota.
  const semComplemento =
    build.nucleo && !(build.complementos ?? []).length
      ? `<p class="fraco nota-complemento">4º e 5º item: ainda não há partidas suficientes nesta rota para indicar. Monte conforme a partida.</p>`
      : "";
  const compra = passos.length ? `<div class="ordem-compra">${passos.join(seta)}</div>${semComplemento}${estat(build.nucleo)}` : "";

  // Depois do 5º item: outras opções para fechar a build, com a taxa de vitória.
  const outras = (build.complementos ?? []).slice(vagas);
  const depois = outras.length
    ? `<div class="depois-slot"><small>6º item ou troca</small><div class="passo-itens">${outras
        .map((o) => item(o.ids[0], o.taxa > 0 ? `<br><em>${porcentagem(o.taxa)}</em>` : ""))
        .join("")}</div></div>`
    : "";

  const r = build.runas;
  const runas = r
    ? `<p class="rotulo-arvore">${escapar(dados.runas[r.primario]?.nome ?? "")}</p>
       <div class="linha-itens runas-linha">${r.runasPrimarias.map((id, i) => runa(id, i === 0)).join("")}</div>
       <p class="rotulo-arvore">${escapar(dados.runas[r.secundario]?.nome ?? "")}</p>
       <div class="linha-itens runas-linha">${r.runasSecundarias.map((id) => runa(id)).join("")}</div>
       <p class="fraco fragmentos">Fragmentos: ${r.fragmentos.map((id) => escapar(FRAGMENTOS[id] ?? id)).join(" · ")}</p>
       ${estat(r)}`
    : "";

  const feiticos = build.feiticos
    ? build.feiticos.ids
        .map((key) => {
          const f = dados.feiticos[key];
          return `<div class="item">${img(`${DDRAGON}/cdn/${versao}/img/spell/${f?.imagem ?? ""}`, f?.nome ?? "")}<span>${escapar(
            f?.nome ?? key
          )}</span></div>`;
        })
        .join("")
    : "";

  // Habilidades: o que maximizar e a tabela do nível 1 ao 18.
  const h = build.habilidades;
  const seq = (h?.sequencia ?? "").toUpperCase().split("").filter((c) => "QWER".includes(c));
  const tabela = tabelaDeNiveis(seq);
  const habilidades = h
    ? `<div class="maximizar"><span class="fraco">Maximizar</span><div class="teclas">${h.ordem
        .split(">")
        .map((c) => `<span class="tecla">${escapar(c)}</span>`)
        .join("›")}</div></div>
       ${tabela}
       ${estat(h)}`
    : "";

  const cartao = (titulo, corpo) => (corpo ? `<div class="cartao"><h2>${titulo}</h2>${corpo}</div>` : "");

  return `${topo}
    <div class="build-grade">
      <div class="build-esq">
        ${cartao("O que comprar, na ordem", compra)}
        ${cartao("Outras opções", depois ? `<div class="depois">${depois}</div>` : "")}
      </div>
      <div class="build-dir">
        ${cartao("Runas", runas)}
        ${cartao("Feitiços", feiticos ? `<div class="linha-itens">${feiticos}</div>${estat(build.feiticos)}` : "")}
      </div>
      <div class="build-hab">${cartao("Habilidades por nível", habilidades)}</div>
    </div>
    <p class="aviso">Estatísticas do OP.GG sobre as partidas do patch atual, atualizadas a cada
    poucas horas. É sugestão, não garantia de vitória.</p>
    ${rodape()}
  `;
}
