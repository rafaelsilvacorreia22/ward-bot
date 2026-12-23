// O que o Wild Rift publica fora do site de notícias:
// - vídeos do canal oficial brasileiro (@wildriftBR), sem os Shorts;
// - skins novas, pelos vídeos do SkinSpotlights Wild Rift;
// - novidades: as publicações curtas do canal oficial (Shorts e a aba
//   Comunidade), com textos no mesmo estilo dos posts do X. O X não deixa ler
//   os posts sem conta paga.

import { CORES, mensagemEmBloco, texto, galeria, linhaDeBotoes, botaoLink } from "./visual.js";
import { mensagemDoVideo } from "./avisos.js";
import { normalizarNome, todosOsCampeoes, versaoAtual } from "./riot.js";

export const CANAL_WR = { id: "UCbX8tval6itYrn4x6rrQPdA", endereco: "https://www.youtube.com/@wildriftBR" };
export const CANAL_WR_SPOTLIGHT = { id: "UCr8PQGDXXqC7fV-3aj8e5kA", endereco: "https://www.youtube.com/@SkinSpotlightsWildRift" };

const NAVEGADOR = {
  "User-Agent": "Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/156.0 Safari/537.36",
  "Accept-Language": "pt-BR,pt;q=0.9",
  Cookie: "SOCS=CAI; CONSENT=YES+cb",
};

const HORA = 3600_000;
// Só vira aviso o que saiu há menos disto. Sem este limite, um vídeo apagado
// no canal faria um antigo "subir" na lista e ser anunciado como novo.
const NOVO_ATE = 72 * HORA;

export const ehRecente = (item, agora = Date.now()) => Number.isFinite(item.publicado) && agora - item.publicado < NOVO_ATE;

const semEntidades = (s) =>
  s.replace(/&quot;/g, '"').replace(/&#39;/g, "'").replace(/&lt;/g, "<").replace(/&gt;/g, ">").replace(/&amp;/g, "&");

// O feed do canal: traz a data exata e diz quais são Shorts (pelo endereço).
export function lerFeed(xml) {
  return xml
    .split("<entry>")
    .slice(1)
    .map((e) => ({
      id: e.match(/<yt:videoId>([\w-]{11})</)?.[1],
      titulo: semEntidades(e.match(/<title>([^<]*)</)?.[1] ?? "").trim(),
      publicado: Date.parse(e.match(/<published>([^<]*)</)?.[1] ?? ""),
      short: /href="https:\/\/www\.youtube\.com\/shorts\//.test(e),
    }))
    .filter((v) => v.id && v.titulo);
}

// "há 4 dias", "há 2 sem.", "3 hours ago" -> quando foi, aproximado.
export function quandoFoi(relativo, agora = Date.now()) {
  const m = String(relativo ?? "").match(/(\d+)\s*(m[eê]s|mon|seg|sec|min|h|d|sem|week|a|y)/i);
  if (!m) return NaN;
  const u = m[2].toLowerCase();
  const horas = /^m[eê]s|^mon/.test(u) ? 720 : /^se[gc]/.test(u) ? 0 : u === "min" ? 1 / 60 : u === "h" ? 1 : u === "d" ? 24 : /^(sem|week)/.test(u) ? 168 : 8760;
  return agora - Number(m[1]) * horas * HORA;
}

export function lerPaginaDeVideos(html, agora = Date.now()) {
  const videos = [];
  for (const bloco of html.split('"richItemRenderer":{"content":{"lockupViewModel"').slice(1, 13)) {
    const id = bloco.match(/"videoId":"([\w-]{11})"/)?.[1];
    const titulo = bloco.match(/"title":\{"content":"((?:[^"\\]|\\.)*)"/)?.[1];
    if (!id || !titulo) continue;
    const quando = [...bloco.matchAll(/"content":"([^"]{3,40})"/g)].map((m) => m[1]).find((t) => /^(há|transmitido|estreou)\s|\sago$/i.test(t));
    videos.push({ id, titulo: JSON.parse(`"${titulo}"`), publicado: quandoFoi(quando, agora), short: false });
  }
  return videos;
}

