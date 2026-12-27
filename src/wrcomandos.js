// Comandos do Wild Rift: /wr-build e /wr-build-aram.
//
// Não são globais como os do LoL: são registrados só nos servidores que
// ligaram a opção no painel. Quem não ligou nem vê os comandos, e o /build do
// PC não muda em nada.

import { RESPOSTA, editarResposta, mapaDeEmojis, emoji, api, SITE } from "./discord.js";
import { normalizarNome, versaoAtual, urlIconeCampeao } from "./riot.js";
import { ROTAS_WR, buildWR, elencoWR } from "./wrbuilds.js";
import { NOMES_WR } from "./wrnomes.js";

const CAMPEAO = { type: 3, name: "campeao", description: "Campeão do Wild Rift", required: true, autocomplete: true };

export const DEFINICOES_WR = [
  {
    name: "wr-build",
    description: "📱 Wild Rift: a build do meta para o campeão (partida normal)",
    contexts: [0],
    options: [
      CAMPEAO,
      {
        type: 3,
        name: "rota",
        description: "Rota (padrão: a mais jogada com o campeão)",
        required: false,
        choices: Object.entries(ROTAS_WR).map(([value, name]) => ({ name, value })),
      },
    ],
  },
  {
    name: "wr-build-aram",
    description: "📱 Wild Rift: a build do campeão no ARAM e no AAA ARAM",
    contexts: [0],
    options: [CAMPEAO],
  },
];

// Muda quando os comandos mudam no código: os servidores ligados são
// registrados de novo sozinhos (ver comandosWRPendentes).
export const ASSINATURA_WR = (() => {
  let h = 5381;
  for (const c of JSON.stringify(DEFINICOES_WR)) h = ((h * 33) ^ c.codePointAt(0)) >>> 0;
  return h.toString(36);
})();

// Põe (ou tira) os comandos num servidor. PUT troca a lista inteira do
// servidor de uma vez: repetir não duplica. O Ward não tem outros comandos
// por servidor, então a lista vazia só tira estes.
export async function aplicarComandosWR(env, guildId, ligado) {
  try {
    await api(env, `/applications/${env.DISCORD_CLIENT_ID}/guilds/${guildId}/commands`, {
      method: "PUT",
      body: JSON.stringify(ligado ? DEFINICOES_WR : []),
    });
  } catch (err) {
    // Recusa definitiva (sem acesso, saiu do servidor): não tenta a cada
    // rodada; ligar de novo no painel tenta outra vez.
    if (/-> 40[034]\b/.test(err.message)) {
      await env.DB.prepare("UPDATE guild_config SET wrcomandos_registrado = ? WHERE guild_id = ?")
        .bind(ligado ? `recusado:${ASSINATURA_WR}` : null, guildId)
        .run();
    }
    throw err;
  }
  await env.DB.prepare("UPDATE guild_config SET wrcomandos_registrado = ? WHERE guild_id = ?")
    .bind(ligado ? ASSINATURA_WR : null, guildId)
    .run();
}

// Servidores em que o Discord ainda não está como o painel manda (falha
// passageira ao salvar, ou comando que mudou no código).
export async function comandosWRPendentes(env, limite = 4) {
  const { results } = await env.DB.prepare(
    `SELECT guild_id, wrcomandos_enabled FROM guild_config
     WHERE (wrcomandos_enabled = 1 AND (wrcomandos_registrado IS NULL OR wrcomandos_registrado NOT IN (?, ?)))
        OR (wrcomandos_enabled = 0 AND wrcomandos_registrado IS NOT NULL)
     LIMIT ?`
  )
    .bind(ASSINATURA_WR, `recusado:${ASSINATURA_WR}`, limite)
    .all();
  let feitos = 0;
  for (const g of results ?? []) {
    await aplicarComandosWR(env, g.guild_id, Boolean(g.wrcomandos_enabled)).then(
      () => feitos++,
      (err) => console.log(`Comandos do Wild Rift em ${g.guild_id}:`, err.message)
    );
  }
  return feitos;
}

// ---------- as respostas ----------

const porcentagem = (n) => `${Number(n).toFixed(1).replace(".", ",")}%`;

function comIcone(emojis, nome) {
  const [pt, icone] = NOMES_WR[normalizarNome(nome)] ?? [nome, ""];
  return `${icone ? emoji(emojis, icone) : ""} ${pt}`.trim();
}
const lista = (emojis, nomes, separador = "\n") => nomes.map((n) => comIcone(emojis, n)).join(separador);

// No celular as habilidades são numeradas, não Q W E R.
const NUMERO = { Q: "1", W: "2", E: "3", R: "4" };

const miniatura = (versao, linha) => (linha.arquivo ? { thumbnail: { url: urlIconeCampeao(versao, linha.arquivo) } } : {});

// O título leva à mesma build no site do Ward, com os ícones grandes.
const paginaNoSite = (linha, busca) => `${SITE}/wild-rift/${encodeURIComponent(linha.campeao)}${busca}`;

