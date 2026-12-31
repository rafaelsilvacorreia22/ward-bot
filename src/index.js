// Entrada do Worker: rotas HTTP (landing, dashboard, OAuth, interações do
// Discord, páginas de build) e os crons — o de 15 minutos confere patch novo
// e notícias; o de 2 minutos sobe os ícones do /build como emojis.

import { ignorar } from "./log.js";
import {
  TIPO_INTERACAO,
  RESPOSTA,
  EFEMERA,
  assinaturaValida,
  json,
  listarServidoresDoBot,
  listarCanaisTexto,
  listarCargos,
  pegarUsuario,
  enviarMensagem,
  apagarMensagem,
  registrarComandosGlobais,
  pegarServidor,
  enviarDM,
  aindaGerencia,
  SITE,
  sairDoServidor,
  listarEmojisDoApp,
  criarEmojiDoApp,
  api,
  editarResposta,
} from "./discord.js";
import { COMANDOS, DEFINICOES, TIPOS_AVISO } from "./comandos.js";
import { iniciarLogin, tratarCallback, pegarSessao, sairResposta } from "./oauth.js";
import {
  landing,
  precisaLogar,
  listaServidores,
  formularioConfig,
  paginaHtml,
  paginaErro,
  paginaNaoEncontrada,
  paginaCounter,
  paginaComandos,
  paginaPrivacidade,
  paginaTermos,
  paginaUso,
  paginaListaBuilds,
  paginaPromocoes,
  paginaQuemSomos,
  paginaConviteObrigado,
  paginaConviteCancelado,
  paginaBuild,
  SUPORTE,
} from "./paginas.js";
import {
  pegarConfig,
  salvarConfig,
  listarPatchAtivo,
  listarNoticiasAtiva,
  urlsDeNoticiasPostadas,
  marcarNoticiaPostada,
  marcarNoticiasSemeadas,
  marcarWildRiftSemeado,
  marcarWrPatchSemeado,
  pegarLinksPublicos,
  salvarLinkPublico,
  registrarErroEnvio,
  limparErroEnvio,
  COLUNAS_ERRO,
  listarTodasConfigs,
  registrarUsoComando,
  listarUsoComandos,
  pegarEstado,
  salvarEstado,
  contarCacheBuild,
  listarComAvisoLigado,
  AVISOS_DO_PAINEL,
  faltaConfigurar,
  listarAvisosAoDono,
  registrarVista,
  marcarPessoa,
  registrarEvento,
  registrarLimiteAtingido,
  usoRecentePorServidor,
  comandosPorDia,
  comandosNoPeriodo,
  periodoDoPainel,
  diaBrasil,
  nomesDosServidoresVistos,
  contagensDoPeriodo,
  registrarMudancasAvisos,
  mudancasAvisosNoPeriodo,
  pegarInfoServidores,
  limparComandosPorDia,
  salvarMetricaDiaria,
  ultimaMetrica,
  totalDeComandos,
  criarConvite,
  origemDoConvite,
  origemDaPessoa,
  registrarInstalacao,
  sincronizarServidoresVistos,
  instalacoesRecentes,
  limparVisitantesAntigos,
  estatisticasDoSite,
} from "./db.js";
import {
  versaoAtual,
  resumoPatchEmIngles,
  LINK_NOTAS_PATCH,
  todosOsCampeoes,
  acharCampeao,
  urlIconeCampeao,
  versaoPublica,
} from "./riot.js";
import {
  MODOS,
  ROTAS,
  buscarBuild, buscarCounters,
  dadosDoJogo,
  urlIconeItem,
  urlIconeRuna,
  urlIconeFeitico,
  melhoresDeCadaRota,
} from "./builds.js";
import {
  buscarPromocoes,
  assinaturaPromocoes,
  promocaoNova,
  juntarAssinaturas,
  semanaDaPromocao,
  mensagemPromocoes,
  varrerSkinsNovas,
  mensagensSkinsNovas,
  buscarVideos,
  mensagemVideo,
  mensagemDoVideo,
  comCapa,
  CANAL_SPOTLIGHT,
  ehVideoDeSkin,
} from "./avisos.js";
import { traduzirParaPtBr } from "./traducao.js";
import { buscarNoticiasWildRift, mensagensWildRift, buscarNotasWildRift, ehTorneioDaComunidade, ehNotaDeAtualizacao } from "./noticias.js";
import { buscarNoticias, mensagemDaNoticia, buscarLojaEA, lojaEAAberta, noticiaDaLojaEA, urlArteDaLoja } from "./noticias.js";
import { buscarNotas, mensagensDoPatch, camadasDaArte, FUNDO_PERMITIDO, opcoesDoPatch, chaveDasOpcoes } from "./patchnotes.js";
import { varrerPbe, mensagensDoPbe, novidadesAgora, corrigirPostsSemNome, traducoesQueChegaram, mensagemTraduzida } from "./pbe.js";
import { COMANDOS_WR, ASSINATURA_WR, aplicarComandosWR, comandosWRPendentes } from "./wrcomandos.js";
import { ICONES_WR } from "./wrnomes.js";
import { atualizarElenco, atualizarProximaBuild, buildWR, chaveDoCampeao, elencoWR, melhoresWR, patchWR, resumoWR } from "./wrbuilds.js";
import { CANAL_WR, videosWR, spotlightsWR, novidadesWR, ehRecente, mensagemVideoWR, mensagemNovidadeWR, mensagemSkinWR, skinEmPortugues } from "./wrredes.js";
import { montarServidorDeSuporte } from "./suporte.js";

// Texto do perfil do Ward no Discord (até 400 caracteres). O painel vem logo
// no começo para aparecer antes do "ver mais"; o suporte fica no fim.
const DESCRICAO_DO_APP = [
  "Ward: tudo do League of Legends direto no seu Discord.",
  "⚙️ Configure grátis: https://wardbot.com.br/dashboard",
  "",
  "- Patch novo e notícias oficiais",
  "- Skins novas e em promoção",
  "- Spoilers do PBE",
  "- Vídeos do canal oficial do LoL",
  "- /build e /counter de cada campeão",
  "- /avisos para ligar tudo pelo Discord",
  "",
  "💬 Dúvidas ou sugestões: https://discord.gg/RcTKhsbpRC",
].join("\n");
import { ANUNCIOS } from "./anuncios.js";
import {
  mandarNaConversa, buscarConversa, buscarRespostas, limparConversasAntigas, listarConversas,
  contarNaoLidas, pegarConversa, abrirConversa, enviarParaDonos,
} from "./conversas.js";
import { paginaBuildWR, paginaMensagens } from "./paginas.js";
import { temWildRiftCompleto, comCargo, ehRobo, caminhoParaContar, enderecoCerto, origemDaVisita } from "./regras.js";

// Os dois crons do wrangler.jsonc. O texto tem que bater exatamente com o de
// lá — é por ele que o scheduled sabe qual dos dois disparou.
const CRON_EMOJIS = "*/2 * * * *";

const SO_NO_SERVIDOR = {
  type: RESPOSTA.MENSAGEM,
  data: { content: "Esse comando só funciona dentro do servidor.", flags: EFEMERA },
};

const COMANDOS_LIMITADOS = new Set(["build", "build-aram", "counter", "wr-build", "wr-build-aram"]);
Object.assign(COMANDOS, COMANDOS_WR);

function ackAdiado(efemera) {
  return { type: RESPOSTA.ADIAR_MENSAGEM, data: efemera ? { flags: EFEMERA } : {} };
}

async function executarComSeguranca(handler, rotulo) {
  try {
    await handler();
  } catch (err) {
    console.log(`Erro em ${rotulo}:`, err.stack ?? err.message);
  }
}

async function tratarInteracao(interacao, env, ctx, origin) {
  if (interacao.type === TIPO_INTERACAO.PING) {
    return json({ type: RESPOSTA.PONG });
  }

  // Sugestões do autocomplete: não contam como uso (disparam a cada tecla).
  if (interacao.type === TIPO_INTERACAO.AUTOCOMPLETE) {
    const comando = COMANDOS[interacao.data.name];
    if (!comando?.autocompletar) return json({ type: RESPOSTA.SUGESTOES, data: { choices: [] } });
    try {
      return json(await comando.autocompletar(env, interacao));
    } catch (err) {
      console.log("Falha no autocomplete:", err.message);
      return json({ type: RESPOSTA.SUGESTOES, data: { choices: [] } });
    }
  }

  if (interacao.type === TIPO_INTERACAO.COMANDO) {
    if (!interacao.guild_id) return json(SO_NO_SERVIDOR);

    const comando = COMANDOS[interacao.data.name];
    if (!comando) return json(SO_NO_SERVIDOR);

    // Comandos que chamam o OP.GG têm limite por servidor (ver wrangler.jsonc).
    // Sem o binding (rodando local), não limita.
    if (COMANDOS_LIMITADOS.has(interacao.data.name) && env.LIMITE_COMANDOS) {
      const { success } = await env.LIMITE_COMANDOS.limit({ key: interacao.guild_id });
      if (!success) {
        ctx.waitUntil(registrarEvento(env, "limite_atingido").catch(ignorar("index")));
        ctx.waitUntil(avisarLimiteAtingido(env, interacao.guild_id).catch((err) => console.log("Aviso de limite:", err.message)));
        return json({
          type: RESPOSTA.MENSAGEM,
          data: {
            content: "Muitos pedidos neste servidor agora. Espera um minutinho e tenta de novo.",
            flags: EFEMERA,
          },
        });
      }
    }

    // Contagem de uso (sem identificar quem), fora do caminho da resposta pra
    // não gastar nada do prazo de 3 segundos que o Discord dá.
    ctx.waitUntil(
      registrarUsoComando(env, interacao.guild_id, interacao.data.name).catch((err) =>
        console.log("Não contabilizei o uso do comando:", err.message)
      )
    );

    if (!comando.adiar) {
      return json(await comando.executar(env, interacao, origin));
    }

    ctx.waitUntil(
      executarComSeguranca(() => comando.executar(env, interacao, origin, ctx), `/${interacao.data.name}`)
    );
    return json(ackAdiado(comando.efemera));
  }

  return json({ type: RESPOSTA.PONG });
}

// Detalhes de cada servidor para o painel admin: dono (nome, @, avatar, idade
// da conta), quando o servidor foi criado, membros online, link de convite
// público (se o servidor tiver um endereço personalizado) e sinais de
// servidor suspeito. O Discord só entrega isso com 2 chamadas por servidor,
// então fica guardado por 12 horas e no máximo 8 são atualizados por
// carregamento da página (o resto vai nos próximos).
const VALIDADE_INFO_SERVIDOR_MS = 12 * 3600000;
const INFO_POR_CARREGAMENTO = 8;

// Data de criação embutida no id do Discord (snowflake).
const criadoEm = (id) => new Date(Number((BigInt(id) >> 22n) + 1420070400000n)).toISOString();

async function infoDosServidores(env, servidores) {
  const guardadas = await pegarInfoServidores(env).catch(() => new Map());
  const agora = Date.now();
  const vencidas = servidores
    .filter((g) => !guardadas.has(g.id) || agora - (guardadas.get(g.id).em ?? 0) > VALIDADE_INFO_SERVIDOR_MS)
    .slice(0, INFO_POR_CARREGAMENTO);

  await Promise.all(
    vencidas.map(async (g) => {
      try {
        const servidor = await api(env, `/guilds/${g.id}?with_counts=true`);
        const dono = await pegarUsuario(env, servidor.owner_id).catch(() => null);
        const info = {
          em: agora,
          criado: criadoEm(g.id),
          online: servidor.approximate_presence_count ?? null,
          membros: servidor.approximate_member_count ?? null,
          convite: servidor.vanity_url_code ?? null,
          icone: servidor.icon ?? null,
          descricao: servidor.description ?? null,
          dono: dono
            ? {
                id: dono.id,
                usuario: dono.username,
                nome: dono.global_name ?? dono.username,
                avatar: dono.avatar ?? null,
                bot: Boolean(dono.bot),
                criado: criadoEm(dono.id),
              }
            : { id: servidor.owner_id },
        };
        guardadas.set(g.id, info);
        await salvarEstado(env, `info_servidor_${g.id}`, JSON.stringify(info));
      } catch (err) {
        console.log(`Não peguei os detalhes do servidor ${g.id}:`, err.message);
      }
    })
  );
  return guardadas;
}

// Servidor bateu no limite de comandos por minuto: possível spam. Conta no
// painel e, na primeira vez do dia em cada servidor, manda DM para o dono do
// bot com o nome do servidor e o link do painel — nas seguintes do mesmo dia,
// só conta, para a DM não virar spam também.
async function avisarLimiteAtingido(env, guildId) {
  const vezes = await registrarLimiteAtingido(env, guildId);
  if (vezes !== 1) return;
  const dono = await idDoDono(env);
  if (!dono) return;
  const nome = await pegarServidor(env, guildId)
    .then((s) => s.name)
    .catch(() => null);
  await enviarDM(env, dono, {
    content:
      `⚠️ **${nome ? nome.replace(/[*_`~|]/g, "") : "Um servidor"}** bateu no limite de comandos agora ` +
      `(mais de 20 /build, /build-aram ou /counter em 1 minuto). Pode ser spam.\n` +
      `O Ward já está segurando os pedidos extras. Detalhes: ${SITE}/admin/uso#s${guildId}\n` +
      `-# id ${guildId} · só aviso a primeira vez de cada dia.`,
  });
}

// Quem criou a aplicação no Discord é o dono do bot. Descobre uma vez e
// guarda no banco, pra não precisar de ID fixo no código nem de consulta a
// cada carregamento de página.
async function idDoDono(env) {
  const salvo = await pegarEstado(env, "dono_id");
  if (salvo) return salvo;

  try {
    const app = await api(env, "/oauth2/applications/@me");
    // Quando a aplicação pertence a um time, "owner" é o time e não uma
    // pessoa — nesse caso quem vale é o dono do time.
    const id = app?.team?.owner_user_id ?? app?.owner?.id ?? null;
    if (id) await salvarEstado(env, "dono_id", id);
    return id;
  } catch (err) {
    console.log("Não descobri o dono da aplicação:", err.message);
    return null;
  }
}

// ---------- avisos de problema para o dono do bot ----------

// O que pode quebrar sem ser culpa de um servidor específico, com o que dizer
// ao dono quando quebrar.
const FONTES_VIGIADAS = {
  patch: "Aviso de patch — não consegui ler a versão do jogo ou as notas do patch.",
  noticias: "Notícias — o site de notícias da Riot não respondeu ou mudou o formato.",
  promocoes: "Skins em promoção — a API do OP.GG não respondeu.",
  youtube: "Vídeos do YouTube — a página do canal mudou ou o YouTube recusou (vale configurar a YOUTUBE_API_KEY).",
  opgg: "/build e /counter — o OP.GG está recusando as consultas; o bot está respondendo com a última build guardada.",
  wrbuilds: "/wr-build do Wild Rift — os sites de build não respondem ou mudaram; o bot está usando as últimas builds guardadas.",
  wrredes: "Vídeos, skins e novidades do Wild Rift — o YouTube recusou ou mudou a página.",
  discord: "Discord — o bot não conseguiu falar com a API do Discord (token inválido ou Discord fora do ar).",
};

// Recebe { fonte: mensagemDeErro | null } da rodada do cron (fonte que não
// rodou nesta rodada fica de fora). Avisa por DM quando uma fonte falha duas
// rodadas seguidas — uma falha solta costuma ser instabilidade passageira —
// e avisa de novo quando ela volta. Cada aviso sai uma vez só.
async function vigiarProblemas(env, resultados) {
  const dono = await idDoDono(env);
  if (!dono) return;
  for (const [fonte, erro] of Object.entries(resultados)) {
    if (!(fonte in FONTES_VIGIADAS) || erro === undefined) continue;
    let estado = { falhas: 0, avisado: false };
    try {
      estado = JSON.parse((await pegarEstado(env, `alerta_${fonte}`)) || "null") ?? estado;
    } catch {}

    let novo;
    if (erro) {
      novo = { falhas: estado.falhas + 1, avisado: estado.avisado };
      if (novo.falhas >= 2 && !novo.avisado) {
        await enviarDM(env, dono, {
          content:
            `⚠️ **Ward com problema:** ${FONTES_VIGIADAS[fonte]}\n` +
            "```" + String(erro).slice(0, 300) + "```" +
            `Detalhes no painel: ${SITE}/admin/uso`,
        });
        novo.avisado = true;
      }
    } else {
      if (estado.avisado) {
        await enviarDM(env, dono, { content: `✅ **Ward:** voltou a funcionar — ${FONTES_VIGIADAS[fonte].split(" — ")[0]}.` });
      }
      novo = { falhas: 0, avisado: false };
    }
    if (novo.falhas !== estado.falhas || novo.avisado !== estado.avisado) {
      await salvarEstado(env, `alerta_${fonte}`, JSON.stringify(novo));
    }
  }
}

// Servidores onde o Ward está E o usuário logado administra — cruza as duas
// listas com uma única chamada paginada (ver discord.js) em vez de checar
// servidor a servidor.
async function servidoresDoUsuario(env, sessao) {
  const doBot = await listarServidoresDoBot(env);
  return doBot.filter((g) => sessao.guilds.includes(g.id));
}

// ---------- fila de envios ----------
//
// Os avisos automáticos não são enviados na hora para todos os servidores:
// entram na fila (tabela envios_pendentes) e cada rodada do cron manda um
// lote. O plano free do Worker permite ~50 sub-requests por execução — antes,
// com 40+ servidores, os últimos ficavam sem o aviso. Com a fila, um aviso
// para 200 servidores só demora alguns minutos a mais para chegar em todos.

// `funcao` ("patch", "noticias", "promocoes", "skins", "youtube") diz em
// qual coluna gravar a falha de cada servidor (ver drenarFila).
//
// `substituir` (opcional) marca o post como atualizável: é o "assunto" dele
// (data de fim da promoção, versão do patch). Ao enviar, se o último post
// daquela função no servidor for do mesmo assunto, o anterior é apagado —
// ver migracoes/0014.
async function enfileirar(env, configs, canalDe, mensagens, funcao, { substituir = null } = {}) {
  const linhas = [];
  for (const config of configs) {
    const canal = canalDe(config);
    if (!canal) continue;
    // Cargo opcional que o servidor escolheu para este aviso: marca só na
    // primeira mensagem da leva.
    const cargo = config[COLUNA_CARGO[funcao]];
    mensagens.forEach((m, i) =>
      linhas.push([config.guild_id, canal, JSON.stringify(i === 0 ? comCargo(m, cargo) : m), funcao, substituir])
    );
  }
  // Várias linhas por INSERT: o plano free também limita consultas por
  // execução (o D1 aceita até 100 parâmetros por consulta: 5 colunas x 20).
  const consultas = [];
  for (let i = 0; i < linhas.length; i += 20) {
    const grupo = linhas.slice(i, i + 20);
    consultas.push(
      env.DB.prepare(
        `INSERT INTO envios_pendentes (guild_id, canal_id, corpo, funcao, grupo, criado)
         VALUES ${grupo.map(() => "(?, ?, ?, ?, ?, datetime('now'))").join(",")}`
      ).bind(...grupo.flat())
    );
  }
  if (consultas.length) await env.DB.batch(consultas);
  return linhas.length;
}

