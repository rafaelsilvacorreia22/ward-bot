// Slash commands globais — funcionam em qualquer servidor onde o Ward
// estiver, sem precisar registrar servidor a servidor.

import { ignorar } from "./log.js";
import { WR_LIBERADO } from "./regras.js";
import { RESPOSTA, EFEMERA, editarResposta, enviarFollowup, mapaDeEmojis, emoji } from "./discord.js";
import {
  versaoAtual,
  resumoPatchEmIngles,
  LINK_NOTAS_PATCH,
  todosOsCampeoes,
  acharCampeao,
  normalizarNome,
  urlIconeCampeao,
  versaoPublica,
} from "./riot.js";
import { traduzirParaPtBr } from "./traducao.js";
import { registrarBuildPedida, pegarEstado, salvarEstado, pegarConfig } from "./db.js";
import { buscarNotas, mensagensDoPatch, opcoesDoPatch } from "./patchnotes.js";
import { MODOS, ROTAS, FRAGMENTOS, buscarBuild, buscarCounters, dadosDoJogo } from "./builds.js";

const CAMPEAO = { type: 3, name: "campeao", description: "Campeão", required: true, autocomplete: true };
const ROTA = {
  type: 3,
  name: "rota",
  description: "Rota (padrão: a mais jogada com o campeão)",
  required: false,
  choices: Object.entries(ROTAS).map(([valor, nome]) => ({ name: nome, value: valor })),
};

// Os avisos do /avisos, com o nome que aparece no Discord e o prefixo das
// colunas em guild_config.
export const TIPOS_AVISO = {
  patch: { nome: "Patch", coluna: "patch" },
  noticias: { nome: "Notícias", coluna: "news" },
  promocoes: { nome: "Promoções", coluna: "sale" },
  skins: { nome: "Skins novas", coluna: "skins" },
  videos: { nome: "Vídeos", coluna: "youtube" },
  spoilers: { nome: "Spoilers", coluna: "pbe" },
  wildrift: { nome: "Wild Rift · Notícias", coluna: "wildrift" },
  wrpatch: { nome: "Wild Rift · Notas de atualização", coluna: "wrpatch" },
  ...(WR_LIBERADO && {
  wrvideos: { nome: "Wild Rift · Vídeos", coluna: "wrvideos" },
  wrskins: { nome: "Wild Rift · Skins novas", coluna: "wrskins" },
  wrsocial: { nome: "Wild Rift · Novidades", coluna: "wrsocial" },
  }),
};
const TIPO_AVISO = {
  type: 3,
  name: "aviso",
  description: "Qual aviso",
  required: true,
  choices: Object.entries(TIPOS_AVISO).map(([valor, t]) => ({ name: t.nome, value: valor })),
};

