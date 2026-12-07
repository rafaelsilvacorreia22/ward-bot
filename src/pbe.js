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

import { CORES, texto, galeria, divisoria, mensagemEmBloco } from "./visual.js";

const CDRAGON = "https://raw.communitydragon.org";

// "/lol-game-data/assets/ASSETS/Characters/Nami/..." -> URL do arquivo no PBE.
// O CommunityDragon guarda tudo em minúsculas.
export function arquivoDoPbe(caminho) {
  if (!caminho) return null;
  const resto = String(caminho).replace(/^\/lol-game-data\/assets\//i, "").toLowerCase();
  return `${CDRAGON}/pbe/plugins/rcp-be-lol-game-data/global/default/${resto}`;
}

// Arte do topo: a splash em destaque com a camada "PBE" do Ward por cima
// (ver a rota /arte/pbe.jpg em index.js). Só aceita fundo do PBE.
export const FUNDO_PBE_PERMITIDO = /^https:\/\/raw\.communitydragon\.org\/pbe\/[a-z0-9_./-]+\.(jpg|png)$/;
export const urlArteDoPbe = (site, fundo) => `${site}/arte/pbe.jpg?fundo=${encodeURIComponent(fundo)}`;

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

// Monta o post. skins: [{ id, name, rarity, uncenteredSplashPath, splashPath }]
// do skins.json; icones: [{ id, title, imagePath }] do summoner-icons.json.
export function mensagemDoPbe({ site, versao, skins = [], icones = [] }) {
  const ordenadas = skins.slice().sort((a, b) => peso(a) - peso(b) || a.id - b.id);
  const splash = (s) => arquivoDoPbe(s.uncenteredSplashPath || s.splashPath);
  const destaque = ordenadas.map(splash).find((u) => u && FUNDO_PBE_PERMITIDO.test(u));

  const resumo = [
    skins.length ? `${skins.length} ${skins.length === 1 ? "skin nova" : "skins novas"}` : null,
    icones.length ? `${icones.length} ${icones.length === 1 ? "ícone novo" : "ícones novos"}` : null,
  ].filter(Boolean);

  const pecas = [
    destaque && galeria([{ url: urlArteDoPbe(site, destaque) }]),
    texto(
      `# Novidades no PBE\n` +
        `> Chegou conteúdo novo no servidor de testes: ${resumo.join(" e ")}. ` +
        `O que aparece no PBE costuma chegar ao LoL em uma ou duas atualizações.` +
        (versao ? `\n-# PBE versão ${versao}` : "")
    ),
  ];

  if (ordenadas.length) {
    pecas.push(divisoria());
    pecas.push(
      texto(
        `## Skins novas\n${ordenadas
          .map((s) => `• **${s.name}**${RARIDADE[s.rarity] ? ` · ${RARIDADE[s.rarity]}` : ""}`)
          .join("\n")}`
      )
    );
    // A primeira já está grande no topo; as outras aparecem aqui.
    pecas.push(galeria(ordenadas.slice(1, 5).map((s) => ({ url: splash(s) }))));
  }

  if (icones.length) {
    pecas.push(divisoria());
    pecas.push(texto(`## Ícones novos\n${linhasDosIcones(icones).join("\n")}`));
    // Os avulsos primeiro (costumam ser os das skins), até 10 imagens.
    const avulsosPrimeiro = icones
      .slice()
      .sort((a, b) => Number(/\s[–-]\s/.test(a.title)) - Number(/\s[–-]\s/.test(b.title)) || a.id - b.id);
    pecas.push(galeria(avulsosPrimeiro.slice(0, 10).map((i) => ({ url: arquivoDoPbe(i.imagePath) }))));
  }

  pecas.push(divisoria());
  pecas.push(texto("-# Fonte: arquivos oficiais do PBE (Riot Games). Pode mudar até chegar ao jogo."));
  return mensagemEmBloco(CORES.pbe, pecas);
}