// Coluna do cargo a marcar de cada tipo de aviso (ver migracoes/0016).
const COLUNA_CARGO = {
  patch: "patch_role_id",
  noticias: "news_role_id",
  promocoes: "sale_role_id",
  skins: "skins_role_id",
  youtube: "youtube_role_id",
  pbe: "pbe_role_id",
  wildrift: "wildrift_role_id",
  wrpatch: "wrpatch_role_id",
  wrvideos: "wrvideos_role_id",
  wrskins: "wrskins_role_id",
  wrsocial: "wildrift_role_id",
};

// Erro que tentar de novo não resolve: o Discord recusou o conteúdo (400),
// o bot não tem permissão (403/50013/50001) ou o canal sumiu (404).
const ERRO_DEFINITIVO = /-> (400|403|404)\b|50001|50013/;

// Manda até `limite` mensagens da fila, na ordem em que entraram.
async function drenarFila(env, limite) {
  // Reserva o lote numa consulta só (atômica): se o outro cron estiver
  // esvaziando a fila no mesmo minuto, ele não pega estas linhas. A reserva
  // vence em 5 minutos, caso esta execução morra no meio.
  const { results } = await env.DB.prepare(
    `UPDATE envios_pendentes SET reservado_ate = datetime('now', '+5 minutes')
     WHERE id IN (SELECT id FROM envios_pendentes
                  WHERE reservado_ate IS NULL OR reservado_ate < datetime('now')
                  ORDER BY id LIMIT ?)
     RETURNING id, guild_id, canal_id, corpo, funcao, grupo, tentativas`
  )
    .bind(limite)
    .all();
  if (!results.length) return { enviados: 0 };
  results.sort((a, b) => a.id - b.id);
  const tentados = new Set();

  // Último post atualizável de cada servidor/função que aparece no lote —
  // uma consulta só para o lote inteiro.
  const anteriores = new Map();
  const comGrupo = results.filter((e) => e.grupo);
  if (comGrupo.length) {
    const { results: ultimas } = await env.DB.prepare(
      `SELECT guild_id, funcao, grupo, canal_id, mensagem_id FROM ultimas_mensagens
       WHERE guild_id IN (${comGrupo.map(() => "?").join(",")})`
    )
      .bind(...comGrupo.map((e) => e.guild_id))
      .all();
    for (const u of ultimas) anteriores.set(`${u.guild_id}|${u.funcao}`, u);
  }
  const novasUltimas = [];
  const pbeEnviadas = [];

  const remover = [];
  const deuCerto = new Map(); // funcao -> Set(guild)
  let enviados = 0;
  for (const envio of results) {
    tentados.add(envio.id);
    try {
      const enviada = await enviarMensagem(env, envio.canal_id, JSON.parse(envio.corpo));
      if (envio.funcao === "pbe" && enviada?.id) pbeEnviadas.push({ canal: envio.canal_id, id: enviada.id, corpo: envio.corpo });
      if (envio.grupo && enviada?.id) {
        const chave = `${envio.guild_id}|${envio.funcao}`;
        const anterior = anteriores.get(chave);
        // Mesmo assunto = atualização: some o post antigo, fica só o novo.
        if (anterior && anterior.grupo === envio.grupo && anterior.mensagem_id !== enviada.id) {
          await apagarMensagem(env, anterior.canal_id, anterior.mensagem_id).catch((err) =>
            console.log(`Não apaguei o post antigo de ${envio.funcao} em ${envio.guild_id}:`, err.message)
          );
        }
        const nova = { guild_id: envio.guild_id, funcao: envio.funcao, grupo: envio.grupo, canal_id: envio.canal_id, mensagem_id: enviada.id };
        anteriores.set(chave, nova);
        novasUltimas.push(nova);
      }
      remover.push(envio.id);
      enviados++;
      if (!deuCerto.has(envio.funcao)) deuCerto.set(envio.funcao, new Set());
      deuCerto.get(envio.funcao).add(envio.guild_id);
    } catch (err) {
      // Discord pedindo calma: para a rodada, o resto fica para a próxima.
      if (/-> 429\b/.test(err.message)) {
        tentados.delete(envio.id);
        break;
      }
      console.log(`Falha ao enviar para ${envio.guild_id}:`, err.message);
      if (ERRO_DEFINITIVO.test(err.message) || envio.tentativas >= 2) {
        remover.push(envio.id);
        await registrarErroEnvio(env, envio.guild_id, envio.funcao, err.message).catch(ignorar("index"));
      } else {
        await env.DB.prepare("UPDATE envios_pendentes SET tentativas = tentativas + 1, reservado_ate = NULL WHERE id = ?")
          .bind(envio.id)
          .run();
      }
    }
  }

  const consultas = [];
  // O que ficou sem tentar (Discord pediu calma) volta para a fila na hora.
  const naoTentados = results.filter((e) => !remover.includes(e.id) && !tentados.has(e.id)).map((e) => e.id);
  if (naoTentados.length) {
    consultas.push(
      env.DB.prepare(`UPDATE envios_pendentes SET reservado_ate = NULL WHERE id IN (${naoTentados.map(() => "?").join(",")})`).bind(...naoTentados)
    );
  }
  if (remover.length) {
    consultas.push(
      env.DB.prepare(`DELETE FROM envios_pendentes WHERE id IN (${remover.map(() => "?").join(",")})`).bind(...remover)
    );
  }
  for (const u of novasUltimas) {
    consultas.push(
      env.DB.prepare(
        `INSERT INTO ultimas_mensagens (guild_id, funcao, grupo, canal_id, mensagem_id) VALUES (?, ?, ?, ?, ?)
         ON CONFLICT(guild_id, funcao) DO UPDATE SET grupo = excluded.grupo, canal_id = excluded.canal_id, mensagem_id = excluded.mensagem_id`
      ).bind(u.guild_id, u.funcao, u.grupo, u.canal_id, u.mensagem_id)
    );
  }
  // Envio que deu certo prova que o canal voltou a funcionar: limpa o erro.
  for (const [funcao, guilds] of deuCerto) {
    // Envio sem aviso no painel (anúncio do suporte) não tem erro a limpar.
    // Antes isso derrubava a rodada depois do envio, e a mensagem ficava na
    // fila para sair de novo.
    if (!(funcao in COLUNAS_ERRO)) continue;
    consultas.push(...[...guilds].map((g) => limparErroEnvio(env, g, funcao, { soConsulta: true })));
  }
  if (consultas.length) await env.DB.batch(consultas);
  if (pbeEnviadas.length) await anotarPbeEmIngles(env, pbeEnviadas).catch(ignorar("index"));
  return { enviados, naFila: results.length - remover.length };
}

// Traz o resumo oficial da Riot (traduzido) em vez de só um link — a Riot não
// publica o texto das notas em nenhuma API, mas o <meta description> da
// própria página do patch já resume as novidades em uma frase. Usado tanto
// pelo alerta automático quanto pelo botão "postar agora".
//
// Primeiro tenta o post completo, montado das notas em português (ver
// patchnotes.js). Fica guardado por versão, para o /patch e o "postar
// agora" não baixarem a página de novo. Se a página ainda não saiu (o Data
// Dragon às vezes vira antes do artigo) ou não for reconhecida, cai no aviso
// simples de antes.
//
// Devolve uma LISTA de mensagens: o post completo pode continuar em uma
// segunda mensagem quando o texto passa do limite do Discord (ver
// mensagensDoPatch). A chave do cache tem "v2" porque antes guardava uma
// mensagem só, cortada.
// As notas lidas ficam guardadas por versão (notas_patch_*); o post é montado
// a partir delas no formato de cada servidor (patch_formato e ajustes finos).
export async function notasDoPatch(env, versao) {
  const chave = `notas_patch_${versao}`;
  const guardado = await pegarEstado(env, chave);
  if (guardado) return JSON.parse(guardado);
  const notas = await buscarNotas(versao);
  await salvarEstado(env, chave, JSON.stringify(notas)).catch(ignorar("index"));
  return notas;
}

async function construirEmbedPatch(env, opcoes = opcoesDoPatch()) {
  const versao = await versaoAtual();
  try {
    return { versao, mensagens: mensagensDoPatch(versao, await notasDoPatch(env, versao), opcoes) };
  } catch (err) {
    console.log("Post completo do patch indisponível, usando o simples:", err.message);
  }
  let url = LINK_NOTAS_PATCH;
  let descricao = "Confira todas as mudanças no link acima.";
  try {
    const resumo = await resumoPatchEmIngles(versao);
    url = resumo.url;
    descricao = await traduzirParaPtBr(env, resumo.resumo);
  } catch (err) {
    console.log("Não consegui buscar o resumo oficial do patch:", err.message);
  }
  return {
    versao,
    mensagens: [{ embeds: [{ title: `Saiu o patch ${versaoPublica(versao)}!`, url, description: descricao, color: 0x0ac8b9 }] }],
  };
}

// `apenasGuild` existe só para teste manual: limita a postagem a um servidor e
// NÃO grava o estado global. Sem essa segunda parte, um teste marcaria o patch
// como "já anunciado" e os outros servidores nunca receberiam o aviso de
// verdade.
async function checarPatch(env, apenasGuild) {
  const versaoAtualValor = await versaoAtual();
  const anterior = await pegarEstado(env, "last_patch_version");
  if (versaoAtualValor === anterior) return { mudou: false };

  const todos = await listarPatchAtivo(env);
  const alvos = apenasGuild ? todos.filter((c) => c.guild_id === apenasGuild) : todos;
  // Um post por formato escolhido; cada servidor recebe o seu.
  const grupos = new Map();
  for (const c of alvos) {
    const opcoes = opcoesDoPatch(c);
    const chave = chaveDasOpcoes(opcoes);
    if (!grupos.has(chave)) grupos.set(chave, { opcoes, configs: [] });
    grupos.get(chave).configs.push(c);
  }
  let versao = versaoAtualValor;
  for (const { opcoes, configs } of grupos.values()) {
    const montado = await construirEmbedPatch(env, opcoes);
    versao = montado.versao;
    await enfileirar(env, configs, (c) => c.patch_channel_id, montado.mensagens, "patch");
  }
  if (!apenasGuild) await salvarEstado(env, "last_patch_version", versao);
  return { mudou: true, versao, servidores: alvos.length, teste: Boolean(apenasGuild) };
}

// "Postar agora": o último aviso de cada tipo, num canal só. Usado pelos
// botões do painel e pelo /avisos postar. tipo: patch, noticias, promocoes,
// skins, youtube ou pbe. Joga erro quando não há o que postar ou o Discord
// recusa (quem chama traduz com classificarFalha).
async function postarAvisoAgora(env, ctx, { tipo, guildId, canalId, cargoId }) {
  const enviarTodas = async (mensagens) => {
    for (const [i, corpo] of mensagens.entries()) {
      await enviarMensagem(env, canalId, i === 0 ? comCargo(corpo, cargoId) : corpo);
    }
  };
  if (tipo === "patch") {
    const { mensagens } = await construirEmbedPatch(env, opcoesDoPatch(await pegarConfig(env, guildId)));
    await enviarTodas(mensagens);
  } else if (tipo === "promocoes") {
    await enviarTodas([mensagemPromocoes(await buscarPromocoes(env))]);
  } else if (tipo === "pbe") {
    // Sempre posta: o último que o Ward guardou ou, sem nenhum guardado,
    // o que o PBE tem de novo agora em relação ao jogo.
    let ultimos = JSON.parse((await pegarEstado(env, "pbe_ultimo_post")) ?? "null");
    if (!Array.isArray(ultimos) || !ultimos.length) {
      ultimos = await novidadesAgora();
      ctx.waitUntil(salvarEstado(env, "pbe_ultimo_post", JSON.stringify(ultimos)).catch(ignorar("index")));
    }
    await enviarTodas(ultimos);
  } else if (tipo === "noticias") {
    const [noticia] = await buscarNoticias(env);
    if (!noticia) throw new Error("nenhuma notícia na lista");
    await enviarTodas([mensagemDaNoticia(noticia)]);
    await marcarNoticiaPostada(env, guildId, noticia.url);
  } else if (tipo === "wildrift") {
    // A notícia mais recente do Wild Rift, respeitando o ajuste dos torneios.
    const config = await pegarConfig(env, guildId);
    const lista = (await buscarNoticiasWildRift(env)).filter(
      (n) => !ehNotaDeAtualizacao(n) && (Number(config.wildrift_torneios) || !ehTorneioDaComunidade(n))
    );
    const noticia = lista.at(-1);
    if (!noticia) throw new Error("nenhuma notícia do Wild Rift na lista");
    await enviarTodas(mensagensWildRift(noticia, await buscarNotasWildRift(env, noticia)));
    await marcarNoticiaPostada(env, guildId, noticia.url);
  } else if (tipo === "wrpatch") {
    // As notas de atualização mais recentes do Wild Rift.
    const noticia = (await buscarNoticiasWildRift(env)).filter(ehNotaDeAtualizacao).at(-1);
    if (!noticia) throw new Error("nenhuma nota de atualização do Wild Rift na lista");
    await enviarTodas(mensagensWildRift(noticia, await buscarNotasWildRift(env, noticia)));
    await marcarNoticiaPostada(env, guildId, noticia.url);
  } else if (AVISOS_REDES_WR[tipo]) {
    // O mais recente do Wild Rift desse tipo (vídeo, skin ou novidade).
    const aviso = AVISOS_REDES_WR[tipo];
    const [ultimo] = await aviso.buscar();
    if (!ultimo) throw new Error(`nada para postar em ${tipo}`);
    const formato = (await pegarConfig(env, guildId))[`${tipo}_formato`];
    await enviarTodas([await aviso.montar(env, ultimo)(formato)]);
  } else if (tipo === "skins") {
    // As últimas que chegaram ao jogo (as mesmas da vitrine do site).
    const ultimas = JSON.parse((await pegarEstado(env, "vitrine_skins")) || "[]");
    const mensagens = mensagensSkinsNovas(ultimas);
    if (!mensagens.length) throw new Error("nenhuma skin nova guardada");
    await enviarTodas(mensagens);
  } else {
    const ultimo = await comCapa((await buscarVideos(env))[0]);
    const formato = (await pegarConfig(env, guildId)).youtube_formato;
    await enviarTodas([mensagemDoVideo(ultimo, formato, "lol")]);
  }
}

async function registrarComandosSeMudou(env) {
  const atual = JSON.stringify(DEFINICOES);
  if ((await pegarEstado(env, "comandos_registrados")) === atual) return;
  await registrarComandosGlobais(env, DEFINICOES);
  await salvarEstado(env, "comandos_registrados", atual);
  console.log("Comandos registrados de novo no Discord.");
}

// /avisos: o painel do site dentro do Discord.
const TIPO_INTERNO = { patch: "patch", noticias: "noticias", promocoes: "promocoes", skins: "skins", videos: "youtube", spoilers: "pbe", wildrift: "wildrift", wrpatch: "wrpatch", wrvideos: "wrvideos", wrskins: "wrskins" };
const FALHAS_AVISOS = {
  sem_permissao: "O Ward não tem permissão para postar nesse canal. Libere **Ver canal**, **Enviar mensagens** e **Inserir links** para o Ward e tente de novo.",
  canal_sumiu: "Esse canal não existe mais. Escolha outro.",
};
const temPermissaoDeGerenciar = (interacao) => {
  const p = BigInt(interacao.member?.permissions ?? "0");
  return (p & 0x20n) === 0x20n || (p & 0x8n) === 0x8n;
};
COMANDOS.avisos = {
  adiar: true,
  efemera: true,
  async executar(env, interacao, origin, ctx) {
    const sub = interacao.data.options?.[0];
    const opcao = (nome) => sub?.options?.find((o) => o.name === nome)?.value;
    const responder = (texto) => editarResposta(interacao, { content: texto });
    if (!temPermissaoDeGerenciar(interacao)) {
      return responder("Só quem pode **Gerenciar servidor** mexe nos avisos do Ward.");
    }
    const guildId = interacao.guild_id;
    const config = await pegarConfig(env, guildId);

    if (sub?.name === "ver") {
      const linhas = Object.entries(TIPOS_AVISO).map(([, t]) => {
        const ligado = config[`${t.coluna}_enabled`];
        const canal = config[`${t.coluna}_channel_id`];
        const cargo = config[`${t.coluna}_role_id`];
        if (!ligado) return `➖ **${t.nome}**: desligado`;
        if (!canal) return `⚠️ **${t.nome}**: ligado, mas sem canal`;
        return `✅ **${t.nome}**: <#${canal}>${cargo ? ` · marca <@&${cargo}>` : ""}`;
      });
      return responder(`${linhas.join("\n")}\n\n-# Também dá para mudar pelo site: ${origin}/dashboard/${guildId}`);
    }

    const tipo = opcao("aviso");
    const t = TIPOS_AVISO[tipo];
    if (!t) return responder("Não conheço esse aviso.");

    if (sub.name === "ligar" || sub.name === "desligar") {
      const ligar = sub.name === "ligar";
      const novo = { ...config, [`${t.coluna}_enabled`]: ligar ? 1 : 0 };
      if (ligar) {
        // Aviso já ligado mantém o canal (ex.: só trocar o formato); senão, este canal.
        const jaTinha = config[`${t.coluna}_enabled`] ? config[`${t.coluna}_channel_id`] : null;
        novo[`${t.coluna}_channel_id`] = opcao("canal") ?? jaTinha ?? interacao.channel_id;
        if (opcao("cargo") !== undefined) novo[`${t.coluna}_role_id`] = opcao("cargo");
        if (t.coluna === "patch" && opcao("formato")) novo.patch_formato = opcao("formato");
      }
      await salvarConfig(env, guildId, novo);
      const quem = interacao.member?.user ?? {};
      await registrarMudancasAvisos(env, guildId, config, novo, { id: quem.id, nome: quem.global_name ?? quem.username }, "discord").catch(
        ignorar("index")
      );
      if (!ligar) return responder(`➖ **${t.nome}** desligado.`);
      const cargo = novo[`${t.coluna}_role_id`];
      const formato = t.coluna === "patch" ? `, formato **${novo.patch_formato ?? "completo"}**` : "";
      return responder(
        `✅ **${t.nome}** ligado em <#${novo[`${t.coluna}_channel_id`]}>${cargo ? `, marcando <@&${cargo}>` : ""}${formato}.\n` +
          `-# Para ver se está tudo certo, use \`/avisos postar aviso:${t.nome}\`.`
      );
    }

    // postar
    const canalId = opcao("canal") ?? config[`${t.coluna}_channel_id`] ?? interacao.channel_id;
    try {
      await postarAvisoAgora(env, ctx, { tipo: TIPO_INTERNO[tipo], guildId, canalId, cargoId: config[`${t.coluna}_role_id`] });
    } catch (err) {
      console.log(`/avisos postar ${tipo}:`, err.message);
      const falha = classificarFalha(err);
      return responder(FALHAS_AVISOS[falha] ?? "Não consegui postar agora. Tenta de novo em instantes.");
    }
    ctx.waitUntil(registrarUsoComando(env, guildId, `avisos:postar-${tipo}`).catch(ignorar("index")));
    return responder(`✅ **${t.nome}** postado em <#${canalId}>.`);
  },
};

// Traduz a falha num aviso que a pessoa entenda, em vez de "deu erro": a
// causa de longe mais comum é o bot sem permissão no canal escolhido.
function classificarFalha(err) {
  const mensagem = err.message ?? "";
  if (/50001|50013|-> 403/.test(mensagem)) return "sem_permissao";
  return "erro";
}

// Quantas notícias no máximo saem de uma vez. O site publica umas 19 por mês,
// então isto quase nunca entra em ação — serve pra, se algo der errado e o
// bot ficar dias sem rodar, ele não despejar tudo de uma vez no canal.
const MAXIMO_NOTICIAS_POR_RODADA = 3;