async function pagina(url) {
  const res = await fetch(url, { headers: NAVEGADOR });
  if (!res.ok) throw new Error(`YouTube -> ${res.status}`);
  return res.text();
}

async function feed(canal) {
  const res = await fetch(`https://www.youtube.com/feeds/videos.xml?channel_id=${canal.id}`);
  return res.ok ? lerFeed(await res.text()) : [];
}

// Vídeos longos do canal, do mais novo para o mais antigo. O feed já saiu do
// ar antes: sem ele (ou se ele só tiver Shorts), vale a página de vídeos.
export async function videosWR(canal) {
  const doFeed = (await feed(canal).catch(() => [])).filter((v) => !v.short);
  if (doFeed.length) return doFeed;
  const daPagina = lerPaginaDeVideos(await pagina(`${canal.endereco}/videos`));
  if (!daPagina.length) throw new Error(`Não achei vídeos em ${canal.endereco} (o YouTube mudou o HTML?)`);
  return daPagina;
}

// Só os "Skin Spotlight": cada um mostra uma skin.
export const spotlightsWR = async () => (await videosWR(CANAL_WR_SPOTLIGHT)).filter((v) => /skin spotlight/i.test(v.titulo));

// ---------- publicações ----------

// Recorta cada objeto {"chave":{...}} do JSON da página contando as chaves,
// sem ler o arquivo inteiro (passa de 1 MB).
export function objetosDe(html, chave, maximo = 10) {
  const achados = [];
  const marca = `"${chave}":{`;
  let i = html.indexOf(marca);
  while (i >= 0 && achados.length < maximo) {
    const inicio = i + marca.length - 1;
    let nivel = 0;
    let texto = false;
    let j = inicio;
    for (; j < html.length; j++) {
      const c = html[j];
      if (texto) {
        if (c === "\\") j++;
        else if (c === '"') texto = false;
      } else if (c === '"') texto = true;
      else if (c === "{") nivel++;
      else if (c === "}" && --nivel === 0) break;
    }
    try {
      achados.push(JSON.parse(html.slice(inicio, j + 1)));
    } catch {}
    i = html.indexOf(marca, j);
  }
  return achados;
}

const juntar = (t) => (t?.runs ?? []).map((r) => r.text).join("");