export const DEFINICOES = [
  { name: "patch", description: "Mostra a versão mais recente do League of Legends" },
  // Dois comandos, e não um com subcomandos: o Discord não deixa o mesmo
  // comando ter campos diretos (/build Fizz) e subcomandos (/build aram). O
  // ARAM não tem rota, então fica num comando só seu, sem esse campo.
  {
    name: "build",
    description: "A build que mais ganha no meta atual (partida normal)",
    options: [CAMPEAO, ROTA],
  },
  {
    name: "build-aram",
    description: "A build que mais ganha no meta atual do ARAM",
    options: [CAMPEAO],
  },
  {
    name: "counter",
    description: "Contra quem o campeão vai bem e mal (partida normal)",
    options: [CAMPEAO, ROTA],
  },
  // Configuração é só para quem pode "Gerenciar servidor" (como o /avisos);
  // os comandos de consulta acima (/patch, /build, /build-aram, /counter)
  // são para todo mundo.
  {
    name: "dashboard",
    description: "Link pra configurar o Ward neste servidor",
    default_member_permissions: "32",
    dm_permission: false,
  },
  // Tudo do painel do site, direto no Discord. Só aparece para quem tem
  // "Gerenciar servidor" (o dono do servidor pode mudar isso nas
  // integrações), e o Ward confere a permissão de novo ao receber.
  {
    name: "avisos",
    description: "Liga, desliga e posta os avisos do Ward neste servidor",
    default_member_permissions: "32",
    dm_permission: false,
    options: [
      {
        type: 1,
        name: "ligar",
        description: "Liga um aviso e escolhe o canal",
        options: [
          TIPO_AVISO,
          { type: 7, name: "canal", description: "Canal do aviso (padrão: o que já está, ou este canal)", required: false, channel_types: [0, 5] },
          { type: 8, name: "cargo", description: "Cargo para marcar quando o aviso sair (opcional)", required: false },
          {
            type: 3,
            name: "formato",
            description: "Só para o patch: completo, resumido ou compacto",
            required: false,
            choices: [
              { name: "Completo (tudo, 2 ou 3 mensagens)", value: "completo" },
              { name: "Resumido (1 mensagem)", value: "resumido" },
              { name: "Compacto (título e link)", value: "compacto" },
            ],
          },
        ],
      },
      { type: 1, name: "desligar", description: "Desliga um aviso", options: [TIPO_AVISO] },
      {
        type: 1,
        name: "postar",
        description: "Posta agora o último aviso desse tipo",
        options: [
          TIPO_AVISO,
          { type: 7, name: "canal", description: "Onde postar (padrão: o canal configurado)", required: false, channel_types: [0, 5] },
        ],
      },
      { type: 1, name: "ver", description: "Mostra quais avisos estão ligados e em qual canal" },
    ],
  },
];

// As opções do comando. O Discord de cada pessoa pode levar até 1h para
// trocar uma definição antiga pela nova, então ainda chegam os formatos
// anteriores do /build — com subcomando (ranqueada/flex/aram) ou com o
// campo "modo" — e são lidos aqui como se fossem o atual.
const camposDe = (interacao) => {
  const opcoes = interacao.data.options ?? [];
  return opcoes[0]?.type === 1 ? opcoes[0].options ?? [] : opcoes;
};
const opcao = (interacao, nome) => camposDe(interacao).find((o) => o.name === nome)?.value;
const ehAram = (interacao) =>
  interacao.data.name === "build-aram" ||
  interacao.data.options?.[0]?.name === "aram" ||
  ["aram", "450"].includes(String(opcao(interacao, "modo")));

export const porcentagem = (taxa) => `${(taxa * 100).toFixed(1).replace(".", ",")}%`;
const milhar = (n) => n.toLocaleString("pt-BR");


// Item repetido vira "2× Poção" em vez de aparecer duas vezes.
function contarIguais(ids) {
  const contagem = new Map();
  for (const id of ids) contagem.set(id, (contagem.get(id) ?? 0) + 1);
  return [...contagem.entries()];
}