// O controle do que já foi anunciado é por servidor: assim postar uma notícia
// à mão num servidor não tira ela dos outros, e quem liga a função depois não
// recebe um mês de notícias atrasadas de uma vez.
// A página do lolskins é grande: busca no máximo a cada 6 horas.
// A arte da edição (public/anuncios/loja-ea-<início>.png) já está no GitHub?
async function arteDaLojaExiste(loja) {
  const res = await fetch(urlArteDaLoja(loja.inicio), { method: "HEAD" }).catch(() => null);
  return Boolean(res?.ok);
}

// "AAAA-MM-DD" + n dias.
function depoisDe(dia, n) {
  const d = new Date(dia + "T12:00:00Z");
  d.setUTCDate(d.getUTCDate() + n);
  return d.toISOString().slice(0, 10);
}

async function lojaEAComCache(env) {
  const guardada = JSON.parse((await pegarEstado(env, "loja_ea").catch(() => null)) ?? "null");
  if (guardada && Date.now() - guardada.em < 6 * 3600000) return guardada.loja;
  const loja = await buscarLojaEA();
  await salvarEstado(env, "loja_ea", JSON.stringify({ em: Date.now(), loja })).catch(ignorar("index"));
  return loja;
}

async function checarNoticias(env, apenasGuild) {
  let noticias;
  try {
    noticias = await buscarNoticias(env);
  } catch (err) {
    console.log("Não consegui buscar as notícias:", err.message);
    return { erro: err.message };
  }

  // Guarda as mais recentes para a vitrine da página inicial. Fica aqui
  // porque é o único lugar que já busca as notícias — a inicial lê do banco e
  // não dispara requisição nenhuma para o site da Riot.
  await salvarEstado(
    env,
    "vitrine_noticias",
    JSON.stringify(
      noticias
        .slice(-3)
        .reverse()
        .map((n) => ({ titulo: n.titulo, categoria: n.categoria, data: n.data, imagem: n.imagem, url: n.url }))
        // As últimas notas de atualização vão junto: a arte delas ilustra o
        // cartão "Patch novo" da inicial.
        .concat(
          noticias
            .filter((n) => /\/league-of-legends-patch-[\d-]+-notes/.test(n.url))
            .slice(-1)
            .map((n) => ({ titulo: n.titulo, url: n.url, imagem: n.imagem, patch: true }))
        )
    )
  ).catch(ignorar("index"));

  // Loja de Essências Azuis aberta vira uma "notícia" a mais (ver noticias.js).
  const loja = await lojaEAComCache(env).catch((err) => (console.log("loja EA:", err.message), null));
  // Toda edição sai sozinha. A arte com a data é feita pelo GitHub Actions
  // (.github/workflows/arte-loja-ea.yml) e fica no repositório; até um dia
  // depois da abertura o aviso espera por ela, depois sai com a arte sem data.
  if (loja && lojaEAAberta(loja, diaBrasil())) {
    const comArte = await arteDaLojaExiste(loja);
    if (comArte || apenasGuild || diaBrasil() > depoisDe(loja.inicio, 1)) {
      noticias = [...noticias, noticiaDaLojaEA(loja, comArte)];
    }
  }

  const todos = await listarNoticiasAtiva(env);
  const alvos = (apenasGuild ? todos.filter((c) => c.guild_id === apenasGuild) : todos).filter(
    (c) => c.news_channel_id
  );

  const resumo = { servidores: alvos.length, postadas: 0, estreantes: 0 };

  for (const config of alvos) {
    // Servidor estreando: marca tudo como visto sem postar nada.
    //
    // A marca é uma coluna própria, não "news_posted está vazio". Aquele
    // proxy quebrava: o botão "Postar notícia" do painel grava uma linha, e a
    // partir dali o servidor virava "veterano" e tinha que *enviar* todo o
    // atrasado item por item — foi o que deixou o "Hora do Chá" com 17 na
    // fila.
    if (!config.news_seeded_at) {
      for (const noticia of noticias) await marcarNoticiaPostada(env, config.guild_id, noticia.url);
      await marcarNoticiasSemeadas(env, config.guild_id);
      resumo.estreantes++;
      continue;
    }

    const jaPostadas = await urlsDeNoticiasPostadas(env, config.guild_id);
    const novas = noticias
      .filter((n) => !jaPostadas.has(n.url))
      .slice(0, MAXIMO_NOTICIAS_POR_RODADA);

    // Entra na fila de envios (ver drenarFila) e já fica marcada como
    // postada: quem tenta de novo, registra a falha e limpa o erro do
    // servidor quando volta a funcionar é a fila. Marcar aqui também evita
    // a notícia travada para sempre que parou o "Hora do Chá" em 04/10/2026.
    if (!novas.length) continue;
    await enfileirar(
      env,
      [config],
      (c) => c.news_channel_id,
      novas.map((n) => n.mensagem ?? mensagemDaNoticia(n)),
      "noticias"
    );
    for (const noticia of novas) await marcarNoticiaPostada(env, config.guild_id, noticia.url);
    resumo.postadas += novas.length;
  }

  return resumo;
}

// Wild Rift em dois avisos, cada um com canal próprio: as notícias (tudo menos
// as notas de atualização, com os torneios semanais só para quem ligou) e as
// notas de atualização. A lista de já postadas é a das notícias (news_posted),
// já que as URLs não se repetem.
const AVISOS_WILDRIFT = [
  {
    aviso: "wildrift",
    canal: (c) => c.wildrift_channel_id,
    semeado: "wildrift_seeded_at",
    marcarSemeado: marcarWildRiftSemeado,
    entra: (n, c) => !ehNotaDeAtualizacao(n) && (Number(c.wildrift_torneios) || !ehTorneioDaComunidade(n)),
  },
  {
    aviso: "wrpatch",
    canal: (c) => c.wrpatch_channel_id,
    semeado: "wrpatch_seeded_at",
    marcarSemeado: marcarWrPatchSemeado,
    entra: (n) => ehNotaDeAtualizacao(n),
    // Quem acabou de ligar já recebe as notas da versão atual.
    estreiaComAUltima: true,
  },
];

async function checarWildRift(env, apenasGuild) {
  const noticias = await buscarNoticiasWildRift(env);
  const resumo = { servidores: 0, postadas: 0, estreantes: 0 };
  // As notas de atualização são buscadas uma vez por rodada, não por servidor.
  const prontas = new Map();
  const mensagensDe = async (n) => {
    if (!prontas.has(n.url)) prontas.set(n.url, mensagensWildRift(n, await buscarNotasWildRift(env, n)));
    return prontas.get(n.url);
  };
  for (const tipo of AVISOS_WILDRIFT) {
    const todos = await listarComAvisoLigado(env, tipo.aviso);
    const alvos = apenasGuild ? todos.filter((c) => c.guild_id === apenasGuild) : todos;
    resumo.servidores += alvos.length;
    for (const config of alvos) {
      const doTipo = noticias.filter((n) => tipo.entra(n, config));
      if (!config[tipo.semeado]) {
        const ultima = tipo.estreiaComAUltima ? doTipo.at(-1) : null;
        if (ultima) await enfileirar(env, [config], tipo.canal, await mensagensDe(ultima), tipo.aviso);
        for (const n of noticias) if (tipo.aviso === "wildrift" ? !ehNotaDeAtualizacao(n) : ehNotaDeAtualizacao(n)) await marcarNoticiaPostada(env, config.guild_id, n.url);
        await tipo.marcarSemeado(env, config.guild_id);
        resumo.estreantes++;
        continue;
      }
      const jaPostadas = await urlsDeNoticiasPostadas(env, config.guild_id);
      const novas = doTipo.filter((n) => !jaPostadas.has(n.url)).slice(0, MAXIMO_NOTICIAS_POR_RODADA);
      // Torneio pulado também fica como visto: ligar os torneios depois não
      // despeja os antigos no canal.
      if (tipo.aviso === "wildrift") {
        for (const n of noticias) if (!jaPostadas.has(n.url) && ehTorneioDaComunidade(n) && !novas.includes(n)) await marcarNoticiaPostada(env, config.guild_id, n.url);
      }
      if (!novas.length) continue;
      const mensagens = [];
      for (const n of novas) mensagens.push(...(await mensagensDe(n)));
      await enfileirar(env, [config], tipo.canal, mensagens, tipo.aviso);
      for (const n of novas) await marcarNoticiaPostada(env, config.guild_id, n.url);
      resumo.postadas += novas.length;
    }
  }
  return resumo;
}

// Vídeos, skins e novidades do Wild Rift. montar() devolve uma função
// formato -> mensagem, para preparar capa e nome da skin uma vez só.
const AVISOS_REDES_WR = {
  wrvideos: {
    buscar: () => videosWR(CANAL_WR),
    montar: (env, v) => async (formato) => mensagemVideoWR(await comCapa(v), formato),
  },
  wrskins: {
    buscar: spotlightsWR,
    montar: (env, v) => async (formato) => mensagemSkinWR(await comCapa(v), await skinEmPortugues(env, v.titulo), formato),
  },
  wrsocial: { buscar: novidadesWR, montar: (env, n) => async () => mensagemNovidadeWR(n) },
};

// Mesma regra dos vídeos do LoL: o "já visto" é global, e na primeira vez só
// memoriza. Além disso só entra o que saiu nos últimos dias (ver ehRecente).
async function checarRedesWR(env, tipo) {
  const aviso = AVISOS_REDES_WR[tipo];
  const itens = await aviso.buscar();
  const chave = `${tipo}_vistos`;
  let vistos = null;
  try {
    vistos = JSON.parse((await pegarEstado(env, chave)) ?? "null");
  } catch {}
  if (!Array.isArray(vistos)) {
    await salvarEstado(env, chave, JSON.stringify(itens.map((i) => i.id)));
    return { primeiraVez: true };
  }
  // Do mais antigo para o mais novo; o que passar do limite fica para a próxima.
  const novos = itens.filter((i) => !vistos.includes(i.id) && ehRecente(i)).reverse().slice(0, MAXIMO_VIDEOS_POR_RODADA);
  if (!novos.length) return { novos: 0 };
  // As publicações do YouTube são um extra: só saem com as Novidades ligadas.
  const alvos = (await listarComAvisoLigado(env, tipo)).filter((c) => tipo !== "wrsocial" || Number(c.wildrift_enabled));
  for (const formato of ["cartao", "player"]) {
    const grupo = alvos.filter((c) => (c[`${tipo}_formato`] === "player" ? "player" : "cartao") === formato);
    if (!grupo.length) continue;
    const mensagens = [];
    for (const n of novos) mensagens.push(await aviso.montar(env, n)(formato));
    await enfileirar(env, grupo, (c) => c.canal_do_aviso, mensagens, tipo);
  }
  await salvarEstado(env, chave, JSON.stringify([...new Set([...novos.map((n) => n.id), ...vistos])].slice(0, 200)));
  return { novos: novos.length, servidores: alvos.length };
}

// Guarda (ou limpa) o erro de cada fonte sem apagar o das outras; vazio
// quando está tudo certo (é o que vigiarProblemas lê).
async function erroDasRedesWR(env, tarefa, mensagem) {
  const atual = (await pegarEstado(env, "wr_redes_erro")) || "";
  const outros = atual.split("\n").filter((l) => l && !l.startsWith(`${tarefa}: `));
  const novo = [...outros, ...(mensagem ? [`${tarefa}: ${mensagem.replace(/\n/g, " ").slice(0, 200)}`] : [])].join("\n");
  if (novo !== atual) await salvarEstado(env, "wr_redes_erro", novo);
}

// Tarefas do Wild Rift no cron de 2 minutos, uma por rodada, em minutos
// diferentes: cada execução tem limite de sub-requests e de processamento.
async function rodadaWildRift(env, minuto) {
  const tarefa = { 4: "wrvideos", 8: "wrskins", 12: "wrsocial" }[minuto % 30];
  if (tarefa) {
    try {
      const r = await checarRedesWR(env, tarefa);
      await erroDasRedesWR(env, tarefa, null);
      if (r.novos || r.primeiraVez) console.log(`${tarefa}:`, JSON.stringify(r));
    } catch (err) {
      console.log(`${tarefa}:`, err.message);
      await erroDasRedesWR(env, tarefa, err.message);
    }
    return;
  }
  if (minuto % 10 !== 6) return;
  // A lista de campeões uma vez por dia; nas outras vezes, um campeão. Com
  // uma leitura a cada 10 minutos, o elenco inteiro se renova em um dia.
  const hoje = diaBrasil();
  if ((await pegarEstado(env, "wr_elenco_dia")) !== hoje) {
    await salvarEstado(env, "wr_elenco_dia", hoje);
    const total = await atualizarElenco(env, await todosOsCampeoes(env, await versaoAtual()));
    console.log("wild rift, campeões:", total);
    return;
  }
  const r = await atualizarProximaBuild(env);
  if (r.vazio) return;
  // Uma falha solta não é problema; várias seguidas é site fora ou mudado.
  const seguidas = r.erros.length ? Number((await pegarEstado(env, "wr_builds_falhas")) || 0) + 1 : 0;
  await salvarEstado(env, "wr_builds_falhas", String(seguidas));
  if (r.erros.length) console.log("wild rift, build:", r.campeao, r.erros.join(" | "));
  await salvarEstado(env, "wr_builds_erro", seguidas >= 5 ? r.erros.join(" | ") : "");
}

// A mensagem do botão "Avisar o dono" do painel de uso: o que está ligado,
// o que falta, e o link direto para o painel daquele servidor.
// Erro do Discord em português, para o painel admin.
function motivoDiscord(err) {
  const m = String(err?.message ?? err);
  if (/50007/.test(m)) return "não aceita mensagem privada";
  if (/50001/.test(m)) return "Ward sem acesso ao canal";
  if (/50013/.test(m)) return "Ward sem permissão de postar";
  if (/10003/.test(m)) return "canal não existe mais";
  if (/10004/.test(m)) return "Ward não está mais no servidor";
  if (/10013/.test(m)) return "usuário não encontrado";
  if (/-> 429/.test(m)) return "limite do Discord, tente em 1 minuto";
  const codigo = /-> (\d{3})/.exec(m);
  return codigo ? `erro ${codigo[1]} do Discord` : m.slice(0, 80);
}

function mensagemFaltaConfigurar(servidor, config, origin) {
  const linhas = AVISOS_DO_PAINEL.map(([nome, ligado, canal]) => {
    if (config[ligado] && config[canal]) return `✅ **${nome}** — ligado em <#${config[canal]}>`;
    if (config[ligado]) return `⚠️ **${nome}** — ligado, mas sem canal escolhido`;
    return `❌ **${nome}** — desligado`;
  });
  const faltam = faltaConfigurar(config).length;
  return {
    content: "Oi! Aqui é o Ward 👋",
    embeds: [
      {
        title: faltam
          ? `Falta pouco para usar o Ward 100% no ${servidor.name}`
          : `O Ward está 100% configurado no ${servidor.name}`,
        url: `${origin}/dashboard/${servidor.id}`,
        color: 0xc8a24a,
        description:
          (faltam
            ? `Você (ou alguém da sua equipe) adicionou o Ward no **${servidor.name}**, mas ainda ` +
              `${faltam === 1 ? "falta configurar 1 aviso" : `faltam configurar ${faltam} avisos`}:\n\n`
            : `Tudo ligado por aí:\n\n`) +
          linhas.join("\n") +
          `\n\nCada aviso posta no canal que você escolher, só quando tem novidade. ` +
          `Leva 1 minuto: **[abrir o painel do servidor](${origin}/dashboard/${servidor.id})**.\n\n` +
          `O \`/build\`, o \`/build-aram\` e o \`/counter\` já funcionam sem configurar nada.`,
        fields: [
          {
            name: "💬 Precisa de ajuda? Entre no servidor de suporte do Ward",
            value:
              `Tire dúvidas na hora, avise de algum problema, sugira ideias e ` +
              `acompanhe as novidades do bot.\n**👉 ${SUPORTE}**`,
          },
        ],
        thumbnail: { url: `${origin}/icone-512.png` },
        footer: { text: "Você recebeu isto por ser dono do servidor onde o Ward foi adicionado." },
      },
    ],
    components: [
      {
        type: 1,
        components: [
          { type: 2, style: 5, label: "Abrir o painel do servidor", emoji: { name: "⚙️" }, url: `${origin}/dashboard/${servidor.id}` },
          { type: 2, style: 5, label: "Entrar no servidor de suporte", emoji: { name: "💬" }, url: SUPORTE },
        ],
      },
    ],
  };
}

// Marca o patch atual como "já anunciado", sem postar nada. Serve para
// depois de um teste ou de qualquer mexida manual no banco: sem isso, o
// próximo cron trataria tudo como novidade e reanunciaria em todos os
// servidores.
async function sincronizarEstado(env) {
  const versao = await versaoAtual();
  await salvarEstado(env, "last_patch_version", versao);
  return { patch: versao };
}

// ---------- promoções, skins novas e YouTube ----------
//
// Os três seguem a regra do patch: o "já anunciado" é global, e na primeira
// vez que o bot vê a fonte ele só memoriza, sem postar — senão o deploy
// anunciaria a promoção que já está no ar há dias ou os vídeos antigos do
// canal em todo servidor. `apenasGuild` (teste) posta só ali e não grava.

const dadosDaPaginaDePromocoes = (lista) => ({
  termina: lista[0]?.termina ?? null,
  lista: lista.map((s) => ({
    nome: s.nome,
    skinId: s.skinId,
    arquivoCampeao: s.arquivoCampeao,
    preco: s.preco,
    precoCheio: s.precoCheio,
    desconto: s.desconto,
  })),
});

async function checarPromocoes(env, apenasGuild) {
  const lista = await buscarPromocoes(env);
  // buscarPromocoes já descarta promoção vencida (em 22/12 o OP.GG devolveu a
  // de 29/11) e escolhe entre as duas fontes a que tem a semana atual.
  if (!lista.length) return { vazia: true };
  const assinatura = assinaturaPromocoes(lista);
  // Vitrine da inicial: as quatro com maior desconto.
  await salvarEstado(
    env,
    "vitrine_promocoes",
    JSON.stringify(lista.slice(0, 4).map((s) => ({ nome: s.nome, img: s.arquivoCampeao, skinId: s.skinId, desconto: s.desconto })))
  ).catch(ignorar("index"));

  // Lista inteira para a página /promocoes do site.
  await salvarEstado(env, "promocoes_atuais", JSON.stringify(dadosDaPaginaDePromocoes(lista))).catch(ignorar("index"));

  const anterior = await pegarEstado(env, "promocoes_assinatura");
  if (!apenasGuild && (!anterior || !promocaoNova(anterior, assinatura))) {
    if (!anterior) await salvarEstado(env, "promocoes_assinatura", assinatura);
    return { mudou: false, primeiraVez: !anterior };
  }

  const todos = await listarComAvisoLigado(env, "promocoes");
  const alvos = apenasGuild ? todos.filter((c) => c.guild_id === apenasGuild) : todos;
  const corpo = mensagemPromocoes(lista);
  // Assunto = a semana da promoção (data de fim): a lista do OP.GG cresce ao
  // longo da semana, e cada versão nova substitui a anterior no canal.
  await enfileirar(env, alvos, (c) => c.canal_do_aviso, [corpo], "promocoes", {
    substituir: `promo:${semanaDaPromocao(lista[0].termina)}`,
  });
  if (!apenasGuild) await salvarEstado(env, "promocoes_assinatura", juntarAssinaturas(anterior, assinatura));
  return { mudou: true, skins: lista.length, servidores: alvos.length };
}

