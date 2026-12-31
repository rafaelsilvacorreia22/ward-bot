// Avisos de loja e mídia: skins em promoção, skins novas no jogo e vídeos
// novos do canal oficial do LoL no YouTube. Aqui só fica a parte de buscar e
// montar as mensagens; quem decide quando postar e para quem é o cron em
// index.js, igual ao patch e às notícias.

import { chamarOpgg } from "./builds.js";
import { versaoAtual, todosOsCampeoes } from "./riot.js";
import { pegarEstado, salvarEstado } from "./db.js";
import { CORES, texto, divisoria, galeria, botaoLink, linhaDeBotoes, mensagemEmBloco } from "./visual.js";

const DDRAGON = "https://ddragon.leagueoflegends.com";

// A imagem de cada skin no Data Dragon é "<Campeão>_<número>", onde o número
// é o id da skin sem os três últimos dígitos do campeão (103015 -> Ahri_15).
export function urlSplashSkin(arquivoCampeao, skinId) {
  return `${DDRAGON}/cdn/img/champion/splash/${arquivoCampeao}_${skinId % 1000}.jpg`;
}

export function urlQuadroSkin(arquivoCampeao, skinId) {
  return `${DDRAGON}/cdn/img/champion/tiles/${arquivoCampeao}_${skinId % 1000}.jpg`;
}

const dataCurta = (iso) =>
  new Date(iso).toLocaleDateString("pt-BR", { day: "2-digit", month: "2-digit", timeZone: "America/Sao_Paulo" });

// ---------- promoções da loja ----------

// A Riot não publica a loja em API nenhuma. Duas fontes, a que tiver a semana
// atual primeiro ganha: o OP.GG (mesma API aberta do /build) e a página de
// promoções do lolskins.io. Em dezembro de 2026 o OP.GG travou em novembro
// por semanas, por isso a segunda. A promoção gira uma vez por semana.
const SEMANA_MS = 7 * 86400000;
// Número da semana da promoção, igual nas duas fontes mesmo que o horário de
// fim venha diferente (a promoção acaba na virada de domingo para segunda).
export const semanaDaPromocao = (termina) => Math.floor(Date.parse(termina) / SEMANA_MS);

// Fica só com a promoção da semana atual: as que já acabaram saem, e de
// várias semanas ainda abertas fica a mais nova.
export function semanaAtual(lista, agora = Date.now()) {
  const abertas = lista.filter((s) => Date.parse(s.termina) > agora);
  if (!abertas.length) return [];
  const ultima = Math.max(...abertas.map((s) => semanaDaPromocao(s.termina)));
  return abertas.filter((s) => semanaDaPromocao(s.termina) === ultima);
}

export async function buscarPromocoes(env, agora = Date.now()) {
  const [opgg, lolskins] = await Promise.all([
    buscarPromocoesOpgg(env).then((l) => semanaAtual(l, agora)).catch(() => []),
    buscarPromocoesLolskins(env).then((l) => semanaAtual(l, agora)).catch(() => []),
  ]);
  return escolherPromocoes(opgg, lolskins);
}

// A semana mais nova ganha; na mesma semana, a lista mais completa.
export function escolherPromocoes(...listas) {
  const validas = listas.filter((l) => l.length);
  if (!validas.length) return [];
  validas.sort((a, b) => semanaDaPromocao(b[0].termina) - semanaDaPromocao(a[0].termina) || b.length - a.length);
  return validas[0].sort((a, b) => b.desconto - a.desconto);
}

const MESES_EN = { January: 0, February: 1, March: 2, April: 3, May: 4, June: 5, July: 6, August: 7, September: 8, October: 9, November: 10, December: 11 };

