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

async function buildIdAtual(site = SITE) {
  const res = await fetch(`${site}/pt-br/news/`, { headers: CABECALHO_NAVEGADOR });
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
async function listaComBuildId(buildId, site = SITE, opcoes) {
  const res = await fetch(`${site}/_next/data/${buildId}/pt-br/news.json`, {
    headers: CABECALHO_NAVEGADOR,
  });
  if (!res.ok) return null;
  return extrairNoticias(await res.json(), site, opcoes);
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

function extrairNoticias(dados, site = SITE, { ignorarNotas = true } = {}) {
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
      return !ignorarNotas || !CATEGORIAS_IGNORADAS.test(item.category?.title ?? "");
    })
    .map((item) => ({
      // As notícias do próprio site vêm com caminho relativo
      // ("/pt-br/news/..."); só as do lolesports e do YouTube vêm completas.
      // O Discord recusa embed cuja `url` não seja absoluta (400), então
      // resolver aqui é obrigatório — e é o único lugar que monta esse campo.
      url: new URL(item.action.payload.url, site).href,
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

// ---------- Wild Rift ----------
//
// O site de notícias do Wild Rift é o mesmo sistema do site do LoL, então a
// lista vem do mesmo JSON. O buildId fica guardado à parte (wildrift_build_id).
export const SITE_WILDRIFT = "https://wildrift.leagueoflegends.com";

export async function buscarNoticiasWildRift(env) {
  const opcoes = { ignorarNotas: false };
  const guardado = env ? await pegarEstado(env, "wildrift_build_id").catch(() => null) : null;
  if (guardado) {
    const lista = await listaComBuildId(guardado, SITE_WILDRIFT, opcoes);
    if (lista) return lista;
  }
  const buildId = await buildIdAtual(SITE_WILDRIFT);
  const lista = await listaComBuildId(buildId, SITE_WILDRIFT, opcoes);
  if (!lista) throw new Error("Lista de notícias do Wild Rift -> não respondeu");
  if (env && buildId !== guardado) {
    await salvarEstado(env, "wildrift_build_id", buildId).catch(ignorar("noticias"));
  }
  return lista;
}

// Os "Torneios de Comunidade" saem toda semana; só vão para quem ligou.
export function ehTorneioDaComunidade(noticia) {
  return /torneios? de comunidade/i.test(noticia?.titulo ?? "");
}

// A imagem da notícia ganha a logo do Ward no canto, como a arte do patch
// do LoL (rota /arte/wildrift.jpg em index.js). Só para imagens da Riot.
const IMAGEM_DA_RIOT = /^https:\/\/cmsassets\.rgpub\.io\//;
export const urlArteWildRift = (imagem) =>
  IMAGEM_DA_RIOT.test(imagem ?? "")
    ? `https://wardbot.com.br/arte/wildrift.jpg?v=2&fundo=${encodeURIComponent(imagem)}`
    : imagem;

export const ehNotaDeAtualizacao = (noticia) => /\/patch-notes|notas d[ea] atualiza/i.test(`${noticia?.url} ${noticia?.titulo}`);

// Mesmo visual das notícias do LoL, com a marca do Wild Rift para ninguém
// confundir quando os dois caem no mesmo canal.
export function mensagemWildRift(noticia) {
  return mensagensWildRift(noticia)[0];
}

// Uma notícia pode virar mais de uma mensagem: as notas de atualização trazem
// a lista de mudanças, e o Discord limita o texto de cada mensagem.
export function mensagensWildRift(noticia, notas = null) {
  const quando = noticia.data ? Math.floor(new Date(noticia.data).getTime() / 1000) : null;
  const ehVideo = /youtube\.com|youtu\.be/.test(noticia.url);
  const botao = linhaDeBotoes(botaoLink(ehVideo ? "Assistir no YouTube" : "Ler no site do Wild Rift", noticia.url));
  const cabecalho =
    `-# 📱 Wild Rift · ${noticia.categoria ?? "Notícias"}\n## ${noticia.titulo.slice(0, 250)}` +
    (noticia.resumo ? `\n${resumir(noticia.resumo, 350)}` : "") +
    (quando ? `\n-# <t:${quando}:D>` : "");
  const imagem = noticia.imagem && galeria([{ url: urlArteWildRift(noticia.imagem), descricao: noticia.titulo }]);
  const blocos = notas ? textoDasNotas(notas) : [];
  if (!blocos.length) return [mensagemEmBloco(CORES.wildrift, [imagem, texto(cabecalho), botao])];

  // Junta os blocos em mensagens de até ~3.500 caracteres.
  const mensagens = [];
  let atual = [];
  let tamanho = cabecalho.length;
  const fechar = (ultima) => {
    const pecas = mensagens.length === 0 ? [imagem, texto(cabecalho), ...atual.map(texto)] : atual.map(texto);
    mensagens.push(mensagemEmBloco(CORES.wildrift, ultima ? [...pecas, botao] : pecas));
    atual = [];
    tamanho = 0;
  };
  for (const bloco of blocos) {
    if (tamanho + bloco.length > 3500 && (atual.length || mensagens.length === 0)) fechar(false);
    atual.push(bloco.slice(0, 3800));
    tamanho += bloco.length;
  }
  fechar(true);
  return mensagens;
}

// ---------- notas de atualização do Wild Rift ----------
//
// A página das notas tem as mudanças de campeões em blocos próprios
// (characterChanges: campeão, habilidade e "antes → depois") e o resto
// (itens, feitiços, ARAM...) em texto com títulos e listas.
const limpar = (html) => limparHtml(String(html ?? "").replace(/<meta>/g, "")).replace(/\s+/g, " ").trim();
const nomeBonito = (nome) => String(nome).toLowerCase().replace(/(^|[^a-zà-ú])([a-zà-ú])/g, (_, a, b) => a + b.toUpperCase());
const itensDaLista = (html) =>
  String(html ?? "")
    .replace(/&nbsp;/g, " ")
    .replace(/<li[^>]*>/g, "\n§")
    .replace(/<\/?(ul|ol|li)[^>]*>/g, "\n")
    .split("\n")
    .filter((l) => l.startsWith("§"))
    .map((l) => limpar(l.slice(1)))
    .filter(Boolean);

function secoesDoTexto(html) {
  const marcado = String(html ?? "")
    .replace(/&nbsp;/g, " ")
    .replace(/<meta>/g, "")
    .replace(/<h3[^>]*>/g, "\n§S ")
    .replace(/<h[1245][^>]*>/g, "\n§G ")
    .replace(/<p[^>]*>/g, "\n§P ")
    .replace(/<li[^>]*>/g, "\n§L ")
    .replace(/<\/(h\d|p|li|ul|ol)>|<\/?(ul|ol)[^>]*>/g, "\n");
  const secoes = [];
  let secao = null;
  let grupo = null;
  let rotulo = null;
  for (const linha of marcado.split("\n")) {
    const m = linha.match(/^§([SGPL]) ?(.*)$/);
    if (!m) continue;
    const valor = limpar(m[2]);
    if (!valor) continue;
    if (m[1] === "S") {
      secao = { titulo: valor, grupos: [] };
      secoes.push(secao);
      grupo = null;
      rotulo = null;
    } else if (m[1] === "G") {
      secao ??= (secoes.push({ titulo: "Outras mudanças", grupos: [] }), secoes.at(-1));
      grupo = { nome: valor, mudancas: [] };
      secao.grupos.push(grupo);
      rotulo = null;
    } else if (m[1] === "P") {
      // Parágrafo curto e sem ponto final é o nome do que muda ("Atributos base").
      rotulo = valor.length <= 70 && !/[.!?)]$/.test(valor) ? valor : rotulo;
    } else if (secao) {
      if (!grupo) {
        grupo = { nome: null, mudancas: [] };
        secao.grupos.push(grupo);
      }
      grupo.mudancas.push(rotulo ? `${rotulo}: ${valor}` : valor);
    }
  }
  return secoes
    .map((s) => ({ ...s, grupos: s.grupos.filter((g) => g.mudancas.length) }))
    .filter((s) => s.grupos.length);
}

export function lerNotasWildRift(blades) {
  const partes = [];
  for (const b of blades ?? []) {
    if (b?.type === "characterChanges" && Array.isArray(b.characters)) {
      const grupos = b.characters
        .map((c) => ({
          nome: nomeBonito(c.character?.name ?? ""),
          mudancas: (c.changes ?? []).flatMap((ch) => {
            const itens = itensDaLista(ch.description?.body);
            const titulo = limpar(ch.title);
            return itens.length ? itens.map((i) => (titulo ? `${titulo}: ${i}` : i)) : [];
          }),
        }))
        .filter((g) => g.nome && g.mudancas.length);
      if (grupos.length) partes.push({ titulo: b.title === "Campeão" ? "Campeões" : b.title || "Campeões", grupos });
    } else if (b?.type === "articleRichText") {
      partes.push(...secoesDoTexto(b.richText?.body));
    }
  }
  return partes;
}

// Emoji de cada seção das notas, pelo título que a Riot usa.
const EMOJI_SECAO = [
  [/campe/i, "🦸"],
  [/ite(m|ns)/i, "🗡️"],
  [/habilidade|feiti/i, "✨"],
  [/campo de batalha|mapa|selva|objetivo/i, "🗺️"],
  [/aram|modo/i, "🎲"],
  [/skin|visua|efeito/i, "🎨"],
  [/corre|bug/i, "🔧"],
];
const emojiDaSecao = (titulo) => EMOJI_SECAO.find(([re]) => re.test(titulo))?.[1] ?? "📌";

// Uma mudança por linha, pensando no celular: "▸ *Habilidade* · Atributo:
// antes → **depois**", com o valor novo em negrito para achar de relance.
function linhaDaMudanca(mudanca) {
  const m = mudanca.replace(/\s*→\s*/g, " → ");
  const destacar = (s) => s.replace(/ → (.+)$/, " → **$1**");
  const [, onde, resto] = m.match(/^([^:]{2,60}): (.+)$/) ?? [];
  if (onde && /→|:/.test(resto)) return resumir(`▸ *${onde}* · ${destacar(resto)}`, 400);
  return resumir(`▸ ${destacar(m)}`, 400);
}

// Cada seção vira um bloco: título com emoji e, para cada campeão/item, o
// nome em negrito e as mudanças embaixo, com uma linha em branco entre eles.
// Seção muito grande é quebrada entre um campeão e outro.
function textoDasNotas(partes) {
  const blocos = [];
  for (const parte of partes) {
    const titulo = `### ${emojiDaSecao(parte.titulo)} ${parte.titulo}${/campe/i.test(parte.titulo) ? ` (${parte.grupos.length})` : ""}`;
    const grupos = parte.grupos.map((g) => [g.nome && `**${g.nome}**`, ...g.mudancas.map(linhaDaMudanca)].filter(Boolean).join("\n"));
    let bloco = titulo;
    for (const grupo of grupos) {
      if (bloco.length + grupo.length > 3300 && bloco !== titulo) {
        blocos.push(bloco);
        bloco = `${titulo} · continuação`;
      }
      bloco += `\n\n${grupo}`;
    }
    blocos.push(bloco);
  }
  return blocos;
}

// Busca a página das notas (o JSON que o próprio site usa). Devolve null se
// não der: aí a notícia sai no formato simples.
export async function buscarNotasWildRift(env, noticia) {
  if (!ehNotaDeAtualizacao(noticia) || !noticia.url.startsWith(SITE_WILDRIFT)) return null;
  const caminho = new URL(noticia.url).pathname.replace(/\/$/, "");
  const tentar = async (buildId) => {
    if (!buildId) return null;
    const res = await fetch(`${SITE_WILDRIFT}/_next/data/${buildId}${caminho}.json`, { headers: CABECALHO_NAVEGADOR });
    if (!res.ok) return null;
    return (await res.json())?.pageProps?.page?.blades ?? null;
  };
  try {
    const guardado = env ? await pegarEstado(env, "wildrift_build_id").catch(() => null) : null;
    const blades = (await tentar(guardado)) ?? (await tentar(await buildIdAtual(SITE_WILDRIFT)));
    const notas = blades ? lerNotasWildRift(blades) : [];
    return notas.length ? notas : null;
  } catch (err) {
    console.log("notas do Wild Rift:", err.message);
    return null;
  }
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
