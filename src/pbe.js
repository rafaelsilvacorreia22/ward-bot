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

import { CORES, texto, galeria, mensagemEmBloco, resumir, citar } from "./visual.js";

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
  const limpo = (t) => String(t).replace(/^Ícone\s+(de\s+)?/i, "").replace(/\s+[–-]\s+/, " · ");
  return [...soltos.map((i) => `• ${limpo(i.title)}`), ...linhas];
}

// Monta os posts no estilo das notícias, não no do patch: um card por skin
// nova (a splash grande em cima, o nome, a raridade e a descrição oficial) e
// um card com os ícones novos. Skin ainda sem imagem ganha o aviso no lugar
// da arte. skins: [{ id, name, rarity, description, imagem }] (imagem já
// conferida pela varredura; null quando ainda não existe); icones:
// [{ id, title, imagePath }].
const MAX_CARDS_DE_SKIN = 6;

export function mensagensDoPbe({ versao, skins = [], icones = [], quando = Date.now() }) {
  const data = `<t:${Math.floor(quando / 1000)}:D>`;
  const rodape = `-# Pode mudar até chegar ao jogo · ${data}`;
  const ordenadas = skins.slice().sort((a, b) => peso(a) - peso(b) || a.id - b.id);
  const mensagens = [];

  for (const s of ordenadas.slice(0, MAX_CARDS_DE_SKIN)) {
    const imagem = s.imagem && IMAGEM_DO_PBE.test(s.imagem) ? s.imagem : null;
    const raridade = RARIDADE[s.rarity];
    mensagens.push(
      mensagemEmBloco(CORES.pbe, [
        imagem && galeria([{ url: imagem }]),
        texto(
          `-# 🧪 Novidade no PBE · Skin nova${versao ? ` · versão ${versao}` : ""}\n` +
            `## ${s.name}\n` +
            (raridade ? `**Skin ${raridade}**\n` : "") +
            (s.description ? `${citar(resumir(s.description, 420))}\n` : "") +
            (imagem ? "" : "-# 🖼️ Ainda não há imagens desta skin no PBE.\n") +
            rodape
        ),
      ])
    );
  }
  const sobraram = ordenadas.slice(MAX_CARDS_DE_SKIN);
  if (sobraram.length) {
    mensagens.push(
      mensagemEmBloco(CORES.pbe, [
        texto(
          `-# 🧪 Novidade no PBE\n## Mais skins novas\n${sobraram
            .map((s) => `• **${s.name}**${RARIDADE[s.rarity] ? ` · ${RARIDADE[s.rarity]}` : ""}`)
            .join("\n")}\n${rodape}`
        ),
      ])
    );
  }

  if (icones.length) {
    // Os avulsos primeiro (costumam ser os das skins), até 10 imagens.
    const avulsosPrimeiro = icones
      .slice()
      .sort((a, b) => Number(/\s[–-]\s/.test(a.title)) - Number(/\s[–-]\s/.test(b.title)) || a.id - b.id);
    mensagens.push(
      mensagemEmBloco(CORES.pbe, [
        galeria(avulsosPrimeiro.slice(0, 10).map((i) => ({ url: arquivoDoPbe(i.imagePath) }))),
        texto(
          `-# 🧪 Novidade no PBE · Ícones${versao ? ` · versão ${versao}` : ""}\n` +
            `## ${icones.length === 1 ? "Ícone novo" : `${icones.length} ícones novos`} no PBE\n` +
            `${linhasDosIcones(icones).join("\n")}\n${rodape}`
        ),
      ])
    );
  }
  return mensagens;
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
    estado.icones = semeado ? novos : [];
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