// Lê os cartões da página (campeão e número da skin no link, preço com e sem
// desconto) e a data de fim do título "December 21, 2026 to December 28, 2026".
export function lerPaginaLolskins(html) {
  const fim = html.match(/[A-Z][a-z]+ \d{1,2}, \d{4} to ([A-Z][a-z]+) (\d{1,2}), (\d{4})/);
  if (!fim || !(fim[1] in MESES_EN)) return { termina: null, cartoes: [] };
  const termina = new Date(Date.UTC(Number(fim[3]), MESES_EN[fim[1]], Number(fim[2]))).toISOString();
  const cartoes = [];
  const vistos = new Set();
  const re = /href="\/champion\/([A-Za-z]+)\/skin\/(\d+)\/"[\s\S]*?<b[^>]*>([\d,]+) RP<\/b>\s*<s[^>]*>([\d,]+) RP<\/s>/g;
  for (const m of html.matchAll(re)) {
    // O trecho entre o link e o preço não pode atravessar outro cartão.
    if (m[0].indexOf('href="/champion/', 1) !== -1) continue;
    const chave = `${m[1]}/${m[2]}`;
    if (vistos.has(chave)) continue;
    vistos.add(chave);
    cartoes.push({ campeao: m[1], num: Number(m[2]), preco: Number(m[3].replace(/,/g, "")), precoCheio: Number(m[4].replace(/,/g, "")) });
  }
  return { termina, cartoes };
}

export async function buscarPromocoesLolskins(env) {
  const res = await fetch("https://lolskins.io/skin-sale/", { headers: { "user-agent": "Mozilla/5.0 (compatible; WardBot)" } });
  if (!res.ok) throw new Error(`lolskins -> ${res.status}`);
  const { termina, cartoes } = lerPaginaLolskins(await res.text());
  if (!termina || !cartoes.length) return [];
  const porArquivo = new Map((await todosOsCampeoes(env, await versaoAtual())).map((c) => [c.arquivoImagem, c]));
  const lista = cartoes
    .filter((c) => porArquivo.has(c.campeao))
    .map((c) => ({ ...c, skinId: porArquivo.get(c.campeao).id * 1000 + c.num }));
  // Nome em português: a tabela de skins que o Ward já conhece.
  const nomes = new Map();
  if (env?.DB && lista.length) {
    const { results } = await env.DB.prepare(
      `SELECT skin_id, nome FROM skins_conhecidas WHERE skin_id IN (${lista.map(() => "?").join(",")})`
    )
      .bind(...lista.map((s) => s.skinId))
      .all();
    for (const r of results) nomes.set(r.skin_id, r.nome);
  }
  return lista
    .filter((s) => nomes.has(s.skinId))
    .map((s) => ({
      skinId: s.skinId,
      nome: nomes.get(s.skinId),
      arquivoCampeao: s.campeao,
      preco: s.preco,
      precoCheio: s.precoCheio,
      desconto: Math.round((1 - s.preco / s.precoCheio) * 100),
      termina,
    }));
}

async function buscarPromocoesOpgg(env) {
  const dados = await chamarOpgg(
    {
      lang: "pt_BR",
      desired_output_fields: [
        "data[].{champion_id,skin_id,cost,discount_rate,started_at,ended_at,champion_name,skin_name}",
      ],
    },
    "lol_list_discounted_skins"
  );
  const lista = Array.isArray(dados) ? dados : [];
  const porId = new Map((await todosOsCampeoes(env, await versaoAtual())).map((c) => [c.id, c]));

  return lista
    .filter((s) => s?.skin_id && s?.cost)
    .map((s) => ({
      skinId: s.skin_id,
      nome: s.skin_name,
      arquivoCampeao: porId.get(s.champion_id)?.arquivoImagem ?? null,
      preco: s.cost,
      // O OP.GG dá o preço já com desconto; o cheio sai dele.
      precoCheio: Math.round(s.cost / (1 - s.discount_rate) / 5) * 5,
      desconto: Math.round(s.discount_rate * 100),
      termina: s.ended_at,
    }))
    .sort((a, b) => b.desconto - a.desconto);
}

// A assinatura muda quando a lista de skins ou o fim da promoção muda — é o
// que diz "saiu promoção nova".
export const assinaturaPromocoes = (lista) =>
  lista
    .map((s) => s.skinId)
    .sort((a, b) => a - b)
    .join(",") + `@${lista[0]?.termina ? semanaDaPromocao(lista[0].termina) : ""}`;