export function lerPublicacoes(html, agora = Date.now()) {
  const maior = (img) => img?.image?.thumbnails?.at(-1)?.url?.replace(/^\/\//, "https://").replace(/=.*$/, "=s1200");
  return objetosDe(html, "backstagePostRenderer")
    .map((p) => {
      const anexo = p.backstageAttachment ?? {};
      const imagens = [anexo.backstageImageRenderer, ...(anexo.postMultiImageRenderer?.images ?? []).map((i) => i.backstageImageRenderer)]
        .map(maior)
        .filter(Boolean);
      return { id: p.postId, texto: juntar(p.contentText).trim(), publicado: quandoFoi(juntar(p.publishedTimeText), agora), imagens };
    })
    // Sem imagem é enquete ou vídeo: o vídeo já sai pelos outros avisos.
    .filter((p) => p.id && p.imagens.length);
}

// Shorts e publicações juntos, do mais novo para o mais antigo. Se uma das
// duas fontes falhar, a outra continua valendo.
export async function novidadesWR() {
  const [curtos, publicacoes] = await Promise.allSettled([feed(CANAL_WR), pagina(`${CANAL_WR.endereco}/posts`).then((h) => lerPublicacoes(h))]);
  const lista = [
    ...(curtos.value ?? []).filter((v) => v.short).map((v) => ({ ...v, tipo: "short" })),
    ...(publicacoes.value ?? []).map((p) => ({ ...p, tipo: "publicacao" })),
  ];
  if (!lista.length) throw new Error(publicacoes.reason?.message ?? "Não achei publicações do Wild Rift no YouTube");
  return lista.sort((a, b) => (b.publicado || 0) - (a.publicado || 0));
}

// O texto vem de fora: tira o que o Discord leria como formatação ou menção.
const limpo = (t) => t.replace(/([*_~`|\\])/g, "\\$1").replace(/^([#>-])/gm, "\\$1").replace(/@(everyone|here)/g, "@\u200b$1");

export function mensagemNovidadeWR(n) {
  if (n.tipo === "short") {
    return { content: `-# 📱 Novidades do Wild Rift\n[▶ Assistir](https://www.youtube.com/shorts/${n.id})` };
  }
  return mensagemEmBloco(CORES.wildrift, [
    texto(`-# 📱 Novidades do Wild Rift${n.texto ? `\n${limpo(n.texto).slice(0, 1800)}` : ""}`),
    galeria(n.imagens.map((url) => ({ url }))),
    linhaDeBotoes(botaoLink("Ver publicação", `https://www.youtube.com/post/${n.id}`)),
  ]);
}

export const mensagemVideoWR = (video, formato) => mensagemDoVideo(video, formato, "wrvideos");

// ---------- nome da skin em português ----------

// "Snow Day Zoe Wild Rift Skin Spotlight" -> "Snow Day Zoe"
export const nomeDaSkin = (titulo) => titulo.replace(/\s*[-|–]?\s*(wild rift\s*)?skin spotlight.*$/i, "").trim();

// Acha a mesma skin no LoL para usar o nome oficial em português. Skin que só
// existe no celular (ou qualquer falha) fica com o nome original.
export async function skinEmPortugues(env, titulo) {
  const nome = nomeDaSkin(titulo);
  try {
    const versao = await versaoAtual();
    const alvo = normalizarNome(nome);
    const campeao = (await todosOsCampeoes(env, versao))
      .filter((c) => alvo.endsWith(normalizarNome(c.nome)))
      .sort((a, b) => b.nome.length - a.nome.length)[0];
    if (!campeao) return nome;
    const skins = (idioma) =>
      fetch(`https://ddragon.leagueoflegends.com/cdn/${versao}/data/${idioma}/champion/${campeao.arquivoImagem}.json`)
        .then((r) => r.json())
        .then((d) => d.data[campeao.arquivoImagem].skins);
    const [en, pt] = await Promise.all([skins("en_US"), skins("pt_BR")]);
    const igual = en.find((s) => normalizarNome(s.name) === alvo);
    const oficial = pt.find((s) => igual && s.id === igual.id)?.name;
    if (oficial) return oficial;
    // Skin só do celular numa linha que existe no LoL ("Snow Day"): usa o nome
    // da linha em português, no mesmo formato das skins de lá.
    const linha = nome.slice(0, -campeao.nome.length).trim();
    if (!linha) return nome;
    const linhas = (idioma) =>
      fetch(`https://raw.communitydragon.org/latest/plugins/rcp-be-lol-game-data/global/${idioma}/v1/skinlines.json`).then((r) => r.json());
    const [linhasEn, linhasPt] = await Promise.all([linhas("default"), linhas("pt_br")]);
    const mesma = linhasEn.find((l) => normalizarNome(l.name) === normalizarNome(linha));
    const traduzida = mesma && linhasPt.find((l) => l.id === mesma.id)?.name;
    return traduzida && traduzida !== mesma.name ? `${campeao.nome} ${traduzida}` : nome;
  } catch {
    return nome;
  }
}

export function mensagemSkinWR(video, nome, formato) {
  if (formato !== "player") return mensagemDoVideo({ ...video, titulo: nome }, "cartao", "wrskins");
  const m = mensagemDoVideo(video, "player", "wrskins");
  return { ...m, content: m.content.replace("\n", `\n**${limpo(nome)}**\n`) };
}
