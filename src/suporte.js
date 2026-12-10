// Monta o servidor de ajuda e sugestões do Ward (uso único, pelo dono do bot
// em /admin/montar-suporte). Pode rodar de novo sem duplicar: o que já existe
// com o mesmo nome é mantido.

import { api } from "./discord.js";
import { CORES, texto, mensagemEmBloco } from "./visual.js";

// Permissões (bits do Discord).
const P = {
  ADMINISTRADOR: 1n << 3n,
  VER_CANAL: 1n << 10n,
  USAR_COMANDOS: 1n << 31n,
  EXPULSAR: 1n << 1n,
  GERENCIAR_CANAIS: 1n << 4n,
  ENVIAR: 1n << 11n,
  GERENCIAR_MENSAGENS: 1n << 13n,
  CRIAR_TOPICO: 1n << 35n,
  ENVIAR_EM_TOPICO: 1n << 38n,
  CASTIGAR: 1n << 40n,
  GERENCIAR_TOPICOS: 1n << 34n,
};
const bits = (...lista) => lista.reduce((a, b) => a | b, 0n).toString();

const TEXTO = 0;
const VOZ = 2;
const CATEGORIA = 4;
const FORUM = 15;

const etiquetas = (...nomes) => nomes.map(([name, emoji_name]) => ({ name, emoji_name, moderated: false }));

export function estruturaDoSuporte() {
  return [
    {
      categoria: "📌 Informações",
      somenteLeitura: true,
      canais: [
        { nome: "boas-vindas", tipo: TEXTO, topico: "O que é o Ward e onde achar cada coisa." },
        { nome: "regras", tipo: TEXTO, topico: "As regras do servidor." },
        { nome: "novidades", tipo: TEXTO, topico: "O que mudou no Ward." },
        { nome: "conquistas", tipo: TEXTO, topico: "Os marcos do Ward conforme a comunidade cresce." },
      ],
    },
    {
      categoria: "💬 Ajuda",
      canais: [
        {
          nome: "dúvidas",
          tipo: FORUM,
          topico: "Um post por dúvida. Diga o nome do seu servidor e o que você tentou fazer.",
          tags: etiquetas(["Configuração", "⚙️"], ["Comandos", "⌨️"], ["Avisos", "🔔"], ["Resolvida", "✅"]),
        },
        {
          nome: "bugs",
          tipo: FORUM,
          topico:
            "Conte o que aconteceu, o que você esperava que acontecesse, em qual servidor e, se puder, mande um print.",
          tags: etiquetas(["Aberto", "🔴"], ["Investigando", "🔎"], ["Corrigido", "✅"], ["Não é bug", "➖"]),
        },
      ],
    },
    {
      categoria: "💡 Sugestões",
      canais: [
        {
          nome: "sugestões",
          tipo: FORUM,
          topico: "Uma ideia por post. Explique o que você quer e por que ajudaria a sua comunidade.",
          tags: etiquetas(["Em análise", "🕓"], ["Aceita", "👍"], ["Feita", "✅"], ["Recusada", "❌"]),
        },
      ],
    },
    {
      categoria: "🔊 Geral",
      canais: [
        { nome: "geral", tipo: TEXTO, topico: "Papo livre sobre LoL e o Ward." },
        { nome: "Bate-papo", tipo: VOZ },
      ],
    },
    {
      // Só a equipe (Dono e Moderador) e o Ward veem: lugar para testar
      // comandos e avisos sem aparecer para a comunidade.
      categoria: "🔒 Equipe",
      somenteEquipe: true,
      canais: [{ nome: "testes", tipo: TEXTO, topico: "Testes do Ward. Só a equipe vê este canal." }],
    },
  ];
}

export function mensagemBoasVindas(ids) {
  return mensagemEmBloco(CORES.patch ?? 0x0ac8b9, [
    texto(
      [
        "## Bem-vindo ao suporte do Ward",
        "O Ward é um bot de Discord que leva patch, notícias, skins e builds do League of Legends direto para o seu servidor.",
        "",
        `**Precisa de ajuda?** Abra um post em <#${ids["dúvidas"]}>.`,
        `**Achou um erro?** Conte em <#${ids.bugs}>.`,
        `**Tem uma ideia?** Mande em <#${ids["sugestões"]}>.`,
        "",
        "🔗 Site: https://wardbot.com.br",
        "➕ Adicionar o Ward: https://wardbot.com.br/convidar?ref=suporte",
        "⚙️ Configurar: use `/avisos` ou `/dashboard` no seu servidor.",
      ].join("\n")
    ),
  ]);
}