// A descoberta das skins novas é feita aos poucos pelo cron de 2 minutos
// (varrerSkinsNovas); aqui só sai o que ficou na fila ao fim da varredura.
async function postarSkinsNovas(env) {
  let fila = [];
  try {
    fila = JSON.parse((await pegarEstado(env, "skins_para_postar")) || "[]");
  } catch {}
  if (!fila.length) return { nada: true };

  // Trava: patch normal traz de 5 a 20 skins. Uma leva enorme quase com
  // certeza é dado errado (Data Dragon reorganizado, banco zerado) — melhor
  // não postar do que inundar todos os servidores.
  if (fila.length > 60) {
    console.log(`Skins novas: ${fila.length} na fila, parece erro — não postei.`);
    await salvarEstado(env, "skins_para_postar", "[]");
    return { descartadas: fila.length };
  }

  const mensagens = mensagensSkinsNovas(fila);
  if (!mensagens.length) {
    await salvarEstado(env, "skins_para_postar", "[]");
    return { nada: true };
  }
  await salvarEstado(env, "vitrine_skins", JSON.stringify(fila.slice(0, 4))).catch(ignorar("index"));
  const alvos = await listarComAvisoLigado(env, "skins");
  await enfileirar(env, alvos, (c) => c.canal_do_aviso, mensagens, "skins");
  // Esvazia antes de qualquer outra coisa poder falhar: repetir o anúncio em
  // todo servidor é pior do que perder um.
  await salvarEstado(env, "skins_para_postar", "[]");
  return { skins: fila.length, servidores: alvos.length };
}

// Novidades do PBE: uma rodada da varredura por vez (ver varrerPbe). Quando
// uma volta termina com novidade, guarda o post (para o botão "postar agora"
// do painel) e manda para quem ligou o aviso.
async function checarPbe(env) {
  const r = await varrerPbe(env, { pegarEstado, salvarEstado });
  if (!r.dados) return r;
  const versao = r.versao.split(".").slice(0, 2).join(".");
  const posts = mensagensDoPbe({ versao, ...r.dados });
  await salvarEstado(env, "pbe_ultimo_post", JSON.stringify(posts));
  const emIngles = (r.dados.icones ?? []).filter((i) => i.emIngles);
  if (emIngles.length) {
    const pend = await lerTraducaoPbe(env);
    for (const i of emIngles) pend.nomes[i.id] = i.title;
    pend.desde ??= new Date().toISOString();
    await salvarEstado(env, "pbe_traducao", JSON.stringify(pend));
  }
  const alvos = await listarComAvisoLigado(env, "pbe");
  await enfileirar(env, alvos, (c) => c.canal_do_aviso, posts, "pbe");
  return { skins: r.skins, icones: r.icones, servidores: alvos.length };
}

// Ícones de Spoilers que saíram com o nome em inglês (a Riot ainda não tinha
// traduzido) e as mensagens onde eles estão. Quando o português chega, o Ward
// edita essas mensagens no lugar: sem post novo e sem marcar ninguém.
// pbe_traducao = { nomes: { idDoIcone: "nome em inglês" }, mensagens: [{ canal, id }], desde }
async function lerTraducaoPbe(env) {
  try {
    const v = JSON.parse((await pegarEstado(env, "pbe_traducao")) ?? "null");
    if (v && typeof v === "object") return { nomes: v.nomes ?? {}, mensagens: v.mensagens ?? [], desde: v.desde ?? null };
  } catch {}
  return { nomes: {}, mensagens: [], desde: null };
}

// Anota as mensagens de Spoilers recém-enviadas que têm algum nome em inglês.
async function anotarPbeEmIngles(env, enviadas) {
  const pend = await lerTraducaoPbe(env);
  const nomes = Object.values(pend.nomes);
  if (!nomes.length) return;
  const novas = enviadas.filter((e) => nomes.some((n) => e.corpo.includes(n)));
  if (!novas.length) return;
  pend.mensagens.push(...novas.map(({ canal, id }) => ({ canal, id })));
  await salvarEstado(env, "pbe_traducao", JSON.stringify(pend));
}

const DIAS_ESPERANDO_TRADUCAO = 30;

async function traduzirPbe(env) {
  const pend = await lerTraducaoPbe(env);
  if (!Object.keys(pend.nomes).length) return { pendentes: 0 };
  const velho = pend.desde && Date.now() - Date.parse(pend.desde) > DIAS_ESPERANDO_TRADUCAO * 86400000;
  if (velho) {
    await salvarEstado(env, "pbe_traducao", "null");
    return { desistiu: true };
  }
  const textoPt = await fetch("https://raw.communitydragon.org/pbe/plugins/rcp-be-lol-game-data/global/pt_br/v1/summoner-icons.json").then((r) => {
    if (!r.ok) throw new Error(`PBE pt_br: HTTP ${r.status}`);
    return r.text();
  });
  const trocas = traducoesQueChegaram(pend.nomes, textoPt);
  if (!Object.keys(trocas).length) return { pendentes: Object.keys(pend.nomes).length, traduzidos: 0 };

  let editadas = 0;
  for (const m of pend.mensagens) {
    try {
      const atual = await api(env, `/channels/${m.canal}/messages/${m.id}`);
      await api(env, `/channels/${m.canal}/messages/${m.id}`, { method: "PATCH", body: JSON.stringify(mensagemTraduzida(atual, trocas)) });
      editadas++;
    } catch (err) {
      console.log(`PBE: não traduzi a mensagem ${m.id}:`, err.message);
    }
  }
  // O "postar agora" também passa a sair em português.
  const ultimo = await pegarEstado(env, "pbe_ultimo_post");
  if (ultimo) {
    const traduzido = Object.entries(trocas).reduce((t, [de, para]) => t.split(JSON.stringify(de).slice(1, -1)).join(JSON.stringify(para).slice(1, -1)), ultimo);
    await salvarEstado(env, "pbe_ultimo_post", traduzido);
  }
  const traduzidos = new Set(Object.keys(trocas));
  for (const [id, nome] of Object.entries(pend.nomes)) if (traduzidos.has(nome)) delete pend.nomes[id];
  if (!Object.keys(pend.nomes).length) pend.mensagens = [];
  await salvarEstado(env, "pbe_traducao", Object.keys(pend.nomes).length ? JSON.stringify(pend) : "null");
  return { traduzidos: traduzidos.size, editadas };
}

const MAXIMO_VIDEOS_POR_RODADA = 3;

async function checarYoutube(env, apenasGuild) {
  const videos = await buscarVideos(env);
  await salvarEstado(env, "vitrine_youtube", JSON.stringify(videos[0])).catch(ignorar("index"));

  let vistos = null;
  try {
    vistos = JSON.parse((await pegarEstado(env, "youtube_vistos")) ?? "null");
  } catch {}
  if (!Array.isArray(vistos)) {
    await salvarEstado(env, "youtube_vistos", JSON.stringify(videos.map((v) => v.id)));
    return { primeiraVez: true };
  }

  // Do mais antigo para o mais novo, para o canal ficar cronológico.
  const novos = await Promise.all((apenasGuild
    ? videos.slice(0, 1)
    : videos.filter((v) => !vistos.includes(v.id)).slice(0, MAXIMO_VIDEOS_POR_RODADA).reverse()).map(comCapa));
  if (!novos.length) return { novos: 0 };

  const todos = await listarComAvisoLigado(env, "youtube");
  const alvos = apenasGuild ? todos.filter((c) => c.guild_id === apenasGuild) : todos;
  for (const formato of ["cartao", "player"]) {
    const grupo = alvos.filter((c) => (c.youtube_formato === "player" ? "player" : "cartao") === formato);
    if (grupo.length) await enfileirar(env, grupo, (c) => c.canal_do_aviso, novos.map((v) => mensagemDoVideo(v, formato, "lol")), "youtube");
  }
  if (!apenasGuild) {
    const atualizados = [...new Set([...videos.map((v) => v.id), ...vistos])].slice(0, 50);
    await salvarEstado(env, "youtube_vistos", JSON.stringify(atualizados));
  }
  return { novos: novos.length, servidores: alvos.length };
}

// Limpeza de posts do Ward feita pelo cron, sem precisar de login: grave em
// bot_state "apagar_post" uma lista [{"canal": "...", "contem": "..."}] pelo
// wrangler. Apaga as mensagens do bot nas últimas 50 de cada canal que
// contêm o texto, POR_RODADA canais por vez (limite de sub-requests do plano
// free). O que fez fica em "apagar_post_resultado".
// Posts repetidos do Ward: grave em bot_state "repetidos" uma lista
// [{"canal": "...", "apagar": false}]. O cron lê as últimas 30 mensagens de
// cada canal, acha as do bot com o mesmo conteúdo e, com apagar=true, deixa só
// a mais antiga. O relatório fica em "repetidos_resultado".
async function repetidosPendentes(env, POR_RODADA = 4) {
  let pedidos;
  try {
    pedidos = JSON.parse((await pegarEstado(env, "repetidos")) || "[]");
  } catch {
    pedidos = [];
  }
  if (!Array.isArray(pedidos) || !pedidos.length) return;
  const agora = pedidos.slice(0, POR_RODADA);
  await salvarEstado(env, "repetidos", JSON.stringify(pedidos.slice(POR_RODADA)));
  let feitos = [];
  try {
    feitos = JSON.parse((await pegarEstado(env, "repetidos_resultado")) || "[]");
    if (!Array.isArray(feitos)) feitos = [];
  } catch {}
  const eu = await api(env, "/users/@me");
  for (const { canal, apagar } of agora) {
    try {
      // Só os dos últimos 3 dias: o que é antigo não é o problema de agora.
      const desde = Date.now() - 3 * 86400000;
      const recentes = (await api(env, `/channels/${canal}/messages?limit=30`)).filter(
        (m) => m.author?.id === eu.id && Date.parse(m.timestamp) > desde
      );
      // Compara só os textos e os endereços das imagens: o resto (ids,
      // endereços assinados do Discord) muda de uma mensagem para outra.
      const textos = (m) => {
        const partes = [m.content ?? ""];
        const andar = (c) => {
          if (!c || typeof c !== "object") return;
          if (typeof c.content === "string") partes.push(c.content);
          if (typeof c.media?.url === "string") partes.push(c.media.url);
          for (const v of Object.values(c)) if (Array.isArray(v)) v.forEach(andar);
          if (c.component) andar(c.component);
        };
        (m.components ?? []).forEach(andar);
        return partes.join("|");
      };
      // Do mais antigo para o mais novo: o primeiro de cada conteúdo fica.
      const vistos = new Map();
      const repetidas = [];
      for (const m of [...recentes].reverse()) {
        const chave = textos(m);
        if (chave.replace(/\|/g, "").length < 20) continue;
        if (vistos.has(chave)) repetidas.push({ id: m.id, em: m.timestamp, original: vistos.get(chave), trecho: chave.slice(0, 160) });
        else vistos.set(chave, m.id);
      }
      let apagadas = 0;
      if (apagar) for (const r of repetidas) { await apagarMensagem(env, canal, r.id); apagadas++; }
      feitos.push({ canal, do_bot: recentes.length, repetidas, apagadas });
    } catch (err) {
      feitos.push({ canal, erro: motivoDiscord(err) });
    }
  }
  await salvarEstado(env, "repetidos_resultado", JSON.stringify(feitos.slice(-40)));
}

async function apagarPostPendente(env, POR_RODADA = 4) {
  let pedidos;
  try {
    pedidos = JSON.parse((await pegarEstado(env, "apagar_post")) || "[]");
  } catch {
    pedidos = [];
  }
  if (!Array.isArray(pedidos)) pedidos = [pedidos];
  if (!pedidos.length) return;
  const agora = pedidos.slice(0, POR_RODADA);
  await salvarEstado(env, "apagar_post", JSON.stringify(pedidos.slice(POR_RODADA)));
  let feitos = [];
  try {
    feitos = JSON.parse((await pegarEstado(env, "apagar_post_resultado")) || "[]");
    if (!Array.isArray(feitos)) feitos = [];
  } catch {}
  const eu = await api(env, "/users/@me");
  for (const { canal, contem } of agora) {
    try {
      const recentes = await api(env, `/channels/${canal}/messages?limit=50`);
      let apagadas = 0;
      for (const m of recentes) {
        if (m.author?.id === eu.id && JSON.stringify(m).includes(contem)) {
          await apagarMensagem(env, canal, m.id);
          apagadas++;
        }
      }
      feitos.push({ canal, apagadas });
    } catch (err) {
      feitos.push({ canal, erro: motivoDiscord(err) });
    }
  }
  await salvarEstado(env, "apagar_post_resultado", JSON.stringify(feitos.slice(-40)));
}

// Spotlight Brasil: só os vídeos de skin (ver ehVideoDeSkin). O que não é de
// skin conta como visto e não sai. Vai para o canal de Skins novas (de quem tem Skins ligado e não
// desligou a opção), no formato escolhido no cartão de Skins, com o cargo de Skins. Na
// primeira vez só guarda o que já existe.
async function checarSpotlight(env) {
  const videos = await buscarVideos(env, CANAL_SPOTLIGHT);
  let vistos = null;
  try {
    vistos = JSON.parse((await pegarEstado(env, "spotlight_vistos")) ?? "null");
  } catch {}
  if (!Array.isArray(vistos)) {
    await salvarEstado(env, "spotlight_vistos", JSON.stringify(videos.map((v) => v.id)));
    return { primeiraVez: true };
  }
  const ineditos = videos.filter((v) => !vistos.includes(v.id));
  if (!ineditos.length) return { novos: 0 };
  const novos = await Promise.all(ineditos.filter((v) => ehVideoDeSkin(v.titulo)).slice(0, MAXIMO_VIDEOS_POR_RODADA).reverse().map(comCapa));
  const alvos = !novos.length ? [] : (await listarComAvisoLigado(env, "skins")).filter((c) => Number(c.youtube_spotlight ?? 1));
  for (const formato of ["cartao", "player"]) {
    const grupo = alvos.filter((c) => (c.spotlight_formato === "player" ? "player" : "cartao") === formato);
    if (grupo.length) await enfileirar(env, grupo, (c) => c.canal_do_aviso, novos.map((v) => mensagemDoVideo(v, formato, "spotlight")), "skins");
  }
  const atualizados = [...new Set([...videos.map((v) => v.id), ...vistos])].slice(0, 50);
  await salvarEstado(env, "spotlight_vistos", JSON.stringify(atualizados));
  return { novos: novos.length, servidores: alvos.length };
}

const naoEncontrada = (texto) =>
  paginaHtml("Página não encontrada — Ward", paginaNaoEncontrada(texto), { status: 404, indexar: false });

// Pedaço de endereço digitado errado ("%E0%A4") vira null, não erro na página.
function decodificarCaminho(texto) {
  try {
    return decodeURIComponent(texto);
  } catch {
    return null;
  }
}

// Dados que a página inicial usa como vitrine (patch atual, a build do dia e
// últimas notícias). Vem tudo do que o cron já guardou no banco: a inicial
// nunca chama a Riot nem o site do LoL. É decoração — se faltar, a página sai
// sem ela, nunca quebra.
// Servidores mostrados na faixa "Comunidades que usam o Ward" da inicial:
// os 12 maiores com pelo menos 5 membros (servidor de teste vazio fica de fora).
const MINIMO_MEMBROS_VITRINE = 5;
const MAXIMO_SERVIDORES_VITRINE = 12;
// Servidores que não aparecem no site (pedido do dono do bot):
// CABARÉH, Xoxa radidi, MatheusAL ReiDoSexo e o Ward · Suporte.
const OCULTOS_NA_VITRINE = new Set(["1571215631209079005", "1527155708120793219", "1437258823202242742", "1580309293939556475"]);

function servidoresParaVitrine(servidores) {
  return servidores
    .filter((g) => (g.approximate_member_count ?? 0) >= MINIMO_MEMBROS_VITRINE && !OCULTOS_NA_VITRINE.has(g.id))
    .sort((a, b) => (b.approximate_member_count ?? 0) - (a.approximate_member_count ?? 0))
    .map((g) => ({ id: g.id, nome: g.name, icone: g.icon ?? null, membros: g.approximate_member_count ?? 0 }));
}

async function montarVitrine(env) {
  const ler = (texto, reserva) => {
    try {
      return JSON.parse(texto ?? "null") ?? reserva;
    } catch {
      return reserva;
    }
  };

  try {
    const [patch, noticias, build, promocoes, skins, video, alcance, comunidades, comandos] = await Promise.all([
      pegarEstado(env, "last_patch_version"),
      pegarEstado(env, "vitrine_noticias"),
      pegarEstado(env, "vitrine_build"),
      pegarEstado(env, "vitrine_promocoes"),
      pegarEstado(env, "vitrine_skins"),
      pegarEstado(env, "vitrine_youtube"),
      ultimaMetrica(env).catch(() => null),
      pegarEstado(env, "vitrine_servidores_v2"),
      totalDeComandos(env).catch(() => 0),
    ]);
    const comoLista = (texto) => {
      const valor = ler(texto, []);
      return Array.isArray(valor) ? valor : [];
    };
    const [linksManuais, infos] = await Promise.all([
      pegarLinksPublicos(env).catch(() => new Map()),
      pegarInfoServidores(env).catch(() => new Map()),
    ]);
    // Servidores com link de convite vêm primeiro na faixa (e entram mesmo
    // que outros sejam maiores); depois, os maiores.
    const comLink = (lista) =>
      lista
        .map((c) => ({ ...c, link: linksManuais.get(c.id) ?? infos.get(c.id)?.convite ?? null }))
        .sort((a, b) => Number(Boolean(b.link)) - Number(Boolean(a.link)) || (b.membros ?? 0) - (a.membros ?? 0))
        .slice(0, MAXIMO_SERVIDORES_VITRINE);
    return {
      patch,
      noticias: comoLista(noticias),
      build: ler(build, null),
      promocoes: comoLista(promocoes),
      skins: comoLista(skins),
      video: ler(video, null),
      alcance,
      // Sem a lista ainda (o cron de hora em hora não rodou desde o deploy),
      // busca uma vez agora e guarda — as próximas visitas leem do banco.
      comunidades: comLink(
        comoLista(comunidades).length
          ? comoLista(comunidades).filter((c) => !OCULTOS_NA_VITRINE.has(c.id))
          : await listarServidoresDoBot(env)
              .then(async (s) => {
                const lista = servidoresParaVitrine(s);
                await salvarEstado(env, "vitrine_servidores_v2", JSON.stringify(lista));
                return lista;
              })
              .catch(() => [])
      ),
      comandos,
    };
  } catch (err) {
    console.log("Não consegui montar a vitrine da inicial:", err.message);
    return null;
  }
}

// Campeões populares o bastante para quase sempre terem amostra. Um por dia
// vira a "build do dia" da página inicial.
const VITRINE_CAMPEOES = ["Ahri", "Jinx", "LeeSin", "Fizz", "Darius", "Thresh", "Yasuo", "Kaisa", "Lux", "Garen"];
const VITRINE_VALIDADE_MS = 3 * 60 * 60 * 1000;