// O embed do /build. Fica separado do comando pra poder ser reaproveitado
// (e testado) sem uma interação de verdade.
export function embedDaBuild({ campeao, build, dados, emojis, versao, origin }) {
  const nomeItem = (id) => dados.itens[id]?.nome ?? `Item ${id}`;
  const item = (id) => `${emoji(emojis, `i${id}`)} ${nomeItem(id)}`.trim();
  const runa = (id) => `${emoji(emojis, `r${id}`)} ${dados.runas[id]?.nome ?? id}`.trim();
  const feitico = (key) => `${emoji(emojis, `s${key}`)} ${dados.feiticos[key]?.nome ?? key}`.trim();
  const estatistica = (op) => `-# ${porcentagem(op.taxa)} de vitória · ${milhar(op.jogos)} partidas`;

  const campos = [];
  if (build.inicio) {
    const itens = contarIguais(build.inicio.ids)
      .map(([id, n]) => `${n > 1 ? `${n}× ` : ""}${item(id)}`)
      .join("\n");
    campos.push({ name: "Itens iniciais", value: itens, inline: true });
  }
  if (build.botas) {
    campos.push({ name: "Botas", value: `${build.botas.ids.map(item).join("\n")}\n${estatistica(build.botas)}`, inline: true });
  }
  if (build.nucleo) {
    campos.push({
      name: "Build principal",
      value: `${build.nucleo.ids.map(item).join("  ➜  ")}\n${estatistica(build.nucleo)}`,
    });
  }
  const complementos = (build.complementos ?? []).slice(0, 4);
  if (complementos.length) {
    campos.push({
      name: "Para fechar a build (4º item em diante)",
      value: complementos.map((o) => `${o.ids.map(item).join(" + ")} · ${porcentagem(o.taxa)}`).join("\n"),
    });
  }
  if (build.runas) {
    const r = build.runas;
    campos.push({
      name: "Runas",
      value:
        `**${dados.runas[r.primario]?.nome ?? ""}:** ${r.runasPrimarias.map(runa).join(" · ")}\n` +
        `**${dados.runas[r.secundario]?.nome ?? ""}:** ${r.runasSecundarias.map(runa).join(" · ")}\n` +
        `**Fragmentos:** ${r.fragmentos.map((id) => FRAGMENTOS[id] ?? id).join(" · ")}\n${estatistica(r)}`,
    });
  }
  if (build.feiticos) {
    campos.push({ name: "Feitiços", value: build.feiticos.ids.map(feitico).join("\n"), inline: true });
  }
  if (build.habilidades) {
    const h = build.habilidades;
    campos.push({
      name: "Habilidades",
      value:
        `Maximizar **${h.ordem.replace(/>/g, " > ")}**` +
        (h.sequencia ? `\n\`${h.sequencia.split("").join(" ")}\`` : "") +
        `\n${estatistica(h)}`,
      inline: true,
    });
  }

  const modo = MODOS[build.modo];
  const rota = build.rota ? ` · ${ROTAS[build.rota] ?? build.rota}` : "";
  // Outras rotas só aparecem se forem jogadas de verdade (5% das partidas).
  const total = build.rotas.reduce((s, r) => s + r.jogos, 0);
  const outras = build.rotas
    .filter((r) => ROTAS[r.rota] && r.rota !== build.rota && r.jogos >= total * 0.05)
    .map((r) => ROTAS[r.rota]);
  const link = `${origin}/build/${encodeURIComponent(campeao.arquivoImagem)}?modo=${build.modo}${
    build.rota ? `&rota=${build.rota}` : ""
  }`;

  return {
    title: `${campeao.nome}${rota} · ${modo.nome}`,
    url: link,
    color: 0xc8a24a,
    thumbnail: { url: urlIconeCampeao(versao, campeao.arquivoImagem) },
    description:
      `**${porcentagem(build.taxa)}** de vitória em **${milhar(build.jogos)}** partidas` +
      (build.tier ? ` · Tier ${build.tier}` : "") +
      (outras.length ? `\nTambém jogado em: ${outras.join(", ")} — use a opção \`rota\`.` : ""),
    fields: campos,
    footer: { text: `Patch ${versaoPublica(versao)} · atualiza sozinho conforme o meta` },
  };
}