export function mensagemRegras(ids) {
  return mensagemEmBloco(CORES.patch ?? 0x0ac8b9, [
    texto(
      [
        "## Regras",
        "**1.** Respeito com todo mundo. Sem ofensa, preconceito ou provocação.",
        "**2.** Sem spam, flood ou divulgação de outros servidores e bots.",
        `**3.** Use o canal certo: dúvida em <#${ids["dúvidas"]}>, erro em <#${ids.bugs}>, ideia em <#${ids["sugestões"]}>.`,
        "**4.** Nada de conteúdo +18, golpe ou link suspeito.",
        "**5.** Não compartilhe dados pessoais, seus ou de outras pessoas.",
        "",
        "-# Quem quebrar as regras pode ser silenciado ou removido. O Ward não é ligado à Riot Games.",
      ].join("\n")
    ),
  ]);
}

export async function montarServidorDeSuporte(env, guildId, donoId) {
  const feito = [];
  const [cargos, canais] = await Promise.all([api(env, `/guilds/${guildId}/roles`), api(env, `/guilds/${guildId}/channels`)]);

  // Cargos.
  const cargo = async (nome, corpo) => {
    const existe = cargos.find((c) => c.name === nome);
    if (existe) return existe;
    feito.push(`cargo ${nome}`);
    return api(env, `/guilds/${guildId}/roles`, { method: "POST", body: JSON.stringify({ name: nome, ...corpo }) });
  };
  const dono = await cargo("Dono", { color: 0xc8a24a, hoist: true, permissions: bits(P.ADMINISTRADOR) });
  const moderador = await cargo("Moderador", {
    color: 0x2fbba0,
    hoist: true,
    permissions: bits(P.EXPULSAR, P.GERENCIAR_MENSAGENS, P.CASTIGAR, P.GERENCIAR_TOPICOS),
  });
  await cargo("Membro", { color: 0x948b7d, permissions: "0" });
  if (donoId) {
    await api(env, `/guilds/${guildId}/members/${donoId}/roles/${dono.id}`, { method: "PUT" }).catch(() => null);
  }

  // Os canais que o Discord cria no servidor novo ("Canais de texto/geral",
  // "Canais de voz/Geral") saem para dar lugar à estrutura.
  const padrao = canais.filter((c) =>
    c.type === CATEGORIA ? /^canais de (texto|voz)$/i.test(c.name) : canais.some((k) => k.id === c.parent_id && /^canais de (texto|voz)$/i.test(k.name))
  );
  for (const c of padrao) {
    await api(env, `/channels/${c.id}`, { method: "DELETE" }).catch(() => null);
    feito.push(`apagado ${c.name}`);
  }

  const ward = await api(env, "/users/@me");
  const ids = {};
  for (const [posicao, grupo] of estruturaDoSuporte().entries()) {
    const fechado = grupo.somenteEquipe
      ? [
          { id: guildId, type: 0, deny: bits(P.VER_CANAL), allow: "0" },
          { id: moderador.id, type: 0, allow: bits(P.VER_CANAL, P.ENVIAR, P.USAR_COMANDOS), deny: "0" },
          { id: ward.id, type: 1, allow: bits(P.VER_CANAL, P.ENVIAR), deny: "0" },
        ]
      : grupo.somenteLeitura
        ? [{ id: guildId, type: 0, deny: bits(P.ENVIAR, P.CRIAR_TOPICO, P.ENVIAR_EM_TOPICO), allow: "0" }]
        : [];
    let categoria = canais.find((c) => c.type === CATEGORIA && c.name === grupo.categoria);
    if (!categoria) {
      categoria = await api(env, `/guilds/${guildId}/channels`, {
        method: "POST",
        body: JSON.stringify({ name: grupo.categoria, type: CATEGORIA, position: posicao, permission_overwrites: fechado }),
      });
      feito.push(`categoria ${grupo.categoria}`);
    }
    for (const c of grupo.canais) {
      let canal = canais.find((k) => k.name === c.nome && k.parent_id === categoria.id);
      if (!canal) {
        canal = await api(env, `/guilds/${guildId}/channels`, {
          method: "POST",
          body: JSON.stringify({
            name: c.nome,
            type: c.tipo,
            parent_id: categoria.id,
            ...(c.topico ? { topic: c.topico } : {}),
            ...(c.tags ? { available_tags: c.tags } : {}),
            ...(fechado.length ? { permission_overwrites: fechado } : {}),
          }),
        });
        feito.push(`canal ${c.nome}`);
      }
      ids[c.nome] = canal.id;
    }
  }

  // Textos fixos, só na primeira vez (canal vazio).
  for (const [nome, montar] of [["boas-vindas", mensagemBoasVindas], ["regras", mensagemRegras]]) {
    const ultimas = await api(env, `/channels/${ids[nome]}/messages?limit=1`).catch(() => []);
    if (!ultimas.length) {
      await api(env, `/channels/${ids[nome]}/messages`, { method: "POST", body: JSON.stringify(montar(ids)) });
      feito.push(`mensagem em #${nome}`);
    }
  }
  return { feito, ids };
}