// Vale postar? Só quando é outra semana, ou quando a mesma semana ganhou skin
// que ainda não saiu (o OP.GG completa a lista aos poucos). A mesma promoção
// vinda da outra fonte, ou com menos skins, não sai de novo.
export function promocaoNova(anterior, atual) {
  if (!anterior) return true;
  const [idsAntes, semanaAntes] = String(anterior).split("@");
  const [idsAgora, semanaAgora] = String(atual).split("@");
  if (semanaAntes !== semanaAgora) return true;
  const ja = new Set(idsAntes.split(","));
  return idsAgora.split(",").some((id) => id && !ja.has(id));
}

// Junta o que já saiu nesta semana com a lista nova, para a próxima comparação.
export function juntarAssinaturas(anterior, atual) {
  const [idsAntes, semanaAntes] = String(anterior ?? "").split("@");
  const [idsAgora, semanaAgora] = String(atual).split("@");
  if (semanaAntes !== semanaAgora) return atual;
  const ids = [...new Set([...idsAntes.split(","), ...idsAgora.split(",")].filter(Boolean))].sort((x, y) => x - y);
  return `${ids.join(",")}@${semanaAgora}`;
}

// Visual novo (ver visual.js): as artes das maiores promoções em grade no
// topo e a lista com preço cheio riscado.
export function mensagemPromocoes(lista) {
  const fim = lista[0]?.termina ? Math.floor(new Date(lista[0].termina).getTime() / 1000) : null;
  const linhas = lista.slice(0, 30).map((s) => `**${s.nome}** · ~~${s.precoCheio}~~ **${s.preco} RP** · -${s.desconto}%`);
  return mensagemEmBloco(CORES.promocao, [
    galeria(
      lista
        .filter((s) => s.arquivoCampeao)
        .slice(0, 4)
        .map((s) => ({ url: urlSplashSkin(s.arquivoCampeao, s.skinId), descricao: s.nome }))
    ),
    texto(`## Skins em promoção na loja\n${fim ? `Até <t:${fim}:D> (<t:${fim}:R>)` : "Promoção da semana"}`),
    divisoria(),
    texto(linhas.join("\n") || "Nenhuma skin em promoção agora."),
    texto("-# Preços em RP"),
    linhaDeBotoes(botaoLink("Ver todas com imagem e preço", "https://wardbot.com.br/promocoes")),
  ]);
}

export function embedPromocoes(lista) {
  const linhas = lista.map(
    (s) => `**${s.nome}** — ~~${s.precoCheio}~~ **${s.preco} RP** · -${s.desconto}%`
  );
  const destaque = lista.find((s) => s.arquivoCampeao);
  return {
    title: "Skins em promoção na loja",
    description: linhas.join("\n").slice(0, 4000),
    color: 0xc8a24a,
    image: destaque ? { url: urlSplashSkin(destaque.arquivoCampeao, destaque.skinId) } : undefined,
    footer: lista[0]?.termina ? { text: `Promoção até ${dataCurta(lista[0].termina)}` } : undefined,
  };
}

// ---------- skins novas ----------

// As skins de cada campeão estão no JSON dele no Data Dragon, que muda a
// cada patch. Baixar o arquivo com todos os campeões (2,3 MB) estouraria o
// limite de CPU do plano free, então a varredura vai de pouco em pouco:
// alguns campeões por rodada do cron de 2 minutos, só quando o patch muda.
// Ao fim da volta completa, o que não estava no banco é skin nova.
const CAMPEOES_POR_RODADA = 10;