export const COMANDOS = {
  // Busca o resumo oficial do patch e traduz — duas chamadas de rede além da
  // versão, por isso adiado (não cabe no prazo de 3s do ACK).
  patch: {
    adiar: true,
    efemera: false,
    async executar(env, interacao) {
      const versao = await versaoAtual();
      // Mesmo post do aviso automático (guardado por versão — ver
      // construirEmbedPatch em index.js); se não der, o resumo simples.
      try {
        // Mesmas notas guardadas do aviso automático, no formato que o
        // servidor escolheu no painel.
        const chave = `notas_patch_${versao}`;
        let notas = JSON.parse((await pegarEstado(env, chave)) ?? "null");
        if (!notas) {
          notas = await buscarNotas(versao);
          await salvarEstado(env, chave, JSON.stringify(notas)).catch(ignorar("comandos"));
        }
        const config = interacao.guild_id ? await pegarConfig(env, interacao.guild_id).catch(() => ({})) : {};
        const mensagens = mensagensDoPatch(versao, notas, opcoesDoPatch(config));
        // A primeira vira a resposta do comando; o resto (continuação) vai
        // logo abaixo, na mesma conversa.
        await editarResposta(interacao, mensagens[0]);
        for (const continuacao of mensagens.slice(1)) await enviarFollowup(interacao, continuacao);
        return;
      } catch (err) {
        console.log("Post completo do /patch indisponível:", err.message);
      }
      try {
        const { url, resumo } = await resumoPatchEmIngles(versao);
        const resumoPt = await traduzirParaPtBr(env, resumo);
        await editarResposta(interacao, {
          embeds: [{ title: `Patch ${versaoPublica(versao)}`, url, description: resumoPt, color: 0x0ac8b9 }],
        });
      } catch (err) {
        console.log("Falha em /patch ao buscar o resumo:", err.message);
        await editarResposta(interacao, {
          embeds: [
            {
              title: `Patch ${versaoPublica(versao)}`,
              url: LINK_NOTAS_PATCH,
              description: "Não consegui buscar o resumo agora — clica no título pra ver as notas completas.",
              color: 0x0ac8b9,
            },
          ],
        });
      }
    },
  },

  // Busca no OP.GG (ou no cache de 6h — ver buscarBuild). Adiado porque a
  // API deles leva uns 4 segundos quando a build não está em cache.
  // Efêmera: a build é consulta pessoal, só quem digitou vê — não polui o
  // canal com o embed grande.
  build: {
    adiar: true,
    efemera: true,
    async executar(env, interacao, origin) {
      const texto = opcao(interacao, "campeao");
      const modo = ehAram(interacao) ? "aram" : "normal";
      const rota = modo === "aram" ? undefined : opcao(interacao, "rota");

      const campeao = await acharCampeao(env, texto);
      if (!campeao) {
        await editarResposta(interacao, { content: `Não achei nenhum campeão chamado "${texto}".` });
        return;
      }

      const versao = await versaoAtual();
      let build;
      try {
        build = await buscarBuild(env, campeao, modo, rota);
      } catch (err) {
        await editarResposta(interacao, {
          content: "Não consegui buscar a build agora (a fonte das estatísticas não respondeu). Tenta de novo em instantes.",
        });
        return;
      }
      const [dados, emojis] = await Promise.all([
        dadosDoJogo(env, versao),
        // Sem emoji a build sai só com os nomes — não vale derrubar a resposta.
        mapaDeEmojis(env).catch((err) => {
          console.log("Não carreguei os emojis:", err.message);
          return null;
        }),
      ]);

      if (!build || !build.jogos) {
        const onde = rota ? ` na rota ${ROTAS[rota]}` : "";
        await editarResposta(interacao, {
          content: `Não há partidas suficientes de **${campeao.nome}**${onde} em ${MODOS[modo].nome} neste patch.`,
        });
        return;
      }

      await editarResposta(interacao, {
        embeds: [embedDaBuild({ campeao, build, dados, emojis, versao, origin })],
      });
      // Para o painel de administração saber quais builds o pessoal pede.
      await registrarBuildPedida(env, campeao.nome, modo).catch(ignorar("comandos"));
    },

    // Sugestões enquanto a pessoa digita. Tem que responder em menos de 3s,
    // então só usa o roster já em cache (memória ou banco).
    async autocompletar(env, interacao) {
      const digitado = normalizarNome(camposDe(interacao).find((o) => o.focused)?.value);
      const campeoes = await todosOsCampeoes(env, await versaoAtual());
      const sugestoes = campeoes
        .filter((c) => !digitado || normalizarNome(c.nome).includes(digitado))
        .sort((a, b) => {
          // Quem começa com o que foi digitado vem primeiro.
          const ca = normalizarNome(a.nome).startsWith(digitado) ? 0 : 1;
          const cb = normalizarNome(b.nome).startsWith(digitado) ? 0 : 1;
          return ca - cb || a.nome.localeCompare(b.nome, "pt-BR");
        })
        .slice(0, 25)
        .map((c) => ({ name: c.nome, value: c.arquivoImagem }));
      return { type: RESPOSTA.SUGESTOES, data: { choices: sugestoes } };
    },
  },

  dashboard: {
    adiar: false,
    async executar(env, interacao, origin) {
      // O Discord já esconde o comando, mas o dono pode liberar para outros
      // cargos nas Integrações: confere aqui também.
      const p = BigInt(interacao.member?.permissions ?? "0");
      if ((p & 0x28n) === 0n) {
        return {
          type: RESPOSTA.MENSAGEM,
          data: { content: "Só quem pode **Gerenciar servidor** configura o Ward.", flags: EFEMERA },
        };
      }
      return {
        type: RESPOSTA.MENSAGEM,
        data: {
          content: `Configura o Ward neste servidor por aqui: ${origin}/dashboard/${interacao.guild_id}`,
          flags: EFEMERA,
        },
      };
    },
  },
};