// Guarda pronta a build que a inicial mostra, para a página não chamar o
// OP.GG a cada visita. Refeita a cada 3 horas.
async function atualizarVitrineBuild(env) {
  const em = await pegarEstado(env, "vitrine_build_em");
  if (em && Date.now() - new Date(em).getTime() < VITRINE_VALIDADE_MS) return { pulado: true };

  const dia = Math.floor(Date.now() / 86400000);
  for (let i = 0; i < VITRINE_CAMPEOES.length; i++) {
    const campeao = await acharCampeao(env, VITRINE_CAMPEOES[(dia + i) % VITRINE_CAMPEOES.length]);
    if (!campeao) continue;
    const build = await buscarBuild(env, campeao, "normal").catch(() => null);
    if (!build?.nucleo) continue;
    await salvarEstado(
      env,
      "vitrine_build",
      JSON.stringify({
        campeao: { nome: campeao.nome, img: campeao.arquivoImagem },
        rota: build.rota,
        taxa: build.taxa,
        jogos: build.jogos,
        itens: [...build.nucleo.ids, ...(build.botas?.ids ?? [])],
      })
    );
    await salvarEstado(env, "vitrine_build_em", new Date().toISOString());
    return { campeao: campeao.nome };
  }
  return { semAmostra: true };
}

// Sobe como emoji do aplicativo (não de um servidor) o ícone de cada item,
// runa, feitiço e campeão, pra poder usar em qualquer mensagem sem gastar
// slot de emoji de ninguém. Roda um lote por vez dentro do cron da coleta (o
// plano free do Worker tem limite de 50 sub-requests por execução) e pula
// quem já tem emoji, então patch novo com item novo se resolve sozinho.
async function sincronizarEmojis(env, limite = 8) {
  const versao = await versaoAtual();
  // Os ícones que só existem no Wild Rift entram na conta: ícone novo no
  // código faz a sincronização rodar de novo.
  const alvoCompleto = `${versao}+wr${ICONES_WR.length}`;
  if ((await pegarEstado(env, "emojis_completos")) === alvoCompleto) return { completo: true };

  const [dados, campeoes, { appId, emojis }] = await Promise.all([
    dadosDoJogo(env, versao),
    todosOsCampeoes(env, versao),
    listarEmojisDoApp(env),
  ]);
  const jaTem = new Set(emojis.map((e) => e.name));

  // Itens primeiro: são o coração do /build. Só os de id curto — os de seis
  // dígitos são variantes de modos temporários (Arena etc.).
  const tipoOrdem = { lendario: 0, botas: 1, componente: 2 };
  const itens = Object.entries(dados.itens)
    .filter(([id]) => Number(id) < 10000)
    .sort(([, a], [, b]) => tipoOrdem[a.tipo] - tipoOrdem[b.tipo])
    .map(([id]) => ({ nome: `i${id}`, url: urlIconeItem(versao, id) }));
  const todos = [
    ...itens,
    ...Object.entries(dados.runas).map(([id, r]) => ({ nome: `r${id}`, url: urlIconeRuna(r.icone) })),
    ...Object.entries(dados.feiticos).map(([key, f]) => ({ nome: `s${key}`, url: urlIconeFeitico(versao, f.imagem) })),
    ...campeoes.map((c) => ({ nome: c.arquivoImagem, url: urlIconeCampeao(versao, c.arquivoImagem) })),
    ...ICONES_WR.map((nome) => ({ nome, url: `https://raw.githubusercontent.com/rafaelsilvacorreia22/ward-bot/main/public/wr/${nome}.png` })),
  ];

  const faltando = todos.filter((t) => !jaTem.has(t.nome));
  const lote = faltando.slice(0, limite);
  let falhas = 0;
  for (const alvo of lote) {
    try {
      const res = await fetch(alvo.url);
      if (!res.ok) throw new Error(`download -> ${res.status}`);
      const bytes = new Uint8Array(await res.arrayBuffer());
      let binario = "";
      for (let i = 0; i < bytes.length; i += 0x8000) {
        binario += String.fromCharCode(...bytes.subarray(i, i + 0x8000));
      }
      await criarEmojiDoApp(env, appId, alvo.nome, `data:image/png;base64,${btoa(binario)}`);
    } catch (err) {
      falhas++;
      console.log(`Falha ao subir emoji ${alvo.nome}:`, err.message);
    }
  }

  // Só marca como completo quando não falta nada — um ícone que falhou
  // (imagem fora do ar) é tentado de novo na próxima rodada.
  if (faltando.length === lote.length && !falhas) await salvarEstado(env, "emojis_completos", alvoCompleto);
  return { feitos: lote.length - falhas, falhas, faltam: faltando.length - lote.length, total: todos.length };
}

// Registra os slash commands sozinho quando a lista muda (comando novo,
// opção nova). Sem isto, todo deploy que mexe em comando dependia de alguém
// lembrar de abrir /registrar-comandos com a chave.
async function registrarComandosSeMudaram(env) {
  const assinatura = JSON.stringify(DEFINICOES);
  if ((await pegarEstado(env, "comandos_registrados")) === assinatura) return { mudou: false };
  await registrarComandosGlobais(env, DEFINICOES);
  await salvarEstado(env, "comandos_registrados", assinatura);
  return { mudou: true };
}

// ---------- contador de acessos do site ----------

// Como funciona (desde 08/11/2026 — ver migracoes/0013):
//
// 1. A página, já aberta no navegador e visível na tela, manda um aviso
//    curto para /v (ver SINAL_DE_VISTA em paginas.js). Robô de busca, prévia
//    de link e programa que só baixa o HTML não rodam esse código — antes a
//    contagem era feita na entrega do HTML e um único robô passando pelo
//    mapa do site virava centenas de "visitas".
// 2. Mesmo assim, navegador de robô ou vindo de data center (Amazon, Google
//    Cloud, Azure...) é barrado: gente de verdade não navega de servidor.
// 3. A pessoa é o IP: o mesmo IP conta como uma pessoa só, e a mesma página
//    vista de novo no mesmo dia não soma.
// 4. O dono do bot não conta: abrir o /admin/uso deixa um cookie no aparelho
//    que tira aquele navegador da contagem.

const COOKIE_DONO = "ward_dono";

// Código da pessoa: hash de IP + segredo. Sem o segredo não dá para
// recalcular de fora, e o IP em si nunca é guardado.
async function codigoDaPessoa(request, env) {
  const ip = request.headers.get("CF-Connecting-IP") ?? "";
  const dados = new TextEncoder().encode(`${ip}|${env.SESSION_SECRET ?? ""}`);
  return [...new Uint8Array(await crypto.subtle.digest("SHA-256", dados))]
    .slice(0, 12)
    .map((b) => b.toString(16).padStart(2, "0"))
    .join("");
}

// Recebe o aviso "esta página foi vista" mandado pela própria página.
async function receberVista(request, texto, env) {
  // Só vale vindo do próprio site (o navegador sempre manda o Origin aqui).
  const origemPedido = request.headers.get("Origin") ?? "";
  if (origemPedido !== new URL(SITE).origin && !origemPedido.startsWith("http://localhost")) return;
  if ((request.headers.get("Cookie") ?? "").includes(`${COOKIE_DONO}=1`)) return;
  if (ehRobo(request)) {
    await registrarEvento(env, "robo_barrado");
    return;
  }
  if (texto.length > 2000) return;
  let dados;
  try {
    dados = JSON.parse(texto);
  } catch {
    return;
  }
  const caminho = caminhoParaContar(dados.c);
  if (!caminho) return;
  await registrarVista(env, {
    hash: await codigoDaPessoa(request, env),
    caminho,
    origem: origemDaVisita(dados.q, dados.r),
    humano: dados.h === 1,
    rede: String(request.cf?.asOrganization ?? "").slice(0, 80) || null,
  });
}