export async function varrerSkinsNovas(env) {
  const versao = await versaoAtual();
  if ((await pegarEstado(env, "skins_versao")) === versao) return { completo: true };

  let estado = null;
  try {
    estado = JSON.parse((await pegarEstado(env, "skins_varredura")) ?? "null");
  } catch {}
  if (estado?.versao !== versao) estado = { versao, cursor: 0, novas: [] };

  const campeoes = (await todosOsCampeoes(env, versao)).sort((a, b) => a.id - b.id);
  const lote = campeoes.slice(estado.cursor, estado.cursor + CAMPEOES_POR_RODADA);

  const { results } = await env.DB.prepare(
    `SELECT skin_id FROM skins_conhecidas WHERE campeao_id IN (${lote.map(() => "?").join(",")})`
  )
    .bind(...lote.map((c) => c.id))
    .all();
  const conhecidas = new Set(results.map((r) => r.skin_id));
  // A primeira volta de todas só aprende o que já existe — sem isso, o
  // primeiro deploy anunciaria as ~1.900 skins do jogo como "novas".
  const aprendendo = !(await pegarEstado(env, "skins_semeado"));

  const linhas = [];
  for (const campeao of lote) {
    const res = await fetch(`${DDRAGON}/cdn/${versao}/data/pt_BR/champion/${campeao.arquivoImagem}.json`);
    if (!res.ok) continue; // tenta de novo no próximo patch
    const skins = (await res.json()).data?.[campeao.arquivoImagem]?.skins ?? [];
    for (const skin of skins) {
      const id = Number(skin.id);
      if (!skin.num || conhecidas.has(id)) continue; // num 0 é a aparência padrão
      linhas.push([id, campeao.id, skin.name]);
      // Variação de cor ("Kai'Sa K/DA FIRESTARTER (Rubi)") vem no Data
      // Dragon como skin própria, mas com `parentSkin` apontando para a
      // principal — e sem arte. Fica registrada como conhecida, mas não é
      // anunciada: no patch 16.22 foram 8 variações por campeão, postadas uma
      // a uma, e o canal virou uma enxurrada de cartões vazios.
      if (skin.parentSkin != null) continue;
      if (!aprendendo) estado.novas.push({ skinId: id, nome: skin.name, campeao: campeao.nome, arquivoCampeao: campeao.arquivoImagem });
    }
  }

  // Várias linhas por INSERT: o plano free limita consultas por execução.
  const consultas = [];
  for (let i = 0; i < linhas.length; i += 25) {
    const grupo = linhas.slice(i, i + 25);
    consultas.push(
      env.DB.prepare(
        `INSERT OR IGNORE INTO skins_conhecidas (skin_id, campeao_id, nome) VALUES ${grupo.map(() => "(?, ?, ?)").join(",")}`
      ).bind(...grupo.flat())
    );
  }
  if (consultas.length) await env.DB.batch(consultas);

  estado.cursor += lote.length;
  if (estado.cursor < campeoes.length) {
    await salvarEstado(env, "skins_varredura", JSON.stringify(estado));
    return { cursor: estado.cursor, total: campeoes.length, novas: estado.novas.length };
  }

  // Volta completa: as novas ficam na fila para o cron de 15 minutos postar.
  // Postar aqui mesmo dividiria o limite de sub-requests com a varredura.
  if (estado.novas.length) {
    const fila = JSON.parse((await pegarEstado(env, "skins_para_postar")) ?? "[]");
    await salvarEstado(env, "skins_para_postar", JSON.stringify([...fila, ...estado.novas]));
  }
  await salvarEstado(env, "skins_versao", versao);
  await salvarEstado(env, "skins_varredura", "");
  if (aprendendo) await salvarEstado(env, "skins_semeado", new Date().toISOString());
  return { terminou: true, novas: estado.novas.length, aprendendo };
}

// Quantas skins aparecem com imagem; o resto entra só como nome na lista.
const SKINS_COM_IMAGEM = 4;