export function embedBuildWR({ linha, rota, emojis, versao }) {
  const { rotas, patch } = linha.normal;
  const b = rotas.find((r) => r.rota === rota) ?? rotas[0];
  const outras = rotas.filter((r) => r !== b).map((r) => ROTAS_WR[r.rota]);
  const numeros =
    b.vitoria == null
      ? ""
      : `**${porcentagem(b.vitoria)}** de vitória` +
        (b.escolha != null ? ` · ${porcentagem(b.escolha)} de escolha` : "") +
        (b.banimento != null ? ` · ${porcentagem(b.banimento)} de banimento` : "") +
        (b.tier ? ` · Tier ${b.tier}` : "") +
        "\n-# Diamante ou acima";
  const campos = [
    { name: "Itens iniciais", value: lista(emojis, b.inicio), inline: true },
    { name: "Botas", value: lista(emojis, b.botas.slice(0, 2)), inline: true },
    { name: "Feitiços", value: lista(emojis, b.feiticos), inline: true },
    { name: "Primeiros itens", value: lista(emojis, b.nucleo, "  ➜  ") },
    { name: "Build completa", value: lista(emojis, b.final) },
    { name: "Runas", value: lista(emojis, b.runas) },
    {
      name: "Habilidades",
      value:
        `Maximizar **${b.ordem.map((h) => NUMERO[h] ?? h).join(" > ")}**` +
        (b.sequencia ? `\n\`${[...b.sequencia].map((h) => NUMERO[h] ?? h).join(" ")}\`` : ""),
    },
  ].filter((c) => c.value);
  return {
    title: `📱 ${linha.nome} · ${ROTAS_WR[b.rota]} · Wild Rift`,
    url: paginaNoSite(linha, `?rota=${b.rota}`),
    color: 0x22b8cf,
    ...miniatura(versao, linha),
    description: numeros + (outras.length ? `${numeros ? "\n" : ""}Também jogado em: ${outras.join(", ")} (use a opção \`rota\`).` : ""),
    fields: campos,
    footer: { text: `Wild Rift${patch ? ` · patch ${patch}` : ""} · dados do WR-META` },
  };
}

export function embedAramWR({ linha, emojis, versao }) {
  const { itens, runas, aaa, patch } = linha.aram;
  return {
    title: `📱 ${linha.nome} · ARAM · Wild Rift`,
    url: paginaNoSite(linha, "?modo=aram"),
    color: 0x22b8cf,
    ...miniatura(versao, linha),
    fields: [
      { name: "Build do ARAM", value: lista(emojis, itens) },
      { name: "Runas", value: lista(emojis, runas) },
      { name: "Build do AAA ARAM", value: lista(emojis, aaa ?? []) },
    ].filter((c) => c.value),
    footer: { text: `Wild Rift${patch ? ` · patch ${patch}` : ""} · dados do Wild Rift Tools` },
  };
}

const valorDe = (interacao, nome) => interacao.data.options?.find((o) => o.name === nome)?.value;

function comando(aram) {
  return {
    adiar: true,
    efemera: true,
    async executar(env, interacao) {
      const texto = valorDe(interacao, "campeao");
      const linha = await buildWR(env, texto).catch((err) => {
        console.log("Build do Wild Rift:", err.message);
        return undefined;
      });
      if (linha === undefined) {
        return editarResposta(interacao, { content: "Não consegui abrir as builds agora. Tenta de novo em instantes." });
      }
      if (!linha) {
        return editarResposta(interacao, { content: `Não achei "${String(texto).slice(0, 60)}" entre os campeões do Wild Rift. Pode ser que ainda não tenha chegado ao celular.` });
      }
      if (!(aram ? linha.aram : linha.normal)) {
        return editarResposta(interacao, { content: `Ainda não tenho a build de **${linha.nome}**${aram ? " no ARAM" : ""} do Wild Rift. Ela entra sozinha quando sair.` });
      }
      const rota = aram ? undefined : valorDe(interacao, "rota");
      if (rota && !linha.normal.rotas.some((r) => r.rota === rota)) {
        return editarResposta(interacao, {
          content: `Não há build de **${linha.nome}** na rota ${ROTAS_WR[rota] ?? rota}. No Wild Rift ele joga em: ${linha.normal.rotas.map((r) => ROTAS_WR[r.rota]).join(", ")}.`,
        });
      }
      const [emojis, versao] = await Promise.all([mapaDeEmojis(env).catch(() => null), versaoAtual().catch(() => null)]);
      const embed = (aram ? embedAramWR : embedBuildWR)({ linha, rota, emojis, versao });
      if (!versao) delete embed.thumbnail;
      return editarResposta(interacao, { embeds: [embed] });
    },
    async autocompletar(env, interacao) {
      const digitado = normalizarNome(interacao.data.options?.find((o) => o.focused)?.value);
      const comeca = (c) => (normalizarNome(c.nome).startsWith(digitado) ? 0 : 1);
      const choices = (await elencoWR(env))
        .filter((c) => !digitado || normalizarNome(c.nome).includes(digitado))
        .sort((a, b) => comeca(a) - comeca(b) || a.nome.localeCompare(b.nome, "pt-BR"))
        .slice(0, 25)
        .map((c) => ({ name: c.nome, value: c.campeao }));
      return { type: RESPOSTA.SUGESTOES, data: { choices } };
    },
  };
}

export const COMANDOS_WR = { "wr-build": comando(false), "wr-build-aram": comando(true) };
