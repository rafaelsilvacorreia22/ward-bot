// Notícias oficiais do LoL, direto do site da Riot em português — inclui
// Esports (CBLOL), skins, atualizações do jogo e comunicados. Como já vem em
// pt-BR, não passa por tradução.
//
// O site é um app Next.js e os dados vêm do JSON que ele mesmo usa para
// montar a listagem. O "buildId" dessa URL muda a cada publicação do site,
// então é lido da página antes de cada busca, em vez de ficar fixo no código.

import { ignorar } from "./log.js";
import { pegarEstado, salvarEstado } from "./db.js";
import { CORES, texto, galeria, botaoLink, linhaDeBotoes, mensagemEmBloco, resumir } from "./visual.js";

const SITE = "https://www.leagueoflegends.com";
const CABECALHO_NAVEGADOR = {
  "User-Agent": "Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/120.0 Safari/537.36",
};

// As notas de atualização já têm aviso próprio (ver checarPatch), então ficam
// de fora daqui pra não anunciar a mesma coisa duas vezes.
const CATEGORIAS_IGNORADAS = /notas d[ea] atualiza/i;

const DIAS_CONSIDERADOS = 30;

async function buildIdAtual() {
  const res = await fetch(`${SITE}/pt-br/news/`, { headers: CABECALHO_NAVEGADOR });
  if (!res.ok) throw new Error(`Página de notícias -> ${res.status}`);
  const html = await res.text();
  const achado = html.match(/\/_next\/static\/([^/]+)\/_buildManifest\.js/);
  if (!achado) throw new Error("Não encontrei o identificador de build do site");
  return achado[1];
}