// Sempre UMA mensagem por patch, por maior que seja a leva de skins: as
// primeiras com a arte e todas listadas por nome. Antes era uma imagem por
// skin em quantas mensagens precisasse, e um patch grande inundava o canal.
export function mensagensSkinsNovas(novas) {
  // Defesa extra: variação de cor nunca chega aqui (ver varrerSkinsNovas),
  // mas se chegar, sai pelo nome com "(...)" no fim.
  const principais = novas.filter((s) => !/\([^)]*\)\s*$/.test(s.nome));
  if (!principais.length) return [];

  const lista = principais.map((s) => `• **${s.nome}**`);
  const visiveis = lista.slice(0, 25);
  const resto = lista.length - visiveis.length;
  return [
    mensagemEmBloco(CORES.skins, [
      galeria(
        principais
          .slice(0, SKINS_COM_IMAGEM)
          .map((s) => ({ url: urlSplashSkin(s.arquivoCampeao, s.skinId), descricao: s.nome }))
      ),
      texto(
        `## ${principais.length === 1 ? "Skin nova no jogo!" : `${principais.length} skins novas no jogo!`}\n` +
          visiveis.join("\n") +
          (resto > 0 ? `\n…e mais ${resto}.` : "")
      ),
    ]),
  ];
}

// ---------- vídeos do YouTube ----------

const CANAL_YOUTUBE = "UC2t5bjwHdUX4vM2g8TRDq5g"; // @leagueoflegends
const PAGINA_VIDEOS = "https://www.youtube.com/@leagueoflegends/videos";

// O feed RSS do YouTube (o jeito tradicional de acompanhar um canal) está
// respondendo 404 para todo mundo desde 10/2026. Com uma chave da YouTube
// Data API (gratuita) o bot usa a API oficial; sem ela, lê a própria página
// de vídeos do canal, que é mais frágil — o YouTube muda esse HTML de tempos
// em tempos.
// Spotlight Brasil: skins novas por completo e falas em PT-BR.
export const CANAL_SPOTLIGHT = { id: "UCfmC6SVii-_Fvz35LrU4Ttw", pagina: "https://www.youtube.com/@SpotlightBrasil/videos" };
// O canal também posta abertura de espólios, gameplay e conversa. Só passa o
// que o título diz ser de skin: o spotlight, os cromas e as falas. Na dúvida,
// fica de fora: melhor perder um vídeo do que postar o que não é skin.
export const ehVideoDeSkin = (titulo) => /skin spotlight|\bcromas?\b|\bfalas\b/i.test(titulo ?? "");