// Roteia as requisições HTTP. Quem chama (o fetch lá embaixo) é que trata as
// exceções — nada aqui pode escapar sem virar uma página legível.
async function rotear(request, env, ctx) {
  const url = new URL(request.url);
  const origin = url.origin;

    if (url.pathname === "/registrar-comandos") {
      const chave = (env.SETUP_KEY ?? "").trim();
      if (!chave || url.searchParams.get("chave") !== chave) {
        return new Response("Chave inválida.", { status: 401 });
      }
      try {
        const app = await registrarComandosGlobais(env, DEFINICOES);
        return json({ ok: true, aplicacao: app.name });
      } catch (err) {
        return json({ ok: false, erro: err.message }, 500);
      }
    }

    // Adianta um lote de emojis (o cron da coleta já faz isso sozinho — ver
    // sincronizarEmojis). Chame de novo até "faltam": 0.
    if (url.pathname === "/admin/emojis") {
      const chave = (env.SETUP_KEY ?? "").trim();
      if (!chave || url.searchParams.get("chave") !== chave) {
        return new Response("Chave inválida.", { status: 401 });
      }
      try {
        const resultado = await sincronizarEmojis(env, 20);
        return json({ ok: true, ...resultado });
      } catch (err) {
        return json({ ok: false, erro: err.message }, 500);
      }
    }


    // Painel de acompanhamento: onde o bot está, o que cada servidor ligou e
    // quantas vezes os comandos foram usados. Só abre logado com a conta dona
    // do bot. (Antes também abria com ?chave= na URL — tirado porque URL fica
    // em histórico do navegador e em log, e a chave vazaria junto.)
    // Monta o servidor de ajuda e sugestões do Ward (uso único; pode repetir
    // sem duplicar). Só o dono do bot, logado.
    if (url.pathname === "/admin/montar-suporte" && request.method === "GET") {
      const sessao = await pegarSessao(env, request);
      const dono = await idDoDono(env);
      if (!sessao || !dono || sessao.usuario_id !== dono) {
        return new Response("Essa página é só para quem cuida do bot.", { status: 401 });
      }
      const servidor = url.searchParams.get("servidor") ?? "";
      if (!/^\d{17,20}$/.test(servidor)) return json({ ok: false, erro: "servidor inválido" }, 400);
      try {
        return json({ ok: true, ...(await montarServidorDeSuporte(env, servidor, dono)) });
      } catch (err) {
        return json({ ok: false, erro: err.message }, 500);
      }
    }

    // Apaga um post do próprio Ward que saiu no lugar errado: as mensagens do
    // bot nas últimas 50 do canal que contêm o texto pedido. Só o dono do bot.
    if (url.pathname === "/admin/apagar-post" && request.method === "GET") {
      const sessao = await pegarSessao(env, request);
      const dono = await idDoDono(env);
      if (!sessao || !dono || sessao.usuario_id !== dono) {
        return new Response("Essa página é só para quem cuida do bot.", { status: 401 });
      }
      const canal = url.searchParams.get("canal") ?? "";
      const contem = url.searchParams.get("contem") ?? "";
      if (!/^\d{17,20}$/.test(canal) || contem.length < 8) return json({ ok: false, erro: "canal ou texto inválido" }, 400);
      try {
        const eu = await api(env, "/users/@me");
        const recentes = await api(env, `/channels/${canal}/messages?limit=50`);
        let apagadas = 0;
        for (const m of recentes) {
          if (m.author?.id === eu.id && JSON.stringify(m).includes(contem)) {
            await apagarMensagem(env, canal, m.id);
            apagadas++;
          }
        }
        return json({ ok: true, apagadas });
      } catch (err) {
        return json({ ok: false, erro: motivoDiscord(err) }, 500);
      }
    }

    // Conserto do post de Spoilers que saiu com ícones sem nome (a chave crua
    // "summoner_icon_title_…"): corrige o post guardado, apaga o post com
    // erro em cada servidor com Spoilers ligado e posta o corrigido. Sem
    // marcar o cargo de novo, para ninguém ser avisado duas vezes.
    if (url.pathname === "/admin/refazer-pbe" && request.method === "GET") {
      const sessao = await pegarSessao(env, request);
      const dono = await idDoDono(env);
      if (!sessao || !dono || sessao.usuario_id !== dono) {
        return new Response("Essa página é só para quem cuida do bot.", { status: 401 });
      }
      const guardado = JSON.parse((await pegarEstado(env, "pbe_ultimo_post")) ?? "null");
      if (!Array.isArray(guardado) || !guardado.length) return json({ ok: false, erro: "nenhum post de Spoilers guardado" }, 404);
      const ingles = await fetch("https://raw.communitydragon.org/pbe/plugins/rcp-be-lol-game-data/global/default/v1/summoner-icons.json").then((r) => r.text());
      const posts = corrigirPostsSemNome(guardado, ingles);
      if (JSON.stringify(posts).includes("summoner_icon_title_")) return json({ ok: false, erro: "ainda sobrou ícone sem nome" }, 500);
      await salvarEstado(env, "pbe_ultimo_post", JSON.stringify(posts));

      const { results: servidores } = await env.DB.prepare(
        "SELECT guild_id, pbe_channel_id FROM guild_config WHERE pbe_enabled = 1 AND pbe_channel_id IS NOT NULL"
      ).all();
      const resultado = [];
      for (const s of servidores) {
        const r = { servidor: s.guild_id, apagadas: 0, postadas: 0 };
        try {
          const recentes = await api(env, `/channels/${s.pbe_channel_id}/messages?limit=50`);
          for (const m of recentes) {
            if (m.author?.bot && JSON.stringify(m).includes("summoner_icon_title_")) {
              await apagarMensagem(env, s.pbe_channel_id, m.id);
              r.apagadas++;
            }
          }
          for (const corpo of posts) {
            await enviarMensagem(env, s.pbe_channel_id, corpo);
            r.postadas++;
          }
        } catch (err) {
          r.erro = motivoDiscord(err);
        }
        resultado.push(r);
      }
      return json({ ok: true, resultado });
    }

    // Anota os posts de Spoilers que já estão no ar com ícone em inglês, para
    // o Ward traduzir sozinho depois (os que saírem daqui em diante já são
    // anotados no envio).
    if (url.pathname === "/admin/pbe-traducao" && request.method === "GET") {
      const sessao = await pegarSessao(env, request);
      const dono = await idDoDono(env);
      if (!sessao || !dono || sessao.usuario_id !== dono) {
        return new Response("Essa página é só para quem cuida do bot.", { status: 401 });
      }
      const base = "https://raw.communitydragon.org/pbe/plugins/rcp-be-lol-game-data/global";
      const [pt, en] = await Promise.all(
        ["pt_br", "default"].map((l) => fetch(`${base}/${l}/v1/summoner-icons.json`).then((r) => r.json()))
      );
      const ingles = new Map(en.map((i) => [i.id, i.title]));
      const pend = await lerTraducaoPbe(env);
      for (const i of pt) if (/^summoner_icon_title_\d+$/i.test(i.title) && ingles.get(i.id)) pend.nomes[i.id] ??= ingles.get(i.id);
      pend.desde ??= new Date().toISOString();
      const nomes = Object.values(pend.nomes);
      const { results: servidores } = await env.DB.prepare(
        "SELECT guild_id, pbe_channel_id FROM guild_config WHERE pbe_enabled = 1 AND pbe_channel_id IS NOT NULL"
      ).all();
      const conhecidas = new Set(pend.mensagens.map((m) => m.id));
      for (const s of servidores) {
        const recentes = await api(env, `/channels/${s.pbe_channel_id}/messages?limit=50`).catch(() => []);
        for (const m of recentes) {
          const texto = JSON.stringify(m.components ?? []);
          if (m.author?.bot && !conhecidas.has(m.id) && nomes.some((n) => texto.includes(n))) {
            pend.mensagens.push({ canal: s.pbe_channel_id, id: m.id });
            conhecidas.add(m.id);
          }
        }
      }
      await salvarEstado(env, "pbe_traducao", JSON.stringify(pend));
      // ?testar=<canal>: edita sem mudar nada uma mensagem anotada daquele
      // canal, só para provar que o Discord aceita a edição.
      const testar = url.searchParams.get("testar");
      if (testar) {
        const m = pend.mensagens.find((x) => x.canal === testar);
        if (!m) return json({ ok: false, erro: "nenhuma mensagem anotada nesse canal" }, 404);
        try {
          const atual = await api(env, `/channels/${m.canal}/messages/${m.id}`);
          await api(env, `/channels/${m.canal}/messages/${m.id}`, { method: "PATCH", body: JSON.stringify(mensagemTraduzida(atual, {})) });
          return json({ ok: true, editou: m.id });
        } catch (err) {
          return json({ ok: false, erro: err.message }, 500);
        }
      }
      const agora = await traduzirPbe(env).catch((err) => ({ erro: err.message }));
      return json({ ok: true, iconesEsperando: nomes.length, mensagens: pend.mensagens.length, agora });
    }

    // Troca a descrição do perfil do Ward no Discord (o texto do "Sobre mim"
    // do app). O painel fica logo no começo, para aparecer sem "ver mais".
    // Loja de Essências Azuis: sem parâmetros mostra a edição atual;
    // ?servidor=<id> posta agora num servidor só (teste).
    if (url.pathname === "/admin/loja-ea" && request.method === "GET") {
      const sessao = await pegarSessao(env, request);
      const dono = await idDoDono(env);
      if (!sessao || !dono || sessao.usuario_id !== dono) {
        return new Response("Essa página é só para quem cuida do bot.", { status: 401 });
      }
      const loja = await lojaEAComCache(env).catch((err) => ({ erro: err.message }));
      const servidor = url.searchParams.get("servidor");
      if (!servidor) return json({ ok: true, loja, aberta: lojaEAAberta(loja, diaBrasil()) });
      const noticias = await checarNoticias(env, servidor);
      const fila = await drenarFila(env, 5).catch((err) => ({ erro: err.message }));
      return json({ ok: true, loja, noticias, fila });
    }

    if (url.pathname === "/admin/descricao" && request.method === "GET") {
      const sessao = await pegarSessao(env, request);
      const dono = await idDoDono(env);
      if (!sessao || !dono || sessao.usuario_id !== dono) {
        return new Response("Essa página é só para quem cuida do bot.", { status: 401 });
      }
      try {
        const app = await api(env, "/applications/@me", { method: "PATCH", body: JSON.stringify({ description: DESCRICAO_DO_APP }) });
        return json({ ok: true, descricao: app.description });
      } catch (err) {
        return json({ ok: false, erro: err.message }, 500);
      }
    }

    // Posta um anúncio pronto (src/anuncios.js) num canal. Só o dono do bot;
    // cada anúncio sai uma vez por canal.
    if (url.pathname === "/admin/anunciar" && request.method === "GET") {
      const sessao = await pegarSessao(env, request);
      const dono = await idDoDono(env);
      if (!sessao || !dono || sessao.usuario_id !== dono) {
        return new Response("Essa página é só para quem cuida do bot.", { status: 401 });
      }
      const id = url.searchParams.get("id") ?? "";
      const canal = url.searchParams.get("canal") ?? "";
      if (!ANUNCIOS[id] || !/^\d{17,20}$/.test(canal)) return json({ ok: false, erro: "anúncio ou canal inválido" }, 400);
      const chave = `anuncio_${id}_${canal}`;
      const postado = await pegarEstado(env, chave);
      // &editar=1 corrige o texto (a primeira mensagem) de um anúncio que já
      // saiu, sem postar de novo.
      const editar = url.searchParams.get("editar") === "1";
      if (editar && !/^\d{17,20}$/.test(postado ?? "")) return json({ ok: false, erro: "esse anúncio ainda não foi postado nesse canal" }, 404);
      if (postado && !editar) return json({ ok: false, erro: "esse anúncio já foi postado nesse canal" }, 409);
      try {
        const ajuda = { env, patch: async () => { const versao = await versaoAtual(); return { versao, notas: await notasDoPatch(env, versao) }; } };
        const montado = await ANUNCIOS[id](ajuda);
        if (editar) {
          await api(env, `/channels/${canal}/messages/${postado}`, { method: "PATCH", body: JSON.stringify([montado].flat()[0]) });
          return json({ ok: true, editada: postado });
        }
        const ids = [];
        for (const corpo of Array.isArray(montado) ? montado : [montado]) ids.push((await enviarMensagem(env, canal, corpo))?.id);
        await salvarEstado(env, chave, ids[0] ?? "1");
        return json({ ok: true, mensagens: ids });
      } catch (err) {
        return json({ ok: false, erro: err.message }, 500);
      }
    }

    // Conversas privadas do Ward: histórico e resposta. Só a conta dona do
    // bot; mandar é sempre POST.
    const conversaMatch = url.pathname.match(/^\/admin\/mensagens(?:\/(\d{17,20}))?$/);
    if (conversaMatch) {
      const sessao = await pegarSessao(env, request);
      const dono = await idDoDono(env);
      if (!sessao || !dono || sessao.usuario_id !== dono) {
        return new Response("Essa página é só para quem cuida do bot.", { status: 401 });
      }
      const usuarioId = conversaMatch[1];
      const novoNonce = () => crypto.randomUUID().replace(/-/g, "").slice(0, 25);
      const conversa = usuarioId ? await pegarConversa(env, usuarioId) : null;
      if (usuarioId && !conversa) return new Response(null, { status: 302, headers: { Location: "/admin/mensagens" } });

      if (request.method === "POST") {
        const form = conversa ? await request.formData() : null;
        const mensagem = String(form?.get("texto") ?? "").replace(/\r\n/g, "\n").trim().slice(0, 2000);
        const busca = new URLSearchParams();
        if (mensagem) {
          try {
            // O mesmo código não sai duas vezes: segura clique repetido.
            const nonce = String(form.get("nonce") ?? "").replace(/\W/g, "").slice(0, 25);
            await mandarNaConversa(env, usuarioId, { content: mensagem, ...(nonce ? { nonce, enforce_nonce: true } : {}) });
          } catch (err) {
            console.log(`Resposta para ${usuarioId}: ${err.message}`);
            busca.set("erro", motivoDiscord(err));
          }
        }
        // A página manda por fetch e fica onde está; sem JavaScript, volta para ela.
        if (url.searchParams.has("parte")) {
          const erro = busca.get("erro") ?? (mensagem ? null : "a mensagem chegou vazia");
          return json({ ok: !erro, erro, nonce: novoNonce() });
        }
        return new Response(null, { status: 303, headers: { Location: `/admin/mensagens${conversa ? `/${usuarioId}` : ""}${busca.size ? `?${busca}` : ""}#fim` } });
      }

      // Abrir a conversa já busca o que chegou agora, sem esperar o cron.
      // Com a página aberta, ela mesma pede o miolo (?parte=1) a cada 10 s; aí
      // confere também as outras conversas, duas por vez, para a lista andar.
      const soMiolo = url.searchParams.has("parte");
      await Promise.all([conversa ? buscarConversa(env, conversa) : null, soMiolo ? buscarRespostas(env, 2) : null]);
      const mensagens = conversa ? await abrirConversa(env, usuarioId, !url.searchParams.has("oculta")) : [];
      const conversas = await listarConversas(env);
      const miolo = paginaMensagens(conversas, usuarioId, mensagens, {
        erro: url.searchParams.get("erro"),
        nonce: novoNonce(),
      });
      if (soMiolo) {
        return new Response(miolo, { headers: { "Content-Type": "text/html; charset=utf-8", "Cache-Control": "no-store" } });
      }
      const pagina = paginaHtml("Mensagens do Ward", miolo, { indexar: false, largo: true });
      pagina.headers.set("Cache-Control", "no-store");
      return pagina;
    }

    if (url.pathname === "/admin/uso") {
      const temChave = false;
      const sessao = await pegarSessao(env, request);
      const dono = await idDoDono(env);
      if (!sessao || !dono || sessao.usuario_id !== dono) {
        return new Response("Essa página é só para quem cuida do bot.", { status: 401 });
      }
      const periodo = periodoDoPainel(url.searchParams.get("periodo"));
      // Série de comandos: o período, e pelo menos 28 dias para trás, para
      // dar para comparar com o período anterior do mesmo tamanho.
      const inicioSerie = new Date(Date.parse(`${periodo.hoje}T12:00:00Z`) - 27 * 86400000).toISOString().slice(0, 10);
      const mesPassado = new Date(Date.parse(`${periodo.de}T12:00:00Z`) - 31 * 86400000).toISOString().slice(0, 10);
      const desdeSerie = [inicioSerie, periodo.de, mesPassado].sort()[0];
      const [servidores, configs, uso, opggErro, opggErroEm, buildsEmCache, emojisCompletos, avisosAoDono, estatisticas, usoRecente, serieComandos, instalacoes, comandosPeriodo, nomesVistos, contagens, mudancas] =
        await Promise.all([
          listarServidoresDoBot(env),
          listarTodasConfigs(env),
          listarUsoComandos(env),
          pegarEstado(env, "opgg_erro"),
          pegarEstado(env, "opgg_erro_em"),
          contarCacheBuild(env).catch(() => 0),
          pegarEstado(env, "emojis_completos"),
          listarAvisosAoDono(env).catch(() => new Map()),
          estatisticasDoSite(env, periodo).catch((err) => {
            console.log("Não carreguei as estatísticas:", err.message);
            return null;
          }),
          usoRecentePorServidor(env).catch(() => new Map()),
          comandosPorDia(env, desdeSerie).catch(() => []),
          instalacoesRecentes(env, periodo).catch(() => ({ lista: [], saidas: [] })),
          comandosNoPeriodo(env, periodo).catch(() => ({ porServidor: new Map(), porComando: [] })),
          nomesDosServidoresVistos(env).catch(() => new Map()),
          contagensDoPeriodo(env, periodo).catch(() => ({ cliques: 0, inicios: {} })),
          mudancasAvisosNoPeriodo(env, periodo).catch(() => []),
        ]);
      const infoServidores = await infoDosServidores(env, servidores);
      // Aproveita a lista que acabou de chegar para atualizar o retrato de
      // hoje do gráfico de crescimento.
      ctx.waitUntil(
        salvarMetricaDiaria(
          env,
          servidores.length,
          servidores.reduce((t, g) => t + (g.approximate_member_count ?? 0), 0)
        ).catch(ignorar("index"))
      );
      // A saúde da fonte das builds não é de nenhum servidor em particular,
      // então entra aqui como estado global do bot. O "Avisar o dono" só
      // aparece para quem entrou logado (não pela chave na URL).
      const pagina = paginaHtml(
        "Uso do Ward",
        paginaUso(servidores, configs, uso, {
          donoId: dono,
          opggErro,
          opggErroEm,
          buildsEmCache,
          emojisCompletos,
          avisosAoDono,
          estatisticas,
          usoRecente,
          serieComandos,
          infoServidores,
          instalacoes,
          periodo,
          comandosPeriodo,
          nomesVistos,
          contagens,
          mudancas,
          mensagensNovas: await contarNaoLidas(env).catch(() => 0),
          podeAvisarDono: !temChave,
          linksPublicos: await pegarLinksPublicos(env).catch(() => new Map()),
          resultadoAviso: {
            tipo: url.searchParams.get("aviso"),
            servidor: url.searchParams.get("servidor"),
            nome: url.searchParams.get("nome"),
            erro: url.searchParams.get("erro"),
          },
        }),
        { indexar: false, largo: true }
      );
      // Tira este aparelho da contagem de acessos: o dono testando o site não
      // é visitante. Vale por um ano, em cada navegador onde ele abrir aqui.
      pagina.headers.append(
        "Set-Cookie",
        `${COOKIE_DONO}=1; Path=/; Max-Age=31536000; Secure; SameSite=Lax`
      );
      return pagina;
    }

    // "Tirar o Ward deste servidor" do painel de uso, para servidor suspeito
    // ou abandonado. Mesmas travas do "Avisar o dono": só a conta dona do
    // bot, só POST.
    const sairMatch = url.pathname.match(/^\/admin\/sair\/(\d+)$/);
    if (sairMatch && request.method === "POST") {
      const sessao = await pegarSessao(env, request);
      const dono = await idDoDono(env);
      if (!sessao || !dono || sessao.usuario_id !== dono) {
        return new Response("Só quem cuida do bot pode fazer isso.", { status: 401 });
      }
      const guildId = sairMatch[1];
      // O nome vem do próprio formulário, só para a mensagem de resultado
      // (o servidor some da lista depois da saída).
      const nome = String((await request.formData().catch(() => null))?.get("nome") ?? "").slice(0, 100);
      let resultado = "saiu";
      let erro = "";
      try {
        await sairDoServidor(env, guildId);
        // Sem o bot lá, não há para onde postar: tira a configuração e o que
        // estava na fila para aquele servidor.
        await env.DB.batch([
          env.DB.prepare("DELETE FROM guild_config WHERE guild_id = ?").bind(guildId),
          env.DB.prepare("DELETE FROM envios_pendentes WHERE guild_id = ?").bind(guildId),
        ]).catch((err) => console.log(`Saí de ${guildId}, mas não limpei os dados:`, err.message));
        ctx.waitUntil(registrarEvento(env, "saida_pelo_painel").catch(ignorar("index")));
      } catch (err) {
        console.log(`Falha ao sair de ${guildId}:`, err.message);
        resultado = "erro_saida";
        erro = (err.message.split("->")[1] ?? err.message).trim().slice(0, 140);
      }
      const busca = new URLSearchParams({ aviso: resultado, servidor: guildId, nome, ...(erro ? { erro } : {}) });
      return new Response(null, { status: 302, headers: { Location: `/admin/uso?${busca}` } });
    }

    // "Avisar o dono" do painel de uso: manda para o dono do servidor uma
    // mensagem com o que está ligado e o que falta configurar, com o link
    // do painel daquele servidor. Só com a conta dona do bot logada — a
    // chave de URL não vale aqui, porque isto fala com gente de fora. POST,
    // e não GET, para nenhum pré-carregamento de link mandar mensagem sozinho.
    const avisoMatch = url.pathname.match(/^\/admin\/avisar-dono\/(\d+)$/);
    if (avisoMatch && request.method === "POST") {
      const guildId = avisoMatch[1];
      const sessao = await pegarSessao(env, request);
      const dono = await idDoDono(env);
      if (!sessao || !dono || sessao.usuario_id !== dono) {
        return new Response("Só quem cuida do bot pode fazer isso.", { status: 401 });
      }

      // Tenta, nesta ordem: DM do dono → canal de boas-vindas → algum canal
      // de texto onde o Ward consiga postar (preferindo os de conversa
      // geral). Cada tentativa que falha fica anotada, para o painel dizer o
      // motivo em vez de só "deu erro".
      let resultado = "erro";
      const falhas = [];
      try {
        const [servidor, config] = await Promise.all([pegarServidor(env, guildId), pegarConfig(env, guildId)]);
        const corpo = mensagemFaltaConfigurar(servidor, config, origin);
        const noCanal = {
          ...corpo,
          content: `<@${servidor.owner_id}> ${corpo.content}`,
          allowed_mentions: { users: [servidor.owner_id] },
        };
        try {
          await mandarNaConversa(env, servidor.owner_id, corpo);
          resultado = "dm";
        } catch (err) {
          falhas.push(`DM: ${motivoDiscord(err)}`);
        }
        if (resultado !== "dm") {
          const canais = [];
          if (servidor.system_channel_id) canais.push(servidor.system_channel_id);
          try {
            const texto = await listarCanaisTexto(env, guildId);
            const prioridade = (c) => (/geral|general|chat|bate.?papo|conversa|lobby|principal/i.test(c.name) ? 0 : 1);
            texto
              .sort((a, b) => prioridade(a) - prioridade(b) || (a.position ?? 0) - (b.position ?? 0))
              .forEach((c) => canais.includes(c.id) || canais.push(c.id));
          } catch (err) {
            falhas.push(`lista de canais: ${motivoDiscord(err)}`);
          }
          // No máximo 5 tentativas, para não gastar o limite de chamadas.
          for (const canal of canais.slice(0, 5)) {
            try {
              await enviarMensagem(env, canal, noCanal);
              resultado = canal === servidor.system_channel_id ? "canal" : "outro_canal";
              break;
            } catch (err) {
              falhas.push(`canal ${canal}: ${motivoDiscord(err)}`);
            }
          }
          if (resultado === "erro") resultado = "sem_onde";
        }
        if (resultado !== "sem_onde") {
          await salvarEstado(env, `aviso_dono_${guildId}`, new Date().toISOString()).catch(ignorar("index"));
          ctx.waitUntil(registrarUsoComando(env, guildId, "painel:aviso-ao-dono").catch(ignorar("index")));
        }
      } catch (err) {
        falhas.push(motivoDiscord(err));
        resultado = "erro";
      }
      if (falhas.length) console.log(`Avisar o dono de ${guildId}: ${falhas.join(" | ")}`);
      const busca = new URLSearchParams({ aviso: resultado, servidor: guildId });
      if (["sem_onde", "erro"].includes(resultado)) busca.set("erro", falhas.join(" · ").slice(0, 300));
      return new Response(null, {
        status: 302,
        headers: { Location: `/admin/uso?${busca}#s${guildId}` },
      });
    }

    // Link do servidor no site, posto à mão no painel de uso (quando o dono
    // de um servidor manda o convite para o dono do bot). Confere no Discord
    // se o convite é mesmo daquele servidor e se não expira. Vazio = tira.
    const linkMatch = url.pathname.match(/^\/admin\/link-servidor\/(\d+)$/);
    if (linkMatch && request.method === "POST") {
      const guildId = linkMatch[1];
      const sessao = await pegarSessao(env, request);
      const dono = await idDoDono(env);
      if (!sessao || !dono || sessao.usuario_id !== dono) {
        return new Response("Só quem cuida do bot pode fazer isso.", { status: 401 });
      }
      const texto = String((await request.formData()).get("link") ?? "").trim();
      const codigo = texto
        .replace(/^https?:\/\//i, "")
        .replace(/^(www\.)?(discord\.gg|discord(app)?\.com\/invite)\//i, "")
        .split(/[/?#\s]/)[0];
      let resultado = "link_ok";
      if (!texto) {
        await salvarLinkPublico(env, guildId, null);
        resultado = "link_tirado";
      } else if (!/^[\w-]{2,64}$/.test(codigo)) {
        resultado = "link_invalido";
      } else {
        try {
          const convite = await api(env, `/invites/${encodeURIComponent(codigo)}?with_expiration=true`);
          if (convite.guild?.id !== guildId) resultado = "link_outro";
          else if (convite.expires_at) resultado = "link_expira";
          else await salvarLinkPublico(env, guildId, convite.code ?? codigo);
        } catch {
          resultado = "link_invalido";
        }
      }
      return new Response(null, {
        status: 302,
        headers: { Location: `/admin/uso?${new URLSearchParams({ aviso: resultado, servidor: guildId })}#s${guildId}` },
      });
    }

    // Alinha o estado com a realidade sem postar nada (ver sincronizarEstado).
    if (url.pathname === "/admin/sincronizar") {
      const chave = (env.SETUP_KEY ?? "").trim();
      if (!chave || url.searchParams.get("chave") !== chave) {
        return new Response("Chave inválida.", { status: 401 });
      }
      try {
        return json({ ok: true, ...(await sincronizarEstado(env)) });
      } catch (err) {
        return json({ ok: false, erro: err.message }, 500);
      }
    }

    // Roda a mesma checagem do cron na hora, sem esperar os 15 minutos.
    // O parâmetro `servidor` é OBRIGATÓRIO de propósito: esta rota é para
    // teste, e sem ele um teste postaria no canal de todos os servidores que
    // usam o bot. O cron de verdade roda sem filtro (ver scheduled).
    if (url.pathname === "/admin/checar") {
      const chave = (env.SETUP_KEY ?? "").trim();
      if (!chave || url.searchParams.get("chave") !== chave) {
        return new Response("Chave inválida.", { status: 401 });
      }
      const apenasGuild = url.searchParams.get("servidor");
      if (!apenasGuild) {
        return json(
          {
            ok: false,
            erro: "Informe ?servidor=<id do servidor> para testar. Sem isso a postagem iria para todos os servidores.",
          },
          400
        );
      }
      const patch = await checarPatch(env, apenasGuild).catch((err) => ({ erro: err.message }));
      const noticias = await checarNoticias(env, apenasGuild).catch((err) => ({ erro: err.message }));
      const promocoes = await checarPromocoes(env, apenasGuild).catch((err) => ({ erro: err.message }));
      const youtube = await checarYoutube(env, apenasGuild).catch((err) => ({ erro: err.message }));
      const fila = await drenarFila(env, 20).catch((err) => ({ erro: err.message }));
      return json({ servidor: apenasGuild, patch, noticias, promocoes, youtube, fila });
    }

    // Para o Google: o que pode visitar e onde está a lista de páginas.
    if (url.pathname === "/robots.txt") {
      return new Response(
        `User-agent: *\nAllow: /\nDisallow: /dashboard\nDisallow: /admin\nDisallow: /login\nDisallow: /auth\nDisallow: /sair\n\nSitemap: ${origin}/sitemap.xml\n`,
        { headers: { "Content-Type": "text/plain; charset=utf-8" } }
      );
    }

    // Todas as páginas públicas, incluindo a build de cada campeão nos dois
    // modos — é o que deixa "build fizz" e "build jinx aram" aparecerem no
    // Google apontando para cá.
    if (url.pathname === "/sitemap.xml") {
      const campeoes = await todosOsCampeoes(env, await versaoAtual());
      // Sem lastmod: dizer que tudo mudou hoje, todo dia, faz o Google ignorar.
      const entrada = (caminho, prioridade) =>
        `<url><loc>${origin}${caminho}</loc><priority>${prioridade}</priority></url>`;
      const urls = [
        entrada("/", "1.0"),
        entrada("/build", "0.9"),
        entrada("/wild-rift", "0.9"),
        entrada("/counter", "0.9"),
        entrada("/comandos", "0.7"),
        entrada("/promocoes", "0.8"),
        entrada("/quem-somos", "0.6"),
        ...campeoes.flatMap((c) => {
          const base = `/build/${encodeURIComponent(c.arquivoImagem)}`;
          return [entrada(base, "0.8"), entrada(`${base}?modo=aram`, "0.6"), entrada(`/counter/${encodeURIComponent(c.arquivoImagem)}`, "0.7")];
        }),
        ...(await elencoWR(env).catch(() => [])).flatMap((c) => {
          const base = `/wild-rift/${encodeURIComponent(c.campeao)}`;
          return [entrada(base, "0.7"), entrada(`${base}?modo=aram`, "0.5")];
        }),
        entrada("/privacidade", "0.2"),
        entrada("/termos", "0.2"),
      ];
      return new Response(
        `<?xml version="1.0" encoding="UTF-8"?>\n<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">${urls
          .join("")
          .replace(/&/g, "&amp;")}</urlset>`,
        { headers: { "Content-Type": "application/xml; charset=utf-8" } }
      );
    }

    // Skins em promoção da semana (botão do aviso no Discord e cartão da
    // inicial). Lê o que o cron guardou; sem nada guardado ainda, busca na hora.
    if (url.pathname === "/promocoes" && request.method === "GET") {
      let dados = JSON.parse((await pegarEstado(env, "promocoes_atuais")) ?? "null");
      if (!dados?.lista?.length) {
        dados = await buscarPromocoes(env)
          .then(dadosDaPaginaDePromocoes)
          .catch(() => null);
        if (dados?.lista?.length) await salvarEstado(env, "promocoes_atuais", JSON.stringify(dados)).catch(ignorar("index"));
      }
      return paginaHtml("Skins em promoção no LoL esta semana — Ward", paginaPromocoes(dados), {
        caminho: "/promocoes",
        descricao:
          "Todas as skins do League of Legends em promoção na loja esta semana, com preço cheio, preço com desconto e até quando vale.",
        imagem: dados?.lista?.[0]?.arquivoCampeao
          ? `https://ddragon.leagueoflegends.com/cdn/img/champion/splash/${dados.lista[0].arquivoCampeao}_${dados.lista[0].skinId % 1000}.jpg`
          : undefined,
      });
    }

    // Lista de campeões com link para a build de cada um.
    if (url.pathname === "/build" && request.method === "GET") {
      const versao = await versaoAtual();
      const campeoes = await todosOsCampeoes(env, versao);
      const destaques = await melhoresDeCadaRota(env).catch((err) => (console.log("meta das rotas:", err.message), []));
      return paginaHtml("Builds do meta de todos os campeões — Ward", paginaListaBuilds(campeoes, versao, destaques), {
        caminho: "/build",
        descricao:
          "A build do meta de cada campeão do League of Legends no patch atual: itens, runas, feitiços " +
          "e ordem de habilidades, em partida normal e ARAM. Também no Discord com /build.",
      });
    }

    // Counters: a lista de campeões e a página de cada um (a mesma consulta do
    // /counter, com o mesmo cache de 6 horas).
    if (url.pathname === "/counter" && request.method === "GET") {
      const versao = await versaoAtual();
      return paginaHtml("Counters de todos os campeões do LoL — Ward", paginaListaBuilds(await todosOsCampeoes(env, versao), versao, [], { jogo: "counter" }), {
        caminho: "/counter",
        descricao: "Quem ganha de quem no League of Legends: os counters de cada campeão por rota no patch atual, com a taxa de vitória. Também no Discord com /counter.",
      });
    }
    const counterMatch = url.pathname.match(/^\/counter\/([^/]+)$/);
    if (counterMatch && request.method === "GET") {
      const nomePedido = decodificarCaminho(counterMatch[1]);
      const campeao = nomePedido && (await acharCampeao(env, nomePedido));
      if (!campeao) return naoEncontrada("Não achei esse campeão no League of Legends. Veja a lista completa.");
      const rota = ROTAS[url.searchParams.get("rota")] ? url.searchParams.get("rota") : undefined;
      const versao = await versaoAtual();
      const [counters, todos] = await Promise.all([buscarCounters(env, campeao, rota).catch(() => null), todosOsCampeoes(env, versao)]);
      const nomeRota = counters?.rota ? ` ${ROTAS[counters.rota] ?? ""}` : "";
      const piores = (counters?.fracos ?? []).map((c) => c.nome).join(", ");
      return paginaHtml(
        `Counter de ${campeao.nome}${nomeRota} — patch ${versaoPublica(versao)} | Ward`,
        paginaCounter({ campeao, counters, versao, porId: new Map(todos.map((c) => [c.id, c])) }),
        {
          medio: true,
          caminho: `/counter/${encodeURIComponent(campeao.arquivoImagem)}`,
          imagem: `https://ddragon.leagueoflegends.com/cdn/img/champion/splash/${campeao.arquivoImagem}_0.jpg`,
          descricao: piores
            ? `Quem ganha de ${campeao.nome}${nomeRota} no patch ${versaoPublica(versao)}: ${piores}. Veja também contra quem ${campeao.nome} vai bem.`
            : `Contra quem ${campeao.nome} vai bem e contra quem sofre no League of Legends, por rota.`,
        }
      );
    }

    if (url.pathname === "/comandos" && request.method === "GET") {
      return paginaHtml("Comandos e ajuda — Ward", paginaComandos(), {
        caminho: "/comandos",
        descricao: "Todos os comandos do Ward no Discord, como ligar os avisos e os comandos do Wild Rift, e respostas para as dúvidas mais comuns.",
      });
    }

    // As builds do Wild Rift: a lista e a página de cada campeão. Tudo do banco
    // (o cron lê os sites de build aos poucos); a página não chama ninguém.
    if (url.pathname === "/wild-rift" && request.method === "GET") {
      const versao = await versaoAtual();
      const [linhas, doLol] = await Promise.all([resumoWR(env), todosOsCampeoes(env, versao)]);
      const classes = new Map(doLol.map((c) => [c.arquivoImagem, c.classes]));
      const campeoes = linhas.map((l) => ({ chave: l.campeao, nome: l.nome, arquivoImagem: l.arquivo, classes: classes.get(l.arquivo) ?? [] }));
      return paginaHtml(
        "Builds do Wild Rift de todos os campeões — Ward",
        paginaListaBuilds(campeoes, versao, melhoresWR(linhas), { jogo: "wr", patch: patchWR(linhas) }),
        {
          caminho: "/wild-rift",
          descricao:
            "A build de cada campeão do Wild Rift no patch atual: itens na ordem, runas, feitiços e habilidades, " +
            "em partida normal, ARAM e AAA ARAM. Também no Discord com /wr-build.",
        }
      );
    }
    const wrMatch = url.pathname.match(/^\/wild-rift\/([^/]+)$/);
    if (wrMatch && request.method === "GET") {
      const chave = decodificarCaminho(wrMatch[1]);
      const linha = chave && (await buildWR(env, chave));
      if (!linha) return naoEncontrada("Não achei esse campeão no Wild Rift. Veja a lista completa.");
      const endereco = `/wild-rift/${encodeURIComponent(linha.campeao)}`;
      if (chave !== linha.campeao) return new Response(null, { status: 302, headers: { Location: `${endereco}${url.search}` } });
      const modo = url.searchParams.get("modo") === "aram" ? "aram" : "normal";
      const versao = await versaoAtual();
      const dados = await dadosDoJogo(env, versao);
      return paginaHtml(
        `Build ${linha.nome}${modo === "aram" ? " ARAM" : ""} no Wild Rift | Ward`,
        paginaBuildWR({ linha, dados, versao, modo, rota: url.searchParams.get("rota") }),
        {
          medio: true,
          caminho: `${endereco}${modo === "aram" ? "?modo=aram" : ""}`,
          descricao: `Build de ${linha.nome} no Wild Rift${modo === "aram" ? " para o ARAM e o AAA ARAM" : ""}: itens na ordem, runas${modo === "aram" ? "" : ", feitiços e habilidades"}, em português.`,
          ...(linha.arquivo ? { imagem: `https://ddragon.leagueoflegends.com/cdn/img/champion/splash/${linha.arquivo}_0.jpg` } : {}),
        }
      );
    }

    // A mesma build do /build, em página: ícones grandes e o link que o
    // embed do Discord aponta.
    const buildMatch = url.pathname.match(/^\/build\/([^/]+)$/);
    if (buildMatch && request.method === "GET") {
      const nomePedido = decodificarCaminho(buildMatch[1]);
      const campeao = nomePedido && (await acharCampeao(env, nomePedido));
      if (!campeao) return naoEncontrada("Não achei esse campeão no League of Legends. Veja a lista completa.");
      // Links antigos (?modo=ranked, ?modo=flex) caem na partida normal.
      const modo = url.searchParams.get("modo") === "aram" ? "aram" : "normal";
      const rota = ROTAS[url.searchParams.get("rota")] ? url.searchParams.get("rota") : undefined;
      const versao = await versaoAtual();
      const [build, dados, elenco] = await Promise.all([
        buscarBuild(env, campeao, modo, rota).catch(() => null),
        dadosDoJogo(env, versao),
        elencoWR(env).catch(() => []),
      ]);
      const chaves = [chaveDoCampeao(campeao.arquivoImagem), chaveDoCampeao(campeao.nome)];
      const chaveWR = elenco.find((c) => chaves.includes(c.campeao))?.campeao ?? null;
      // Título e descrição no formato que as pessoas pesquisam ("build fizz
      // meio", "build jinx aram"), com o patch para o Google ver que é atual.
      const nomeRota = build?.rota ? ` ${ROTAS[build.rota] ?? ""}` : "";
      const nomeModo = modo === "aram" ? " ARAM" : nomeRota;
      const patchPub = versaoPublica(versao);
      const itensNucleo = (build?.nucleo?.ids ?? []).map((id) => dados.itens[id]?.nome).filter(Boolean).join(", ");
      return paginaHtml(
        `Build ${campeao.nome}${nomeModo} — patch ${patchPub} | Ward`,
        paginaBuild({ campeao, build, dados, versao, modo, chaveWR }),
        {
          medio: true,
          caminho: `/build/${encodeURIComponent(campeao.arquivoImagem)}${modo === "aram" ? "?modo=aram" : ""}`,
          imagem: `https://ddragon.leagueoflegends.com/cdn/img/champion/splash/${campeao.arquivoImagem}_0.jpg`,
          descricao: build?.jogos
            ? `Build do meta de ${campeao.nome}${nomeModo} no patch ${patchPub}: ${itensNucleo}. ` +
              `O campeão tem ${(build.taxa * 100).toFixed(1).replace(".", ",")}% de vitória em ${build.jogos.toLocaleString("pt-BR")} partidas, ` +
              `com runas, feitiços e ordem de habilidades.`
            : `Build de ${campeao.nome}${nomeModo} no meta atual do League of Legends: itens, runas, feitiços e habilidades.`,
        }
      );
    }

    if (url.pathname === "/" && request.method === "GET") {
      // cheio: a inicial é a única página sem a coluna estreita — o hero e as
      // faixas de seção ocupam a largura toda da tela.
      return paginaHtml(
        "Ward: bot de Discord de LoL e Wild Rift em português",
        landing(env.DISCORD_CLIENT_ID, await montarVitrine(env)),
        { cheio: true, caminho: "/" }
      );
    }

    if (url.pathname === "/quem-somos" && request.method === "GET") {
      const vitrine = await montarVitrine(env).catch(() => null);
      return paginaHtml("Quem somos — Ward", paginaQuemSomos(vitrine), {
        caminho: "/quem-somos",
        descricao: "O Ward é um bot brasileiro e independente que leva patch, notícias e promoções do LoL direto para o Discord. Conheça o projeto e quem cuida dele.",
      });
    }

    // Páginas públicas exigidas pela Riot pra aprovar a Production API Key.
    if (url.pathname === "/privacidade" && request.method === "GET") {
      return paginaHtml("Política de privacidade — Ward", paginaPrivacidade(), {
        caminho: "/privacidade",
        descricao: "O que o Ward guarda, o que não guarda, por quanto tempo e como pedir para apagar.",
      });
    }

    if (url.pathname === "/termos" && request.method === "GET") {
      return paginaHtml("Termos de uso — Ward", paginaTermos(), {
        caminho: "/termos",
        descricao: "As regras de uso do Ward, o bot gratuito de League of Legends e Wild Rift para o Discord.",
      });
    }

    if (url.pathname === "/login" && request.method === "GET") {
      return iniciarLogin(env, origin);
    }

    if (url.pathname === "/sair" && request.method === "GET") {
      return sairResposta();
    }

    if (url.pathname === "/auth/callback" && request.method === "GET") {
      const resposta = await tratarCallback(env, request, origin);
      // Login que deu certo termina em redirecionamento para o painel.
      if (resposta.status === 302) {
        ctx.waitUntil(registrarEvento(env, "login").catch(ignorar("index")));
        ctx.waitUntil(codigoDaPessoa(request, env).then((h) => marcarPessoa(env, h, "entrou")).catch(ignorar("index")));
      }
      return resposta;
    }

    // Arte do patch montada na hora (ver camadasDaArte em patchnotes.js). A
    // Cloudflare guarda o resultado em cache, então cada patch é montado uma
    // vez só. Sem o serviço de imagens ligado na conta, sai a arte original.
    const arteMatch = url.pathname.match(/^\/arte\/patch\/(\d{2}\.\d{1,2})\.jpg$/);
    if (arteMatch && request.method === "GET") {
      const fundo = url.searchParams.get("fundo") ?? "";
      if (!FUNDO_PERMITIDO.test(fundo)) return new Response("Fundo não permitido.", { status: 400 });
      const imagem = await fetch(fundo, {
        cf: {
          image: {
            width: 1200,
            height: 630,
            fit: "cover",
            format: "jpeg",
            quality: 88,
            draw: camadasDaArte(SITE, arteMatch[1]),
          },
        },
      });
      const resposta = new Response(imagem.body, imagem);
      resposta.headers.set("Cache-Control", "public, max-age=2592000, immutable");
      return resposta;
    }

    // Imagem das notícias do Wild Rift com a logo do Ward no canto (mesma
    // camada do canto da arte do patch). Só aceita imagem da Riot.
    if (url.pathname === "/arte/wildrift.jpg" && request.method === "GET") {
      const fundo = url.searchParams.get("fundo") ?? "";
      if (!FUNDO_PERMITIDO.test(fundo)) return new Response("Fundo não permitido.", { status: 400 });
      const imagem = await fetch(fundo, {
        cf: {
          image: {
            width: 1200,
            height: 630,
            fit: "cover",
            format: "jpeg",
            quality: 88,
            draw: [{ url: `${SITE}/arte/marca-ward.png`, top: 0, left: 0 }],
          },
        },
      });
      const resposta = new Response(imagem.body, imagem);
      resposta.headers.set("Cache-Control", "public, max-age=2592000, immutable");
      return resposta;
    }

    // Aviso de página vista, mandado pela própria página (ver receberVista).
    // Responde na hora; a conta é feita depois.
    if (url.pathname === "/v" && request.method === "POST") {
      // O corpo tem de ser lido antes da resposta sair.
      const texto = await request.text();
      ctx.waitUntil(receberVista(request, texto, env).catch((err) => console.log("Não contei a vista:", err.message)));
      return new Response(null, { status: 204 });
    }

    // Todo botão "Adicionar ao Discord" do site passa por aqui: conta o
    // clique e segue para a tela de autorização do Discord.
    //
    // Origem da instalação: a etiqueta do link (/convidar?ref=topgg, usada
    // nas listas de bots) ou, sem ela, por onde a pessoa chegou ao site. Vai
    // num código (state) que o Discord devolve em /convite/obrigado junto com
    // o servidor escolhido — é assim que se sabe quem de fato instalou.
    if (url.pathname === "/convidar" && request.method === "GET") {
      ctx.waitUntil(registrarEvento(env, "convite").catch(ignorar("index")));
      const hash = await codigoDaPessoa(request, env);
      ctx.waitUntil(marcarPessoa(env, hash, "convidou").catch(ignorar("index")));
      const etiqueta = /^[a-z0-9._-]{1,30}$/i.test(url.searchParams.get("ref") ?? "") ? url.searchParams.get("ref").toLowerCase() : null;
      const origem = etiqueta ?? (await origemDaPessoa(env, hash).catch(() => null)) ?? "site";
      const state = crypto.randomUUID();
      // A volta para o site só funciona com o endereço /convite/obrigado
      // cadastrado nos Redirects do Developer Portal — senão o Discord recusa
      // o convite. Por isso fica atrás de uma chave no banco
      // (bot_state "convite_retorno" = "ligado"), ligada depois do cadastro.
      const retornoLigado = (await pegarEstado(env, "convite_retorno").catch(() => null)) === "ligado";
      const comRetorno = retornoLigado && (await criarConvite(env, state, origem).then(() => true, () => false));
      const autorizar = new URL("https://discord.com/oauth2/authorize");
      autorizar.searchParams.set("client_id", env.DISCORD_CLIENT_ID);
      autorizar.searchParams.set("scope", "bot applications.commands");
      autorizar.searchParams.set("permissions", "19456");
      if (comRetorno) {
        autorizar.searchParams.set("redirect_uri", `${SITE}/convite/obrigado`);
        autorizar.searchParams.set("response_type", "code");
        autorizar.searchParams.set("state", state);
      }
      return new Response(null, { status: 302, headers: { Location: autorizar.toString() } });
    }

    // Volta do Discord depois de adicionar o bot: anota a instalação com a
    // origem e mostra o próximo passo (configurar os avisos). O "code" que o
    // Discord manda junto não é usado — só o servidor e o state importam.
    if (url.pathname === "/convite/obrigado" && request.method === "GET") {
      const guildId = url.searchParams.get("guild_id");
      const state = url.searchParams.get("state") ?? "";
      if (!guildId || !/^\d{5,25}$/.test(guildId) || url.searchParams.get("error")) {
        return paginaHtml("Instalação não concluída — Ward", paginaConviteCancelado(), { indexar: false });
      }
      const origem = (await origemDoConvite(env, state).catch(() => null)) ?? "site";
      ctx.waitUntil(registrarInstalacao(env, guildId, origem, "site").catch(ignorar("index")));
      return paginaHtml("Ward adicionado! — Ward", paginaConviteObrigado(guildId), { indexar: false });
    }

    if (url.pathname === "/dashboard" && request.method === "GET") {
      const sessao = await pegarSessao(env, request);
      if (!sessao) return paginaHtml("Entrar", precisaLogar(), { indexar: false });
      const [servidores, dono] = await Promise.all([
        servidoresDoUsuario(env, sessao),
        idDoDono(env),
      ]);
      const ehDono = Boolean(dono) && sessao.usuario_id === dono;
      return paginaHtml("Seus servidores", listaServidores(servidores, env.DISCORD_CLIENT_ID, ehDono), { indexar: false });
    }

    // Botão "postar agora": usa o canal que está selecionado no formulário
    // na hora (mesmo que ainda não tenha sido salvo), posta uma vez e volta
    // pra página de config com um aviso — não mexe no estado do cron.
    const postarMatch = url.pathname.match(/^\/dashboard\/(\d+)\/postar-(patch|promocoes|youtube|pbe|wildrift|wrpatch|wrvideos|wrskins)$/);
    if (postarMatch && request.method === "POST") {
      const [, guildId, tipo] = postarMatch;
      const sessao = await pegarSessao(env, request);
      if (!sessao) return paginaHtml("Entrar", precisaLogar(), { indexar: false });

      const servidores = await servidoresDoUsuario(env, sessao);
      if (!servidores.some((s) => s.id === guildId) || !(await aindaGerencia(env, guildId, sessao.usuario_id).catch(() => false))) {
        return new Response("Você não administra esse servidor (ou o Ward não está nele).", { status: 403 });
      }

      const dados = await request.formData();
      const campoCanal = { patch: "patch_channel_id", promocoes: "sale_channel_id", youtube: "youtube_channel_id", pbe: "pbe_channel_id", wildrift: "wildrift_channel_id", wrpatch: "wrpatch_channel_id", wrvideos: "wrvideos_channel_id", wrskins: "wrskins_channel_id" };
      const campoCargo = { patch: "patch_role_id", promocoes: "sale_role_id", youtube: "youtube_role_id", pbe: "pbe_role_id", wildrift: "wildrift_role_id", wrpatch: "wrpatch_role_id", wrvideos: "wrvideos_role_id", wrskins: "wrskins_role_id" };
      const canalId = dados.get(campoCanal[tipo]);

      let status = tipo;
      if (!canalId) {
        status = "sem_canal";
      } else {
        try {
          await postarAvisoAgora(env, ctx, { tipo, guildId, canalId, cargoId: dados.get(campoCargo[tipo]) });
        } catch (err) {
          console.log(`Falha ao postar ${tipo} manualmente:`, err.message);
          status = classificarFalha(err);
        }
      }

      // Conta também o que é feito pelo painel, não só os comandos do Discord.
      if (status === tipo) {
        ctx.waitUntil(
          registrarUsoComando(env, guildId, `painel:postar-${tipo}`).catch((err) =>
            console.log("Não contabilizei a ação do painel:", err.message)
          )
        );
      }

      return new Response(null, {
        status: 302,
        headers: { Location: `/dashboard/${guildId}?status=${status}` },
      });
    }

    // Posta uma notícia escolhida na lista do painel. Só aceita URL que esteja
    // de fato na lista atual do site oficial — sem isso, dava pra fazer o bot
    // publicar qualquer link forjando o formulário.
    const noticiaMatch = url.pathname.match(/^\/dashboard\/(\d+)\/postar-noticia$/);
    if (noticiaMatch && request.method === "POST") {
      const guildId = noticiaMatch[1];
      const sessao = await pegarSessao(env, request);
      if (!sessao) return paginaHtml("Entrar", precisaLogar(), { indexar: false });

      const servidores = await servidoresDoUsuario(env, sessao);
      if (!servidores.some((s) => s.id === guildId) || !(await aindaGerencia(env, guildId, sessao.usuario_id).catch(() => false))) {
        return new Response("Você não administra esse servidor (ou o Ward não está nele).", { status: 403 });
      }

      const dados = await request.formData();
      const escolhida = dados.get("noticia_url");
      const canalId = dados.get("news_channel_id");

      let status = "noticia";
      if (!canalId) {
        status = "sem_canal";
      } else if (!escolhida) {
        status = "sem_noticia";
      } else {
        try {
          const noticias = await buscarNoticias(env);
          const noticia = noticias.find((n) => n.url === escolhida);
          if (!noticia) throw new Error("notícia fora da lista atual");

          await enviarMensagem(env, canalId, comCargo(mensagemDaNoticia(noticia), dados.get("news_role_id")));
          // Marca pra este servidor, pra verificação automática não repetir.
          await marcarNoticiaPostada(env, guildId, noticia.url);
          ctx.waitUntil(
            registrarUsoComando(env, guildId, "painel:postar-noticia").catch(ignorar("index"))
          );
        } catch (err) {
          console.log("Falha ao postar notícia escolhida:", err.message);
          status = classificarFalha(err);
        }
      }

      return new Response(null, {
        status: 302,
        headers: { Location: `/dashboard/${guildId}?status=${status}` },
      });
    }

    const configMatch = url.pathname.match(/^\/dashboard\/(\d+)$/);
    if (configMatch && (request.method === "GET" || request.method === "POST")) {
      const guildId = configMatch[1];
      const sessao = await pegarSessao(env, request);
      if (!sessao) return paginaHtml("Entrar", precisaLogar(), { indexar: false });

      const servidores = await servidoresDoUsuario(env, sessao);
      const servidor = servidores.find((s) => s.id === guildId);
      if (!servidor) {
        return new Response("Você não administra esse servidor (ou o Ward não está nele).", { status: 403 });
      }

      let salvo = false;
      let avisoWR = null;
      if (request.method === "POST") {
        if (!(await aindaGerencia(env, guildId, sessao.usuario_id).catch(() => false))) {
          return new Response("Você não tem mais permissão de Gerenciar servidor aí. Peça a quem administra.", { status: 403 });
        }
        const dados = await request.formData();
        // Só aceita cargo que existe mesmo no servidor (o formulário poderia
        // ser forjado com qualquer id).
        const cargosValidos = new Set((await listarCargos(env, guildId).catch(() => [])).map((c) => c.id));
        const cargo = (campo) => {
          const id = dados.get(campo);
          return id && cargosValidos.has(id) ? id : null;
        };
        const antes = await pegarConfig(env, guildId).catch(() => ({}));
        const depois = {
          patch_role_id: cargo("patch_role_id"),
          news_role_id: cargo("news_role_id"),
          sale_role_id: cargo("sale_role_id"),
          skins_role_id: cargo("skins_role_id"),
          youtube_role_id: cargo("youtube_role_id"),
          pbe_role_id: cargo("pbe_role_id"),
          wildrift_role_id: cargo("wildrift_role_id"),
          wrpatch_role_id: cargo("wrpatch_role_id"),
          wrvideos_role_id: cargo("wrvideos_role_id"),
          wrskins_role_id: cargo("wrskins_role_id"),
          patch_enabled: dados.get("patch_enabled") === "on",
          patch_channel_id: dados.get("patch_channel_id") || null,
          news_enabled: dados.get("news_enabled") === "on",
          news_channel_id: dados.get("news_channel_id") || null,
          sale_enabled: dados.get("sale_enabled") === "on",
          sale_channel_id: dados.get("sale_channel_id") || null,
          skins_enabled: dados.get("skins_enabled") === "on",
          skins_channel_id: dados.get("skins_channel_id") || null,
          youtube_enabled: dados.get("youtube_enabled") === "on",
          youtube_channel_id: dados.get("youtube_channel_id") || null,
          pbe_enabled: dados.get("pbe_enabled") === "on",
          pbe_channel_id: dados.get("pbe_channel_id") || null,
          wildrift_enabled: dados.get("wildrift_enabled") === "on",
          wildrift_channel_id: dados.get("wildrift_channel_id") || null,
          wildrift_torneios: dados.get("wildrift_torneios") === "on" ? 1 : 0,
          wrpatch_enabled: dados.get("wrpatch_enabled") === "on",
          wrpatch_channel_id: dados.get("wrpatch_channel_id") || null,
          wrcomandos_enabled: dados.get("wrcomandos_enabled") === "on" && temWildRiftCompleto(guildId) ? 1 : 0,
          wrvideos_enabled: dados.get("wrvideos_enabled") === "on",
          wrvideos_channel_id: dados.get("wrvideos_channel_id") || null,
          wrskins_enabled: dados.get("wrskins_enabled") === "on",
          wrskins_channel_id: dados.get("wrskins_channel_id") || null,
          wrsocial_enabled: dados.get("wrsocial_enabled") === "on",
          wrvideos_formato: dados.get("wrvideos_formato") === "player" ? "player" : "cartao",
          wrskins_formato: dados.get("wrskins_formato") === "player" ? "player" : "cartao",
          youtube_spotlight: dados.get("youtube_spotlight") === "on" ? 1 : 0,
          youtube_formato: dados.get("youtube_formato") === "player" ? "player" : "cartao",
          spotlight_formato: dados.get("spotlight_formato") === "player" ? "player" : "cartao",
          // Formato do post de patch e ajustes finos (caixinha desmarcada
          // não vem no formulário = desligada).
          patch_formato: dados.get("patch_formato") || "completo",
          patch_arte: dados.get("patch_arte") === "on" ? 1 : 0,
          patch_detalhes: dados.get("patch_detalhes") === "on" ? 1 : 0,
          patch_skins: dados.get("patch_skins") === "on" ? 1 : 0,
        };
        await salvarConfig(env, guildId, depois);
        await registrarMudancasAvisos(env, guildId, antes, depois, { id: sessao.usuario_id, nome: sessao.usuario_nome }, "site").catch(
          ignorar("index")
        );
        // Os comandos do Wild Rift aparecem (ou somem) no Discord na hora.
        const queriaWR = Boolean(depois.wrcomandos_enabled);
        if (queriaWR !== Boolean(Number(antes.wrcomandos_enabled ?? 0)) || (queriaWR && antes.wrcomandos_registrado !== ASSINATURA_WR)) {
          await aplicarComandosWR(env, guildId, queriaWR).catch((err) => {
            console.log(`Comandos do Wild Rift em ${guildId}:`, err.message);
            avisoWR = /-> 40[034]\b/.test(err.message)
              ? "Salvei, mas o Discord não deixou criar os comandos aqui. Adicione o Ward de novo ao servidor (não perde nada) e ligue outra vez."
              : "Salvei. O Discord demorou a responder; os comandos aparecem em alguns minutos.";
          });
        }
        salvo = true;
        ctx.waitUntil(
          registrarUsoComando(env, guildId, "painel:salvar").catch((err) =>
            console.log("Não contabilizei o salvamento:", err.message)
          )
        );
        // Salvamento automático (a própria página manda este cabeçalho ao
        // mudar uma caixinha ou lista): responde só "ok", sem montar a página.
        if (request.headers.get("X-Autosave") === "1") return json({ ok: true, aviso: avisoWR });
      }

      const [config, canais, noticias, cargos] = await Promise.all([
        pegarConfig(env, guildId),
        listarCanaisTexto(env, guildId),
        // A prévia é um extra: se o site da Riot não responder, a página de
        // configuração continua funcionando normalmente, só sem a lista.
        buscarNoticias(env).catch((err) => {
          console.log("Não carreguei a prévia de notícias:", err.message);
          return [];
        }),
        listarCargos(env, guildId).catch(() => []),
      ]);
      const status = url.searchParams.get("status");
      return paginaHtml(
        `Configurar — ${servidor.name}`,
        formularioConfig(servidor, config, canais, salvo, status, noticias, cargos),
        { indexar: false }
      );
    }

    if (request.method !== "POST") {
      return naoEncontrada();
    }

    // O corpo precisa ser lido cru: a assinatura é sobre os bytes exatos, e
    // reserializar o JSON mudaria o texto e invalidaria a verificação.
    const corpoBruto = await request.text();
    if (!(await assinaturaValida(request, corpoBruto, (env.DISCORD_PUBLIC_KEY ?? "").trim()))) {
      return new Response("Assinatura inválida.", { status: 401 });
    }

    let interacao;
    try {
      interacao = JSON.parse(corpoBruto);
    } catch {
      return new Response("JSON inválido.", { status: 400 });
    }

    return tratarInteracao(interacao, env, ctx, origin);
}

export default {
  // Exceção não tratada aqui viraria a tela branca "Error 1101" da Cloudflare,
  // que não explica nada pra quem está usando (e não deixa rastro fácil de
  // achar). Então tudo passa por este try/catch: registra o erro no log e
  // devolve uma página com texto de verdade.
  async fetch(request, env, ctx) {
    // Endereço oficial único: páginas abertas pelo workers.dev antigo ou pelo
    // www vão para wardbot.com.br (301, para o Google juntar tudo num lugar
    // só). Ficam de fora o POST das interações do Discord e o retorno do
    // login, que precisam continuar respondendo no endereço em que foram
    // chamados.
    const url = new URL(request.url);
    const oficial = new URL(SITE).hostname;
    if (
      url.hostname !== oficial &&
      url.hostname !== "localhost" &&
      request.method === "GET" &&
      !url.pathname.startsWith("/auth/")
    ) {
      return Response.redirect(`${SITE}${url.pathname}${url.search}`, 301);
    }

    // HEAD (monitores, verificadores de link) responde como a página, sem o
    // corpo. Fora login, convite e admin, que fazem coisas ao serem abertos.
    const soCabecalho = request.method === "HEAD" && !/^\/(admin|auth|convite|login|sair)/.test(url.pathname);
    if (request.method === "GET" || soCabecalho) {
      const certo = enderecoCerto(url);
      if (certo) return Response.redirect(certo, 301);
    }

    let resposta;
    try {
      resposta = await rotear(soCabecalho ? new Request(request, { method: "GET" }) : request, env, ctx);
    } catch (err) {
      console.log("Erro não tratado:", err.stack ?? err.message);
      return paginaHtml("Deu problema", paginaErro(), { status: 500, indexar: false });
    }
    if (!(resposta.headers.get("Content-Type") ?? "").startsWith("text/html")) {
      return soCabecalho ? new Response(null, resposta) : resposta;
    }
    // Só HTTPS, e ninguém abre o painel escondido dentro de outro site.
    const pagina = new Response(soCabecalho ? null : resposta.body, resposta);
    if (url.hostname === oficial) pagina.headers.set("Strict-Transport-Security", "max-age=2592000");
    pagina.headers.set("Content-Security-Policy", "frame-ancestors 'self'");
    pagina.headers.set("X-Content-Type-Options", "nosniff");
    return pagina;
  },

  async scheduled(evento, env, ctx) {
    // Os emojis sobem num disparo próprio, de 2 em 2 minutos: cada execução
    // do Worker tem seu próprio limite de sub-requests, então separar impede
    // que o upload coma o orçamento do aviso de patch. Quando não falta
    // nenhum, cada disparo é só uma leitura no banco.
    if (evento.cron === CRON_EMOJIS) {
      ctx.waitUntil(
        (async () => {
          // Fila de avisos primeiro: é o que tem gente esperando.
          const fila = await drenarFila(env, 30).catch((err) => ({ erro: err.message }));
          if (fila.enviados || fila.erro) console.log("fila:", JSON.stringify(fila));
          await apagarPostPendente(env).catch(ignorar("apagar-post"));
          // Conversas privadas: manda a leva pendente para os donos ou, sem
          // nada a mandar, busca respostas. Fora dos minutos do Wild Rift e
          // de fila cheia, por causa do limite de chamadas por execução.
          const minutoDm = new Date(evento.scheduledTime ?? Date.now()).getUTCMinutes();
          if ((fila.enviados ?? 0) < 10 && ![4, 8, 12].includes(minutoDm % 30) && minutoDm % 10 !== 6) {
            const donos = await enviarParaDonos(env).catch((err) => ({ erro: err.message }));
            if (donos.tentadas || donos.erro) console.log("donos:", JSON.stringify(donos));
            if (!donos.tentadas) await buscarRespostas(env).catch(ignorar("respostas"));
          }
          await repetidosPendentes(env).catch(ignorar("repetidos"));
          const emojis = await sincronizarEmojis(env).catch((err) => ({ erro: err.message }));
          if (!emojis.completo) console.log("emojis:", JSON.stringify(emojis));
          // Só trabalha quando sai patch novo (ver varrerSkinsNovas).
          const skins = await varrerSkinsNovas(env).catch((err) => ({ erro: err.message }));
          if (!skins.completo) console.log("skins:", JSON.stringify(skins));
          // PBE por último e só com folga: cada rodada baixa alguns arquivos,
          // e o plano free limita os sub-requests por execução.
          if ((fila.enviados ?? 0) < 15 && skins.completo) {
            const pbe = await checarPbe(env).catch((err) => ({ erro: err.message }));
            if (!pbe.completo) console.log("pbe:", JSON.stringify(pbe));
            const traducao = await traduzirPbe(env).catch((err) => ({ erro: err.message }));
            if (traducao.traduzidos || traducao.erro) console.log("pbe tradução:", JSON.stringify(traducao));
            await comandosWRPendentes(env).catch(ignorar("wr-comandos"));
            await rodadaWildRift(env, new Date(evento.scheduledTime ?? Date.now()).getUTCMinutes()).catch((err) =>
              console.log("wild rift:", err.message)
            );
          }
        })()
      );
      return;
    }

    ctx.waitUntil(
      (async () => {
        // O cron roda de 15 em 15 min porque o horário fixo diário precisa
        // dessa precisão. As notícias não: o site publica ~0,6 artigo por dia
        // e cada busca custa ~390 KB, então checar nos 96 disparos diários era
        // baixar dezenas de MB para quase nunca achar algo. Meia hora de
        // atraso no pior caso não muda nada para quem lê.
        const minuto = new Date(evento.scheduledTime ?? Date.now()).getUTCMinutes();
        const vezDasNoticias = minuto < 15 || (minuto >= 30 && minuto < 45);

        // Comando novo ou mudado no código: registra no Discord sozinho, na
        // primeira rodada depois do deploy (uma leitura no banco quando nada
        // mudou).
        await registrarComandosSeMudou(env).catch((err) => console.log("Registro dos comandos:", err.message));

        const patch = await checarPatch(env).catch((err) => ({ erro: err.message }));
        const noticias = vezDasNoticias
          ? await checarNoticias(env).catch((err) => ({ erro: err.message }))
          : { pulado: true };
        if (vezDasNoticias) {
          const wr = await checarWildRift(env).catch((err) => ({ erro: err.message }));
          if (wr.erro || wr.postadas) console.log("wild rift:", JSON.stringify(wr));
        }
        // A promoção da loja gira uma vez por semana: checar de hora em hora
        // basta. Os vídeos saem a qualquer hora, então vão a cada rodada.
        const promocoes =
          minuto < 15
            ? await checarPromocoes(env).catch((err) => ({ erro: err.message }))
            : { pulado: true };
        const skins = await postarSkinsNovas(env).catch((err) => ({ erro: err.message }));
        const youtube = await checarYoutube(env).catch((err) => ({ erro: err.message }));
        const spotlight = await checarSpotlight(env).catch((err) => ({ erro: err.message }));
        if (spotlight.erro || spotlight.novos) console.log("spotlight:", JSON.stringify(spotlight));
        // Retrato do bot para o gráfico de crescimento do painel: uma vez por
        // hora basta (vale o último do dia). A faxina dos visitantes únicos,
        // uma vez por dia.
        const metricas =
          minuto < 15
            ? await listarServidoresDoBot(env)
                .then(async (s) => {
                  await salvarMetricaDiaria(env, s.length, s.reduce((t, g) => t + (g.approximate_member_count ?? 0), 0));
                })
                .then(() => ({ ok: true }), (err) => ({ erro: err.message }))
            : { pulado: true };
        // Quem entrou e quem saiu desde a última rodada (instalações que não
        // passaram pelo site, como o botão das listas de bots).
        const instalacoes = await listarServidoresDoBot(env)
          .then(async (s) => {
            await salvarEstado(env, "vitrine_servidores_v2", JSON.stringify(servidoresParaVitrine(s))).catch(ignorar("index"));
            return s;
          })
          .then((s) => sincronizarServidoresVistos(env, s.map((g) => g.id), new Map(s.map((g) => [g.id, g.name]))))
          .then((r) => ({ novos: r.novos?.length ?? 0, sairam: r.sairam?.length ?? 0 }), (err) => ({ erro: err.message }));
        if (new Date(evento.scheduledTime ?? Date.now()).getUTCHours() === 6 && minuto < 15) {
          await limparConversasAntigas(env).catch(ignorar("conversas"));
          await limparVisitantesAntigos(env).catch(ignorar("index"));
          await limparComandosPorDia(env).catch(ignorar("index"));
        }
        const comandos = await registrarComandosSeMudaram(env).catch((err) => ({ erro: err.message }));
        const vitrine = await atualizarVitrineBuild(env).catch((err) => ({ erro: err.message }));
        // Primeiro lote do que acabou de entrar na fila; o resto sai nas
        // rodadas de 2 minutos.
        const fila = await drenarFila(env, 20).catch((err) => ({ erro: err.message }));
        console.log("cron:", JSON.stringify({ patch, noticias, promocoes, skins, youtube, metricas, instalacoes, comandos, vitrine, fila }));

        // O que não rodou nesta rodada (pulado) fica undefined e não mexe no
        // estado do alerta. O OP.GG é usado pelos comandos, não pelo cron —
        // o erro dele vem do que ficou gravado pela última consulta.
        const rodou = (r) => (r?.pulado ? undefined : r?.erro ?? null);
        await vigiarProblemas(env, {
          patch: rodou(patch),
          noticias: rodou(noticias),
          promocoes: rodou(promocoes),
          youtube: rodou(youtube),
          discord: rodou(metricas),
          opgg: (await pegarEstado(env, "opgg_erro").catch(() => "")) || null,
          wrbuilds: (await pegarEstado(env, "wr_builds_erro").catch(() => "")) || null,
          wrredes: (await pegarEstado(env, "wr_redes_erro").catch(() => "")) || null,
        }).catch((err) => console.log("Não consegui avisar o dono:", err.message));
      })()
    );
  },
};