// O /build-aram é o mesmo comando: quem decide o modo é o nome dele (ver
// ehAram).
COMANDOS["build-aram"] = COMANDOS.build;

// O embed do /counter: os confrontos bons e ruins do campeão, cada um com o
// ícone do adversário e a taxa de vitória do campeão pedido contra ele.
export function embedDosCounters({ campeao, counters, emojis, versao, porId, origin }) {
  const linha = (c) => {
    const adversario = porId.get(c.campeaoId);
    const icone = adversario ? emoji(emojis, adversario.arquivoImagem) : "";
    return `${icone} **${c.nome}** · ${porcentagem(c.taxa)} de vitória · ${milhar(c.jogos)} partidas`.trim();
  };
  const rota = counters.rota ? ` · ${ROTAS[counters.rota] ?? counters.rota}` : "";
  const total = counters.rotas.reduce((s, r) => s + r.jogos, 0);
  const outras = counters.rotas
    .filter((r) => ROTAS[r.rota] && r.rota !== counters.rota && r.jogos >= total * 0.05)
    .map((r) => ROTAS[r.rota]);

  return {
    title: `${campeao.nome}${rota} · counters`,
    url: `${origin}/build/${encodeURIComponent(campeao.arquivoImagem)}${counters.rota ? `?rota=${counters.rota}` : ""}`,
    color: 0xc8a24a,
    thumbnail: { url: urlIconeCampeao(versao, campeao.arquivoImagem) },
    description:
      `A porcentagem é a vitória de **${campeao.nome}** em cada confronto.` +
      (outras.length ? `\nTambém jogado em: ${outras.join(", ")} — use a opção \`rota\`.` : ""),
    fields: [
      { name: "✅ Vai bem contra", value: counters.fortes.map(linha).join("\n") || "Sem amostra suficiente." },
      { name: "⚠️ Sofre contra", value: counters.fracos.map(linha).join("\n") || "Sem amostra suficiente." },
    ],
    footer: { text: `Patch ${versaoPublica(versao)} · partida normal` },
  };
}

// Busca no OP.GG (ou no cache de 6h — ver buscarCounters). Efêmero como o
// /build: é consulta pessoal.
COMANDOS.counter = {
  adiar: true,
  efemera: true,
  async executar(env, interacao, origin) {
    const texto = opcao(interacao, "campeao");
    const rota = opcao(interacao, "rota");
    const campeao = await acharCampeao(env, texto);
    if (!campeao) {
      await editarResposta(interacao, { content: `Não achei nenhum campeão chamado "${texto}".` });
      return;
    }

    let counters;
    try {
      counters = await buscarCounters(env, campeao, rota);
    } catch {
      await editarResposta(interacao, {
        content: "Não consegui buscar os counters agora (a fonte das estatísticas não respondeu). Tenta de novo em instantes.",
      });
      return;
    }
    if (!counters.fortes.length && !counters.fracos.length) {
      const onde = rota ? ` na rota ${ROTAS[rota]}` : "";
      await editarResposta(interacao, {
        content: `Ainda não há confrontos suficientes de **${campeao.nome}**${onde} neste patch.`,
      });
      return;
    }

    const versao = await versaoAtual();
    const [todos, emojis] = await Promise.all([
      todosOsCampeoes(env, versao),
      mapaDeEmojis(env).catch(() => null),
    ]);
    await editarResposta(interacao, {
      embeds: [embedDosCounters({ campeao, counters, emojis, versao, porId: new Map(todos.map((c) => [c.id, c])), origin })],
    });
  },
  autocompletar: COMANDOS.build.autocompletar,
};
