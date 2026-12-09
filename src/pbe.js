// Novidades do PBE (o servidor de testes da Riot): skins e ícones que
// apareceram lá e ainda não estão no jogo normal.
//
// Fonte: os arquivos oficiais do cliente do LoL, espelhados pelo
// CommunityDragon (raw.communitydragon.org) — um para o PBE e outro para o
// jogo atual ("latest"). O que existe no PBE e não existe no jogo é novidade.
// É de graça, não depende de rede social e chega antes de qualquer post.
//
// Aqui fica só a parte de montar a mensagem; buscar e comparar os arquivos
// fica para quem chama.

import { CORES, texto, galeria, mensagemEmBloco, resumir } from "./visual.js";

const CDRAGON = "https://raw.communitydragon.org";

// "/lol-game-data/assets/ASSETS/Characters/Nami/..." -> URL do arquivo no PBE.
// O CommunityDragon guarda tudo em minúsculas.
export function arquivoDoPbe(caminho) {
  if (!caminho) return null;
  const resto = String(caminho).replace(/^\/lol-game-data\/assets\//i, "").toLowerCase();
  return `${CDRAGON}/pbe/plugins/rcp-be-lol-game-data/global/default/${resto}`;
}

// Só imagens vindas do PBE entram no post.
export const IMAGEM_DO_PBE = /^https:\/\/raw\.communitydragon\.org\/pbe\/[a-z0-9_./-]+\.(jpg|png)$/;

const RARIDADE = {
  kUltimate: "Suprema",
  kTranscendent: "Transcendente",
  kMythic: "Mítica",
  kLegendary: "Lendária",
  kEpic: "Épica",
};
const ORDEM_RARIDADE = ["kTranscendent", "kUltimate", "kMythic", "kLegendary", "kEpic"];
const peso = (s) => {
  const i = ORDEM_RARIDADE.indexOf(s.rarity);
  return i < 0 ? ORDEM_RARIDADE.length : i;
};

// Ícones da mesma leva ("Temporada 2026 – Ícone Ouro", "... Prata"...) viram
// uma linha só; os outros aparecem um por um, sem o "Ícone" repetido.
export function linhasDosIcones(icones) {
  const grupos = new Map();
  const soltos = [];
  for (const i of icones) {
    const [prefixo, resto] = String(i.title).split(/\s+[–-]\s+/);
    if (resto) {
      if (!grupos.has(prefixo)) grupos.set(prefixo, []);
      grupos.get(prefixo).push(i);
    } else soltos.push(i);
  }
  const linhas = [];
  for (const [prefixo, lista] of grupos) {
    if (lista.length >= 3) linhas.push(`• **${prefixo}** · ${lista.length} ícones`);
    else soltos.push(...lista);
  }
  const limpo = nomeCurtoDoIcone;
  const semNome = soltos.filter((i) => SEM_TRADUCAO.test(i.title)).length;
  return [
    ...soltos.filter((i) => !SEM_TRADUCAO.test(i.title)).map((i) => `• ${limpo(i.title)}`),
    ...linhas,
    ...(semNome ? [`• ${semNome} ${semNome === 1 ? "ícone ainda sem nome" : "ícones ainda sem nome"}`] : []),
  ];
}

// Monta UM post só por leva de novidades (vários posts seguidos enchem o
// canal de quem recebe), no jeito das notícias e não no do patch: sem arte
// montada nem seções com divisória. Em cima, as splashes das skins novas
// lado a lado; embaixo, o título, cada skin com a raridade e um trecho da
// descrição oficial, os ícones novos numa linha e as imagens deles. Skin
// ainda sem imagem ganha o aviso na própria linha.
// skins: [{ id, name, rarity, description, imagem }] (imagem já conferida
// pela varredura; null quando ainda não existe); icones: [{ id, title,
// imagePath }]. Devolve uma lista (com uma mensagem) para quem envia.
const MAX_SKINS_LISTADAS = 10;
// Espaço para as skins com descrição, deixando folga para o título, os
// ícones e o rodapé dentro dos 4000 caracteres.
const ORCAMENTO_SKINS = 2400;

export function mensagensDoPbe({ versao, skins = [], icones = [], quando = Date.now() }) {
  const ordenadas = skins.slice().sort((a, b) => peso(a) - peso(b) || a.id - b.id);
  const temImagem = (s) => s.imagem && IMAGEM_DO_PBE.test(s.imagem);

  const resumo = [
    skins.length ? `${skins.length} ${skins.length === 1 ? "skin nova" : "skins novas"}` : null,
    icones.length ? `${icones.length} ${icones.length === 1 ? "ícone novo" : "ícones novos"}` : null,
  ].filter(Boolean);
  const titulo = skins.length && icones.length ? "Skins e ícones novos no PBE" : skins.length ? "Skins novas no PBE" : "Ícones novos no PBE";

  // Todas as skins entram. As primeiras levam a descrição enquanto couber no
  // limite de texto do Discord (4000 caracteres por mensagem); as outras
  // vêm só com nome e raridade, numa linha corrida.
  const nomeDaSkin = (s) => `**${s.name}**${RARIDADE[s.rarity] ? ` · ${RARIDADE[s.rarity]}` : ""}`;
  const linhasSkins = [];
  let usados = 0;
  let detalhadas = 0;
  for (const s of ordenadas) {
    const linha =
      nomeDaSkin(s) +
      (s.description ? `\n-# ${resumir(s.description, 170)}` : "") +
      (temImagem(s) ? "" : "\n-# 🖼️ Ainda não há imagens desta skin no PBE.");
    if (detalhadas >= MAX_SKINS_LISTADAS || usados + linha.length > ORCAMENTO_SKINS) break;
    linhasSkins.push(linha);
    usados += linha.length + 1;
    detalhadas++;
  }
  const resto = ordenadas.slice(detalhadas);
  if (resto.length)
    linhasSkins.push(
      `\n**Também chegaram:** ${resto.map((s) => `${s.name}${RARIDADE[s.rarity] ? ` (${RARIDADE[s.rarity]})` : ""}`).join(" · ")}`
    );

  // Ícones: os avulsos primeiro (costumam ser os das skins).
  const avulsosPrimeiro = icones
    .slice()
    .sort((a, b) => Number(/\s[–-]\s/.test(a.title)) - Number(/\s[–-]\s/.test(b.title)) || a.id - b.id);
  const linhaIcones = icones.length
    ? `**Ícones novos:** ${linhasDosIcones(icones).map((l) => l.replace(/^• /, "")).join(" · ")}`
    : null;

  const corpo = [
    `-# 🧪 Novidade no PBE${versao ? ` · versão ${versao}` : ""}`,
    `## ${titulo}`,
    `Chegou ao servidor de testes: ${resumo.join(" e ")}. O que aparece no PBE costuma chegar ao LoL em uma ou duas atualizações.`,
    linhasSkins.length ? `\n${linhasSkins.join("\n")}` : null,
    linhaIcones ? `\n${linhaIcones}` : null,
  ]
    .filter(Boolean)
    .join("\n");

  return [
    mensagemEmBloco(CORES.pbe, [
      galeria(ordenadas.filter(temImagem).slice(0, 4).map((s) => ({ url: s.imagem }))),
      texto(corpo),
      icones.length && galeria(avulsosPrimeiro.slice(0, 10).map((i) => ({ url: arquivoDoPbe(i.imagePath) }))),
      texto(`-# Fonte: arquivos oficiais do PBE (Riot Games). Pode mudar até chegar ao jogo · <t:${Math.floor(quando / 1000)}:D>`),
    ]),
  ];
}

// Confere se a splash de cada skin nova já existe (às vezes a skin entra no
// PBE antes da arte). Uma consulta leve por skin nova — são poucas.
export async function comImagens(skins) {
  return Promise.all(
    skins.map(async (s) => {
      const url = arquivoDoPbe(s.uncenteredSplashPath || s.splashPath);
      const existe = url ? await fetch(url, { method: "HEAD" }).then((r) => r.ok).catch(() => false) : false;
      return { id: s.id, name: s.name, rarity: s.rarity, description: s.description ?? "", imagem: existe ? url : null };
    })
  );
}

// ---------- varredura ----------
//
// Roda no cron de 2 minutos, em etapas, para caber no limite de CPU do plano
// grátis (o arquivo com todas as skins tem ~7 MB — ler de uma vez estoura):
//   1. a versão do PBE mudou? (arquivo de poucos bytes; se não, para aqui)
//   2. ícones: um arquivo de ~2 MB, lido só atrás dos ids
//   3. skins: o arquivo de cada campeão, alguns por rodada
// No fim, o que não estava na lista de conhecidos é novidade. A primeira volta
// completa só aprende o que já existe (senão anunciaria o jogo inteiro).

const PBE_DADOS = `${CDRAGON}/pbe/plugins/rcp-be-lol-game-data/global/pt_br/v1`;
const CAMPEOES_POR_RODADA = 8;
// Proteção contra arquivo quebrado: novidade demais de uma vez não é
// novidade, é o espelho mudando de formato.
const LIMITE_NOVIDADES = 80;

async function baixar(url, comoTexto = false) {
  const res = await fetch(url, { headers: { "User-Agent": "ward-bot (https://wardbot.com.br)" } });
  if (!res.ok) throw new Error(`PBE ${url.split("/").pop()} -> ${res.status}`);
  return comoTexto ? res.text() : res.json();
}

const lerLista = (bruto) => {
  try {
    const v = JSON.parse(bruto ?? "null");
    return Array.isArray(v) ? v : null;
  } catch {
    return null;
  }
};

// Ids e nomes dos ícones direto do texto, sem montar o JSON inteiro.
export function iconesDoTexto(textoBruto, conhecidos) {
  const novos = [];
  const ids = [];
  for (const m of textoBruto.matchAll(/\{"id":(\d+),"contentId":"[^"]*","title":"((?:[^"\\]|\\.)*)"/g)) {
    const id = Number(m[1]);
    ids.push(id);
    if (conhecidos && !conhecidos.has(id)) {
      novos.push({ id, title: JSON.parse(`"${m[2]}"`), imagePath: `/lol-game-data/assets/v1/profile-icons/${id}.jpg` });
    }
  }
  return { ids, novos };
}

// No PBE, ícone novo costuma chegar antes da tradução: o pt-BR vem com a
// chave crua ("summoner_icon_title_7373"). Aí vale o nome em inglês; se nem
// ele existe ainda, o ícone entra só na contagem, sem nome.
export const SEM_TRADUCAO = /^summoner_icon_title_\d+$/i;
export function nomesEmIngles(icones, textoIngles) {
  if (!icones.some((i) => SEM_TRADUCAO.test(i.title))) return icones;
  const ingles = new Map();
  for (const m of textoIngles.matchAll(/\{"id":(\d+),"contentId":"[^"]*","title":"((?:[^"\\]|\\.)*)"/g)) {
    ingles.set(Number(m[1]), JSON.parse(`"${m[2]}"`));
  }
  return icones.map((i) => (SEM_TRADUCAO.test(i.title) && ingles.get(i.id) ? { ...i, title: ingles.get(i.id), emIngles: true } : i));
}

// Uma rodada da varredura. Devolve { dados } quando terminou uma volta e achou
// novidade; quem chama envia para os servidores.
export async function varrerPbe(env, { pegarEstado, salvarEstado }) {
  let estado = null;
  try {
    estado = JSON.parse((await pegarEstado(env, "pbe_varredura")) ?? "null");
  } catch {}

  if (!estado || estado.etapa === "pronto") {
    const { version } = await baixar(`${CDRAGON}/pbe/content-metadata.json`);
    if (estado?.versao === version) return { completo: true };
    estado = { versao: version, etapa: "icones", cursor: 0, campeoes: [], skins: [], icones: [] };
  }

  const semeado = Boolean(await pegarEstado(env, "pbe_semeado"));

  if (estado.etapa === "icones") {
    const conhecidos = lerLista(await pegarEstado(env, "pbe_icones_conhecidos"));
    const { ids, novos } = iconesDoTexto(await baixar(`${PBE_DADOS}/summoner-icons.json`, true), conhecidos ? new Set(conhecidos) : null);
    if (!ids.length) throw new Error("PBE: não reconheci a lista de ícones (o formato mudou?)");
    estado.icones = semeado && novos.length && novos.some((i) => SEM_TRADUCAO.test(i.title))
      ? nomesEmIngles(novos, await baixar(`${PBE_DADOS.replace("/pt_br/", "/default/")}/summoner-icons.json`, true))
      : semeado ? novos : [];
    await salvarEstado(env, "pbe_icones_conhecidos", JSON.stringify([...new Set([...(conhecidos ?? []), ...ids])]));
    estado.campeoes = (await baixar(`${PBE_DADOS}/champion-summary.json`)).map((c) => c.id).filter((id) => id > 0);
    estado.etapa = "skins";
    await salvarEstado(env, "pbe_varredura", JSON.stringify(estado));
    return { etapa: "icones", novos: estado.icones.length };
  }

  // Etapa das skins.
  const conhecidas = new Set(lerLista(await pegarEstado(env, "pbe_skins_conhecidas")) ?? []);
  const lote = estado.campeoes.slice(estado.cursor, estado.cursor + CAMPEOES_POR_RODADA);
  for (const id of lote) {
    const campeao = await baixar(`${PBE_DADOS}/champions/${id}.json`).catch(() => null);
    for (const s of campeao?.skins ?? []) {
      if (s.isBase || conhecidas.has(s.id)) continue;
      conhecidas.add(s.id);
      if (semeado) {
        estado.skins.push({
          id: s.id,
          name: s.name,
          rarity: s.rarity,
          description: s.description ?? "",
          uncenteredSplashPath: s.uncenteredSplashPath,
          splashPath: s.splashPath,
        });
      }
    }
  }
  await salvarEstado(env, "pbe_skins_conhecidas", JSON.stringify([...conhecidas]));
  estado.cursor += lote.length;

  if (estado.cursor < estado.campeoes.length) {
    await salvarEstado(env, "pbe_varredura", JSON.stringify(estado));
    return { etapa: "skins", cursor: estado.cursor, de: estado.campeoes.length };
  }

  // Volta completa.
  const { skins, icones, versao } = estado;
  await salvarEstado(env, "pbe_varredura", JSON.stringify({ versao, etapa: "pronto" }));
  if (!semeado) {
    await salvarEstado(env, "pbe_semeado", new Date().toISOString());
    return { aprendeu: true };
  }
  if (!skins.length && !icones.length) return { novidades: 0 };
  if (skins.length + icones.length > LIMITE_NOVIDADES) {
    throw new Error(`PBE: ${skins.length + icones.length} novidades de uma vez — não postei (o espelho mudou de formato?)`);
  }
  return { skins: skins.length, icones: icones.length, versao: versao.split("+")[0], dados: { skins: await comImagens(skins), icones } };
}

// Para o botão "postar agora" do painel quando ainda não há post guardado:
// monta na hora o que o PBE tem de diferente do jogo atual. Só os ícones —
// dá para comparar os dois arquivos dentro do limite de uma requisição; as
// skins precisam da varredura aos poucos.
export async function novidadesAgora() {
  const [pbe, atual] = await Promise.all([
    baixar(`${PBE_DADOS}/summoner-icons.json`, true),
    baixar(`${CDRAGON}/latest/plugins/rcp-be-lol-game-data/global/pt_br/v1/summoner-icons.json`, true),
  ]);
  const { version } = await baixar(`${CDRAGON}/pbe/content-metadata.json`).catch(() => ({ version: "" }));
  const { novos } = iconesDoTexto(pbe, new Set(iconesDoTexto(atual, null).ids));
  return mensagensDoPbe({ versao: version.split(".").slice(0, 2).join("."), icones: novos });
}

// Conserta um post já montado em que ícones saíram com a chave crua
// ("summoner_icon_title_7373"): troca pelo nome em inglês do PBE.
export function corrigirPostsSemNome(posts, textoIngles) {
  const ingles = new Map();
  for (const m of textoIngles.matchAll(/\{"id":(\d+),"contentId":"[^"]*","title":"((?:[^"\\]|\\.)*)"/g)) {
    ingles.set(Number(m[1]), JSON.parse(`"${m[2]}"`));
  }
  const texto = JSON.stringify(posts).replace(/summoner_icon_title_(\d+)/gi, (chave, id) =>
    ingles.has(Number(id)) ? JSON.stringify(ingles.get(Number(id))).slice(1, -1) : chave
  );
  return JSON.parse(texto);
}

// Como o nome do ícone aparece no post: sem o "Ícone" repetido no começo.
export function nomeCurtoDoIcone(t) {
  return String(t).replace(/^Ícone\s+(de\s+)?/i, "").replace(/\s+[–-]\s+/, " · ");
}

// Nomes em português que já chegaram para ícones que saíram em inglês:
// devolve { inglês -> português } só dos que a Riot já traduziu.
export function traducoesQueChegaram(pendentes, textoPtBr) {
  const pt = new Map();
  for (const m of textoPtBr.matchAll(/\{"id":(\d+),"contentId":"[^"]*","title":"((?:[^"\\]|\\.)*)"/g)) {
    pt.set(Number(m[1]), JSON.parse(`"${m[2]}"`));
  }
  const trocas = {};
  for (const [id, ingles] of Object.entries(pendentes ?? {})) {
    const nome = pt.get(Number(id));
    if (nome && !SEM_TRADUCAO.test(nome)) trocas[ingles] = nomeCurtoDoIcone(nome);
  }
  return trocas;
}

// Aplica as trocas no texto de uma mensagem do Discord já postada e devolve
// só o que dá para mandar de volta na edição (as imagens voltam só com a url).
export function mensagemTraduzida(mensagem, trocas) {
  const trocar = (texto) =>
    Object.entries(trocas)
      .sort((a, b) => b[0].length - a[0].length)
      .reduce((t, [de, para]) => t.split(de).join(para), texto);
  const limpar = (v) => {
    if (Array.isArray(v)) return v.map(limpar);
    if (!v || typeof v !== "object") return v;
    if (v.media) return { ...limpar({ ...v, media: undefined }), media: { url: v.media.url } };
    const o = {};
    for (const [k, valor] of Object.entries(v)) {
      if (valor === undefined) continue;
      o[k] = k === "content" && typeof valor === "string" ? trocar(valor) : limpar(valor);
    }
    return o;
  };
  return { components: limpar(mensagem.components ?? []) };
}