function limparHtml(texto) {
  return String(texto ?? "")
    .replace(/<[^>]*>/g, "")
    .replace(/&nbsp;/g, " ")
    .replace(/&amp;/g, "&")
    .replace(/&quot;/g, '"')
    .replace(/&#x27;|&#39;/g, "'")
    .trim();
}

// Busca a lista usando um buildId já conhecido. Devolve null quando esse id
// venceu (o site responde erro nessa URL) — assim quem chamou sabe que é só
// redescobrir, e não uma falha de verdade.
async function listaComBuildId(buildId) {
  const res = await fetch(`${SITE}/_next/data/${buildId}/pt-br/news.json`, {
    headers: CABECALHO_NAVEGADOR,
  });
  if (!res.ok) return null;
  return extrairNoticias(await res.json());
}

// Retorna as notícias recentes, da mais antiga para a mais nova (é nessa
// ordem que elas devem ser postadas, pra o canal ficar cronológico).
//
// A página de notícias tem ~494 KB e era baixada inteira a cada rodada do
// cron só para ler o buildId dela — quase 50 MB por dia só nisso. Agora o
// buildId fica guardado e a página só é buscada de novo quando ele vence,
// o que acontece quando a Riot publica.
export async function buscarNoticias(env) {
  const guardado = env ? await pegarEstado(env, "news_build_id").catch(() => null) : null;
  if (guardado) {
    const lista = await listaComBuildId(guardado);
    if (lista) return lista;
  }

  const buildId = await buildIdAtual();
  const lista = await listaComBuildId(buildId);
  if (!lista) throw new Error("Lista de notícias -> não respondeu nem com buildId recém-descoberto");
  if (env && buildId !== guardado) {
    await salvarEstado(env, "news_build_id", buildId).catch(ignorar("noticias"));
  }
  return lista;
}

function extrairNoticias(dados) {
  const blocos = dados?.pageProps?.page?.blades ?? [];
  // Procura o bloco da listagem em vez de usar índice fixo: a ordem dos
  // blocos da página muda conforme a Riot mexe no layout.
  const bloco = blocos.find(
    (b) => Array.isArray(b?.items) && b.items.some((i) => i?.title && i?.publishedAt)
  );
  if (!bloco) throw new Error("Não achei a lista de artigos no JSON do site");

  const limite = Date.now() - DIAS_CONSIDERADOS * 86400000;

  return bloco.items
    .filter((item) => {
      const url = item?.action?.payload?.url;
      if (!url || !item.publishedAt) return false;
      if (new Date(item.publishedAt).getTime() < limite) return false;
      return !CATEGORIAS_IGNORADAS.test(item.category?.title ?? "");
    })
    .map((item) => ({
      // As notícias do próprio site vêm com caminho relativo
      // ("/pt-br/news/..."); só as do lolesports e do YouTube vêm completas.
      // O Discord recusa embed cuja `url` não seja absoluta (400), então
      // resolver aqui é obrigatório — e é o único lugar que monta esse campo.
      url: new URL(item.action.payload.url, SITE).href,
      titulo: limparHtml(item.title),
      resumo: limparHtml(item.description?.body).slice(0, 300),
      categoria: item.category?.title ?? "Notícias",
      data: item.publishedAt,
      imagem: item.media?.url ?? null,
    }))
    .sort((a, b) => new Date(a.data) - new Date(b.data));
}

// Mesmo visual do aviso de patch (ver visual.js): arte grande no topo,
// título, resumo e botão para ler no site da Riot.
export function mensagemDaNoticia(noticia) {
  const quando = noticia.data ? Math.floor(new Date(noticia.data).getTime() / 1000) : null;
  return mensagemEmBloco(CORES.noticia, [
    noticia.imagem && galeria([{ url: noticia.imagem, descricao: noticia.titulo }]),
    texto(
      `-# ${noticia.categoria ?? "Notícias"}\n## ${noticia.titulo.slice(0, 250)}` +
        (noticia.resumo ? `\n${resumir(noticia.resumo, 350)}` : "") +
        (quando ? `\n-# <t:${quando}:D>` : "")
    ),
    linhaDeBotoes(botaoLink("Ler a notícia completa", noticia.url)),
  ]);
}

export function embedDaNoticia(noticia) {
  return {
    title: noticia.titulo.slice(0, 256),
    url: noticia.url,
    description: noticia.resumo || undefined,
    color: 0x0ac8b9,
    image: noticia.imagem ? { url: noticia.imagem } : undefined,
    footer: { text: noticia.categoria },
    timestamp: noticia.data,
  };
}

// ---------- Loja de Essências Azuis ----------
//
// A Riot não publica notícia nem API quando a loja (Empório de Essência Azul)
// abre; só aparece no cliente. O lolskins.io acompanha cada edição e deixa as
// datas num bloco de dados da página: {"latest":{"start":"2026-12-09","end":"2027-01-06",...}}.
const PAGINA_LOJA_EA = "https://lolskins.io/blue-essence-emporium/";

export function lerLojaEA(html) {
  const bloco = String(html).replace(/\\"/g, '"');
  const m = bloco.match(/"latest":\{"start":"(\d{4}-\d{2}-\d{2})","end":"(\d{4}-\d{2}-\d{2})"/);
  if (!m) return null;
  return { inicio: m[1], fim: m[2] };
}

export async function buscarLojaEA() {
  const res = await fetch(PAGINA_LOJA_EA, { headers: CABECALHO_NAVEGADOR });
  if (!res.ok) throw new Error(`lolskins -> ${res.status}`);
  return lerLojaEA(await res.text());
}

// Aberta hoje (dia de Brasília entre início e fim, inclusive)?
export const lojaEAAberta = (loja, hoje) => Boolean(loja && hoje >= loja.inicio && hoje <= loja.fim);

// O aviso entra nas Notícias como se fosse uma: o "url" é único por edição,
// então cada servidor recebe uma vez só.
// Arte da edição, feita pelo scripts/arte-loja-ea.mjs e guardada no repositório
// (o GitHub serve na hora, sem precisar publicar o Worker de novo).
export function urlArteDaLoja(inicio) {
  return `https://raw.githubusercontent.com/rafaelsilvacorreia22/ward-bot/main/public/anuncios/loja-ea-${inicio}.png`;
}

// comArteDaEdicao: a arte com a data dessa edição já existe (urlArteDaLoja).
export function noticiaDaLojaEA(loja, comArteDaEdicao = false) {
  return {
    titulo: "Loja de Essências Azuis aberta",
    url: `${PAGINA_LOJA_EA}#${loja.inicio}`,
    data: `${loja.inicio}T20:00:00Z`,
    mensagem: mensagemLojaEA(loja, comArteDaEdicao),
  };
}

export function mensagemLojaEA(loja, comArteDaEdicao = false) {
  // Meio-dia UTC: a data mostrada é a mesma em qualquer fuso do Brasil.
  const fim = Math.floor(new Date(`${loja.fim}T12:00:00Z`).getTime() / 1000);
  const inicio = Math.floor(new Date(`${loja.inicio}T12:00:00Z`).getTime() / 1000);
  return mensagemEmBloco(0x3b82f6, [
    galeria([
      {
        url: comArteDaEdicao ? urlArteDaLoja(loja.inicio) : "https://wardbot.com.br/anuncios/loja-ea.png?v=4",
        descricao: "A Loja de Essências Azuis abriu",
      },
    ]),
    texto(
      [
        "-# 📰 Notícia não oficial · Loja do cliente",
        "## 💎 Loja de Essências Azuis aberta!",
        `Aberta desde <t:${inicio}:D> e vai **até <t:${fim}:D>** (<t:${fim}:R>).`,
        "",
        "Por tempo limitado, as Essências Azuis compram o que normalmente só sai com RP:",
        "🎨 **Cromas** por **2.000 EA** cada, sem limite de compra",
        "🖼️ Ícones, emotes, títulos e bandeiras exclusivas",
        "",
        "-# Só entram cromas de skins lançadas há mais de 6 meses. No cliente: Loja → Empório de Essência Azul.",
        "-# A Riot não anuncia a loja em notícia: as datas vêm do lolskins.io e podem mudar.",
      ].join("\n")
    ),
    linhaDeBotoes(botaoLink("Ver todos os cromas da loja", PAGINA_LOJA_EA)),
  ]);
}