// Feed RSS do canal: leve, mas o YouTube já o deixou fora do ar antes.
async function videosDoFeed(canalId) {
  const res = await fetch(`https://www.youtube.com/feeds/videos.xml?channel_id=${canalId}`);
  if (!res.ok) return null;
  const xml = await res.text();
  const decodificar = (s) => s.replace(/&amp;/g, "&").replace(/&quot;/g, '"').replace(/&#39;/g, "'").replace(/&lt;/g, "<").replace(/&gt;/g, ">");
  const videos = [...xml.matchAll(/<entry>[\s\S]*?<yt:videoId>([\w-]{11})<\/yt:videoId>[\s\S]*?<title>([^<]*)<\/title>/g)].map((m) => ({
    id: m[1],
    titulo: decodificar(m[2]),
  }));
  return videos.length ? videos.slice(0, 8) : null;
}

export async function buscarVideos(env, canal = { id: CANAL_YOUTUBE, pagina: PAGINA_VIDEOS }) {
  if (canal.id !== CANAL_YOUTUBE) {
    const doFeed = await videosDoFeed(canal.id).catch(() => null);
    if (doFeed) return doFeed;
  }
  const chave = (env.YOUTUBE_API_KEY ?? "").trim();
  if (chave) {
    // Playlist de uploads do canal: mesmo id, com "UU" no lugar de "UC".
    const playlist = `UU${canal.id.slice(2)}`;
    const res = await fetch(
      `https://www.googleapis.com/youtube/v3/playlistItems?part=snippet&maxResults=8&playlistId=${playlist}&key=${encodeURIComponent(chave)}`
    );
    if (!res.ok) throw new Error(`YouTube API -> ${res.status}: ${(await res.text()).slice(0, 200)}`);
    const dados = await res.json();
    return (dados.items ?? []).map((i) => ({
      id: i.snippet.resourceId.videoId,
      titulo: i.snippet.title,
      capa: (i.snippet.thumbnails?.maxres ?? i.snippet.thumbnails?.standard ?? i.snippet.thumbnails?.high)?.url,
    }));
  }

  const res = await fetch(canal.pagina, {
    headers: {
      "User-Agent": "Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/156.0 Safari/537.36",
      "Accept-Language": "pt-BR,pt;q=0.9",
      // Sem isto, um cron rodando num data center europeu cai na tela de
      // consentimento de cookies em vez da lista de vídeos.
      Cookie: "SOCS=CAI; CONSENT=YES+cb",
    },
  });
  if (!res.ok) throw new Error(`Página de vídeos do YouTube -> ${res.status}`);
  const html = await res.text();

  // Cada vídeo da grade é um "lockupViewModel"; os primeiros são os mais
  // recentes. Recorte por texto em vez de JSON.parse: o HTML tem 1,3 MB.
  const videos = [];
  for (const bloco of html.split('"richItemRenderer":{"content":{"lockupViewModel"').slice(1, 9)) {
    const id = bloco.match(/"videoId":"([\w-]{11})"/)?.[1] ?? bloco.match(/\/vi(?:_lc)?\/([\w-]{11})\//)?.[1];
    const titulo = bloco.match(/"title":\{"content":"((?:[^"\\]|\\.)*)"/)?.[1];
    if (!id || !titulo) continue;
    videos.push({ id, titulo: JSON.parse(`"${titulo}"`) });
  }
  if (!videos.length) throw new Error("Não achei vídeos na página do canal (o YouTube mudou o HTML?)");
  return videos;
}

// Nem todo vídeo tem a capa em alta (maxresdefault): os enviados em
// resolução baixa só têm as menores, e a grande dá 404 ("Falha ao carregar a
// imagem" no Discord). Confere antes e cai para a maior que existir.
export async function comCapa(video) {
  if (video.capa) return video;
  for (const tamanho of ["maxresdefault", "sddefault"]) {
    const url = `https://i.ytimg.com/vi/${video.id}/${tamanho}.jpg`;
    const ok = await fetch(url, { method: "HEAD" }).then((r) => r.ok).catch(() => false);
    if (ok) return { ...video, capa: url };
  }
  return { ...video, capa: `https://i.ytimg.com/vi/${video.id}/hqdefault.jpg` };
}

// Mesmo visual dos outros avisos: a capa grande do vídeo, o título e um
// botão para assistir. Troca feita a pedido: neste formato o Discord não
// mostra o player embutido (a prévia de link não existe aqui), então o vídeo
// abre no YouTube pelo botão.
// Formato "player": mensagem simples com o link atrás de "▶ Assistir", para o
// Discord mostrar o player e o vídeo tocar ali mesmo (o cartão não tem
// player). O título já aparece no player, então não se repete no texto.
const ORIGEM_VIDEO = { lol: "Vídeo novo no canal oficial do LoL", spotlight: "Spotlight Brasil", wrvideos: "Vídeo novo do Wild Rift", wrskins: "Skin nova do Wild Rift" };

export function mensagemVideoPlayer(video, origem = "lol") {
  return { content: `-# 🎬 ${ORIGEM_VIDEO[origem] ?? ORIGEM_VIDEO.lol}\n[▶ Assistir](https://www.youtube.com/watch?v=${video.id})` };
}

// O post de vídeo no formato que o servidor escolheu ("cartao" é o padrão).
export function mensagemDoVideo(video, formato = "cartao", origem = "lol") {
  return formato === "player" ? mensagemVideoPlayer(video, origem) : mensagemVideo(video, origem);
}

export function mensagemVideo(video, origem = "lol") {
  const url = `https://www.youtube.com/watch?v=${video.id}`;
  return mensagemEmBloco(CORES.video, [
    galeria([{ url: video.capa ?? `https://i.ytimg.com/vi/${video.id}/maxresdefault.jpg` }]),
    texto(`-# 🎬 ${ORIGEM_VIDEO[origem] ?? ORIGEM_VIDEO.lol}\n## ${video.titulo.slice(0, 250)}`),
    linhaDeBotoes(botaoLink("▶ Assistir no YouTube", url)),
  ]);
}
