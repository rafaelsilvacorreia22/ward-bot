// Helpers de consulta ao D1. Nada de SQL dinâmico montado com dados de fora
// (nome de coluna sempre fixo no código) — evita injeção por construção.

export async function pegarConfig(env, guildId) {
  const linha = await env.DB.prepare("SELECT * FROM guild_config WHERE guild_id = ?")
    .bind(guildId)
    .first();
  return (
    linha ?? {
      guild_id: guildId,
      patch_enabled: 0,
      patch_channel_id: null,
      news_enabled: 0,
      news_channel_id: null,
      news_seeded_at: null,
      patch_last_error: null,
      patch_last_error_at: null,
      news_last_error: null,
      news_last_error_at: null,
      sale_enabled: 0,
      sale_channel_id: null,
      sale_last_error: null,
      sale_last_error_at: null,
      skins_enabled: 0,
      skins_channel_id: null,
      skins_last_error: null,
      skins_last_error_at: null,
      youtube_enabled: 0,
      youtube_channel_id: null,
      youtube_last_error: null,
      youtube_last_error_at: null,
      pbe_enabled: 0,
      pbe_channel_id: null,
      pbe_last_error: null,
      pbe_last_error_at: null,
      wildrift_enabled: 0,
      wildrift_channel_id: null,
      wildrift_role_id: null,
      wildrift_torneios: 0,
      wildrift_last_error: null,
      wildrift_last_error_at: null,
      wrpatch_enabled: 0,
      wrcomandos_enabled: 0,
      wrvideos_enabled: 0,
      wrvideos_channel_id: null,
      wrvideos_role_id: null,
      wrvideos_last_error: null,
      wrvideos_last_error_at: null,
      wrskins_enabled: 0,
      wrskins_channel_id: null,
      wrskins_role_id: null,
      wrskins_last_error: null,
      wrskins_last_error_at: null,
      wrsocial_enabled: 0,
      wrsocial_channel_id: null,
      wrsocial_role_id: null,
      wrsocial_last_error: null,
      wrsocial_last_error_at: null,
      wrvideos_formato: "cartao",
      wrskins_formato: "cartao",
      youtube_spotlight: 1,
      youtube_formato: "cartao",
      spotlight_formato: "cartao",
      wrpatch_channel_id: null,
      wrpatch_role_id: null,
      wrpatch_last_error: null,
      wrpatch_last_error_at: null,
      patch_formato: "completo",
      patch_arte: 1,
      patch_detalhes: 1,
      patch_skins: 1,
    }
  );
}

// As colunas rotation_* continuam na tabela (SQLite antigo não apaga coluna
// com segurança), mas nada mais lê nem grava nelas desde que a rotação saiu.
// Ajuste fino sem valor = ligado (é o post de sempre).
const liga = (v) => (v === undefined || v === null || v === true || Number(v) === 1 ? 1 : 0);

export async function salvarConfig(env, guildId, config) {
  await env.DB.prepare(
    `INSERT INTO guild_config (guild_id, patch_enabled, patch_channel_id, news_enabled, news_channel_id,
       sale_enabled, sale_channel_id, skins_enabled, skins_channel_id, youtube_enabled, youtube_channel_id,
       patch_role_id, news_role_id, sale_role_id, skins_role_id, youtube_role_id,
       pbe_enabled, pbe_channel_id, pbe_role_id,
       wildrift_enabled, wildrift_channel_id, wildrift_role_id, wildrift_torneios,
       wrpatch_enabled, wrpatch_channel_id, wrpatch_role_id, youtube_spotlight, youtube_formato, spotlight_formato,
       wrcomandos_enabled,
       wrvideos_enabled, wrvideos_channel_id, wrvideos_role_id, wrvideos_formato,
       wrskins_enabled, wrskins_channel_id, wrskins_role_id, wrskins_formato,
       wrsocial_enabled, wrsocial_channel_id, wrsocial_role_id,
       patch_formato, patch_arte, patch_detalhes, patch_skins, updated_at)
     VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, datetime('now'))
     ON CONFLICT(guild_id) DO UPDATE SET
       patch_role_id = excluded.patch_role_id,
       news_role_id = excluded.news_role_id,
       sale_role_id = excluded.sale_role_id,
       skins_role_id = excluded.skins_role_id,
       youtube_role_id = excluded.youtube_role_id,
       patch_enabled = excluded.patch_enabled,
       patch_channel_id = excluded.patch_channel_id,
       news_enabled = excluded.news_enabled,
       news_channel_id = excluded.news_channel_id,
       sale_enabled = excluded.sale_enabled,
       sale_channel_id = excluded.sale_channel_id,
       skins_enabled = excluded.skins_enabled,
       skins_channel_id = excluded.skins_channel_id,
       youtube_enabled = excluded.youtube_enabled,
       youtube_channel_id = excluded.youtube_channel_id,
       pbe_enabled = excluded.pbe_enabled,
       pbe_channel_id = excluded.pbe_channel_id,
       pbe_role_id = excluded.pbe_role_id,
       wildrift_enabled = excluded.wildrift_enabled,
       wildrift_channel_id = excluded.wildrift_channel_id,
       wildrift_role_id = excluded.wildrift_role_id,
       wildrift_torneios = excluded.wildrift_torneios,
       wrpatch_enabled = excluded.wrpatch_enabled,
       wrpatch_channel_id = excluded.wrpatch_channel_id,
       wrpatch_role_id = excluded.wrpatch_role_id,
       youtube_spotlight = excluded.youtube_spotlight,
       youtube_formato = excluded.youtube_formato,
       spotlight_formato = excluded.spotlight_formato,
       wrcomandos_enabled = excluded.wrcomandos_enabled,
       wrvideos_enabled = excluded.wrvideos_enabled,
       wrvideos_channel_id = excluded.wrvideos_channel_id,
       wrvideos_role_id = excluded.wrvideos_role_id,
       wrskins_enabled = excluded.wrskins_enabled,
       wrskins_channel_id = excluded.wrskins_channel_id,
       wrskins_role_id = excluded.wrskins_role_id,
       wrsocial_enabled = excluded.wrsocial_enabled,
       wrsocial_channel_id = excluded.wrsocial_channel_id,
       wrsocial_role_id = excluded.wrsocial_role_id,
       wrvideos_formato = excluded.wrvideos_formato,
       wrskins_formato = excluded.wrskins_formato,
       patch_formato = excluded.patch_formato,
       patch_arte = excluded.patch_arte,
       patch_detalhes = excluded.patch_detalhes,
       patch_skins = excluded.patch_skins,
       updated_at = datetime('now')`
  )
    .bind(
      guildId,
      config.patch_enabled ? 1 : 0,
      config.patch_channel_id,
      config.news_enabled ? 1 : 0,
      config.news_channel_id,
      config.sale_enabled ? 1 : 0,
      config.sale_channel_id,
      config.skins_enabled ? 1 : 0,
      config.skins_channel_id,
      config.youtube_enabled ? 1 : 0,
      config.youtube_channel_id,
      config.patch_role_id ?? null,
      config.news_role_id ?? null,
      config.sale_role_id ?? null,
      config.skins_role_id ?? null,
      config.youtube_role_id ?? null,
      config.pbe_enabled ? 1 : 0,
      config.pbe_channel_id ?? null,
      config.pbe_role_id ?? null,
      config.wildrift_enabled ? 1 : 0,
      config.wildrift_channel_id ?? null,
      config.wildrift_role_id ?? null,
      Number(config.wildrift_torneios ?? 0) ? 1 : 0,
      config.wrpatch_enabled ? 1 : 0,
      config.wrpatch_channel_id ?? null,
      config.wrpatch_role_id ?? null,
      liga(config.youtube_spotlight),
      config.youtube_formato === "player" ? "player" : "cartao",
      config.spotlight_formato === "player" ? "player" : "cartao",
      Number(config.wrcomandos_enabled ?? 0) ? 1 : 0,
      ...["wrvideos", "wrskins", "wrsocial"].flatMap((a) => [
        config[`${a}_enabled`] ? 1 : 0,
        config[`${a}_channel_id`] ?? null,
        config[`${a}_role_id`] ?? null,
        ...(a === "wrsocial" ? [] : [config[`${a}_formato`] === "player" ? "player" : "cartao"]),
      ]),
      ["completo", "resumido", "compacto"].includes(config.patch_formato) ? config.patch_formato : "completo",
      liga(config.patch_arte),
      liga(config.patch_detalhes),
      liga(config.patch_skins)
    )
    .run();
}

// Os avisos que cada servidor configura no painel: nome, coluna de ligado e
// coluna do canal. Usado pelo painel de uso e pelo "Avisar o dono".
export const AVISOS_DO_PAINEL = [
  ["Patch novo", "patch_enabled", "patch_channel_id"],
  ["Notícias oficiais", "news_enabled", "news_channel_id"],
  ["Skins em promoção", "sale_enabled", "sale_channel_id"],
  ["Skins novas", "skins_enabled", "skins_channel_id"],
  ["Vídeos do YouTube", "youtube_enabled", "youtube_channel_id"],
  ["Spoilers do PBE", "pbe_enabled", "pbe_channel_id"],
  ["Novidades do Wild Rift", "wildrift_enabled", "wildrift_channel_id"],
  ["Patch novo do Wild Rift", "wrpatch_enabled", "wrpatch_channel_id"],
];

// Nomes dos avisos que ainda não estão ligados com canal escolhido.
export function faltaConfigurar(config) {
  return AVISOS_DO_PAINEL.filter(([, ligado, canal]) => !config?.[ligado] || !config?.[canal]).map(([nome]) => nome);
}

// Quando cada servidor recebeu o último "Avisar o dono" (guid -> ISO).
export async function listarAvisosAoDono(env) {
  const { results } = await env.DB.prepare("SELECT key, value FROM bot_state WHERE key LIKE 'aviso\\_dono\\_%' ESCAPE '\\'").all();
  return new Map(results.map((r) => [r.key.slice("aviso_dono_".length), r.value]));
}

// Servidores com um dos avisos novos ligado e canal escolhido. A coluna vem
// deste mapa fixo, nunca de fora (ver regra do topo do arquivo).
const COLUNAS_AVISO = {
  promocoes: ["sale_enabled", "sale_channel_id"],
  skins: ["skins_enabled", "skins_channel_id"],
  youtube: ["youtube_enabled", "youtube_channel_id"],
  pbe: ["pbe_enabled", "pbe_channel_id"],
  wildrift: ["wildrift_enabled", "wildrift_channel_id"],
  wrpatch: ["wrpatch_enabled", "wrpatch_channel_id"],
  wrvideos: ["wrvideos_enabled", "wrvideos_channel_id"],
  wrskins: ["wrskins_enabled", "wrskins_channel_id"],
  // Extra das novidades: sai no mesmo canal delas.
  wrsocial: ["wrsocial_enabled", "wildrift_channel_id"],
};

export async function listarComAvisoLigado(env, aviso) {
  const colunas = COLUNAS_AVISO[aviso];
  if (!colunas) throw new Error(`aviso desconhecido: ${aviso}`);
  const { results } = await env.DB.prepare(
    `SELECT * FROM guild_config WHERE ${colunas[0]} = 1 AND ${colunas[1]} IS NOT NULL`
  ).all();
  return results.map((c) => ({ ...c, canal_do_aviso: c[colunas[1]] }));
}

export async function listarPatchAtivo(env) {
  const { results } = await env.DB.prepare(
    "SELECT * FROM guild_config WHERE patch_enabled = 1"
  ).all();
  return results;
}

export async function listarNoticiasAtiva(env) {
  const { results } = await env.DB.prepare(
    "SELECT * FROM guild_config WHERE news_enabled = 1"
  ).all();
  return results;
}

export async function urlsDeNoticiasPostadas(env, guildId) {
  const { results } = await env.DB.prepare("SELECT url FROM news_posted WHERE guild_id = ?")
    .bind(guildId)
    .all();
  return new Set(results.map((r) => r.url));
}

export async function marcarNoticiaPostada(env, guildId, url) {
  await env.DB.prepare(
    "INSERT OR IGNORE INTO news_posted (guild_id, url, posted_at) VALUES (?, ?, datetime('now'))"
  )
    .bind(guildId, url)
    .run();
}

// Colunas de erro por função. O mapa é fixo aqui no código e `colunasDe`
// recusa chave desconhecida — então o nome de coluna que entra no SQL abaixo
// nunca vem de fora, mantendo a regra do topo do arquivo.
export const COLUNAS_ERRO = {
  patch: { texto: "patch_last_error", quando: "patch_last_error_at" },
  noticias: { texto: "news_last_error", quando: "news_last_error_at" },
  promocoes: { texto: "sale_last_error", quando: "sale_last_error_at" },
  skins: { texto: "skins_last_error", quando: "skins_last_error_at" },
  youtube: { texto: "youtube_last_error", quando: "youtube_last_error_at" },
  pbe: { texto: "pbe_last_error", quando: "pbe_last_error_at" },
  wildrift: { texto: "wildrift_last_error", quando: "wildrift_last_error_at" },
  wrpatch: { texto: "wrpatch_last_error", quando: "wrpatch_last_error_at" },
  wrvideos: { texto: "wrvideos_last_error", quando: "wrvideos_last_error_at" },
  wrskins: { texto: "wrskins_last_error", quando: "wrskins_last_error_at" },
  wrsocial: { texto: "wrsocial_last_error", quando: "wrsocial_last_error_at" },
};

function colunasDe(funcao) {
  const colunas = COLUNAS_ERRO[funcao];
  if (!colunas) throw new Error(`função desconhecida para registro de erro: ${funcao}`);
  return colunas;
}

// Guarda por que o último envio falhou. Sem isto a falha era só um
// console.log e o feed de um servidor podia ficar morto por dias sem
// ninguém saber. A mensagem é cortada porque o corpo de erro da Discord vem
// com o JSON inteiro.
export async function registrarErroEnvio(env, guildId, funcao, mensagem) {
  const { texto, quando } = colunasDe(funcao);
  await env.DB.prepare(
    `INSERT INTO guild_config (guild_id, ${texto}, ${quando})
     VALUES (?, ?, datetime('now'))
     ON CONFLICT(guild_id) DO UPDATE SET
       ${texto} = excluded.${texto},
       ${quando} = excluded.${quando}`
  )
    .bind(guildId, String(mensagem ?? "").slice(0, 300))
    .run();
}

// `soConsulta: true` devolve a consulta pronta, sem rodar — para entrar num
// env.DB.batch junto com outras (a fila de envios limpa vários de uma vez).
export function limparErroEnvio(env, guildId, funcao, { soConsulta = false } = {}) {
  const { texto, quando } = colunasDe(funcao);
  const consulta = env.DB.prepare(
    `UPDATE guild_config SET ${texto} = NULL, ${quando} = NULL WHERE guild_id = ?`
  ).bind(guildId);
  return soConsulta ? consulta : consulta.run();
}

// Upsert e não update: um servidor pode estrear antes de ter salvado
// configuração pelo painel, então a linha pode não existir ainda.
export async function marcarNoticiasSemeadas(env, guildId) {
  await env.DB.prepare(
    `INSERT INTO guild_config (guild_id, news_seeded_at) VALUES (?, datetime('now'))
     ON CONFLICT(guild_id) DO UPDATE SET news_seeded_at = excluded.news_seeded_at`
  )
    .bind(guildId)
    .run();
}

export async function listarTodasConfigs(env) {
  const { results } = await env.DB.prepare("SELECT * FROM guild_config").all();
  return results;
}

// Só incrementa a contagem — em nenhum momento guarda quem executou.
export async function registrarUsoComando(env, guildId, comando) {
  await env.DB.batch([
    env.DB.prepare(
      `INSERT INTO command_usage (guild_id, comando, total, ultimo_uso)
       VALUES (?, ?, 1, datetime('now'))
       ON CONFLICT(guild_id, comando) DO UPDATE SET
         total = total + 1,
         ultimo_uso = datetime('now')`
    ).bind(guildId, comando),
    contarNoDia(env, guildId, comando),
  ]);
}

// Uma linha por servidor/dia/comando (ver migracoes/0015).
function contarNoDia(env, guildId, comando) {
  return env.DB.prepare(
    `INSERT INTO comandos_por_dia (guild_id, dia, comando, total) VALUES (?, ?, ?, 1)
     ON CONFLICT(guild_id, dia, comando) DO UPDATE SET total = total + 1`
  ).bind(guildId, diaBrasil(), comando);
}

// Servidor bateu no limite de comandos por minuto. Devolve quantas vezes
// isso já aconteceu hoje nele (1 = primeira vez no dia, hora de avisar).
export async function registrarLimiteAtingido(env, guildId) {
  await contarNoDia(env, guildId, "__limite").run();
  const linha = await env.DB.prepare(
    "SELECT total FROM comandos_por_dia WHERE guild_id = ? AND dia = ? AND comando = '__limite'"
  )
    .bind(guildId, diaBrasil())
    .first();
  return linha?.total ?? 1;
}

// Uso recente de cada servidor para o painel: comandos de hoje, de ontem
// para cá (≈ 24h) e dos últimos 7 dias, mais as vezes em que bateu no limite.
export async function usoRecentePorServidor(env) {
  const hoje = diaBrasil();
  const ontem = diaBrasil(new Date(Date.now() - 86400000));
  const semana = diaBrasil(new Date(Date.now() - 6 * 86400000));
  const { results } = await env.DB.prepare(
    `SELECT guild_id,
       SUM(CASE WHEN comando <> '__limite' AND comando NOT LIKE 'painel:%' AND dia = ?1 THEN total ELSE 0 END) AS hoje,
       SUM(CASE WHEN comando <> '__limite' AND comando NOT LIKE 'painel:%' AND dia >= ?2 THEN total ELSE 0 END) AS dia24,
       SUM(CASE WHEN comando <> '__limite' AND comando NOT LIKE 'painel:%' THEN total ELSE 0 END) AS semana,
       SUM(CASE WHEN comando = '__limite' AND dia >= ?2 THEN total ELSE 0 END) AS limite24,
       SUM(CASE WHEN comando = '__limite' THEN total ELSE 0 END) AS limiteSemana
     FROM comandos_por_dia WHERE dia >= ?3 GROUP BY guild_id`
  )
    .bind(hoje, ontem, semana)
    .all();
  return new Map(results.map((r) => [r.guild_id, r]));
}

// Comandos por dia (todos os servidores somados) nos últimos 30 dias, para
// o gráfico do painel admin. Ações do painel e o marcador de limite não entram.
export async function comandosPorDia(env, desde = diaBrasil(new Date(Date.now() - 29 * 86400000))) {
  const { results } = await env.DB.prepare(
    `SELECT dia, SUM(total) AS total FROM comandos_por_dia
     WHERE dia >= ? AND comando <> '__limite' AND comando NOT LIKE 'painel:%'
     GROUP BY dia ORDER BY dia`
  )
    .bind(desde)
    .all();
  return results;
}

// Detalhes de cada servidor guardados (ver infoDosServidores em index.js).
export async function pegarInfoServidores(env) {
  const { results } = await env.DB.prepare(
    "SELECT key, value FROM bot_state WHERE key LIKE 'info\\_servidor\\_%' ESCAPE '\\'"
  ).all();
  const mapa = new Map();
  for (const r of results) {
    try {
      mapa.set(r.key.slice("info_servidor_".length), JSON.parse(r.value));
    } catch {}
  }
  return mapa;
}

// O detalhe por dia fica guardado para sempre (é pequeno: servidor ×
// comando × dia), para o filtro "desde o início" do painel. Só o marcador de
// limite, que serve para as últimas 24h, sai depois de 60 dias.
export async function limparComandosPorDia(env) {
  await env.DB.prepare("DELETE FROM comandos_por_dia WHERE comando = '__limite' AND dia < ?")
    .bind(diaBrasil(new Date(Date.now() - 60 * 86400000)))
    .run();
}

// Período escolhido no painel de uso, em dias de Brasília (de e ate inclusos).
export const PERIODOS_DO_PAINEL = {
  hoje: "Hoje",
  ontem: "Ontem",
  mes: "Este mês",
  tudo: "Desde o início",
};
export function periodoDoPainel(chave, hoje = diaBrasil()) {
  const menos = (dia, n) => new Date(Date.parse(`${dia}T12:00:00Z`) - n * 86400000).toISOString().slice(0, 10);
  const k = PERIODOS_DO_PAINEL[chave] ? chave : "mes";
  const faixa = {
    hoje: { de: hoje, ate: hoje },
    ontem: { de: menos(hoje, 1), ate: menos(hoje, 1) },
    mes: { de: `${hoje.slice(0, 7)}-01`, ate: hoje },
    tudo: { de: "2000-01-01", ate: hoje },
  }[k];
  return { chave: k, rotulo: PERIODOS_DO_PAINEL[k], ...faixa, hoje };
}

// Comandos de cada servidor e de cada comando dentro do período. Ações do
// painel e o marcador de limite não entram.
export async function comandosNoPeriodo(env, periodo) {
  const filtro = "comando <> '__limite' AND comando NOT LIKE 'painel:%' AND dia >= ?1 AND dia <= ?2";
  const [porServidor, porComando] = await env.DB.batch([
    env.DB.prepare(`SELECT guild_id, SUM(total) AS total FROM comandos_por_dia WHERE ${filtro} GROUP BY guild_id`).bind(periodo.de, periodo.ate),
    env.DB.prepare(`SELECT comando, SUM(total) AS total FROM comandos_por_dia WHERE ${filtro} GROUP BY comando ORDER BY total DESC`).bind(periodo.de, periodo.ate),
  ]);
  return {
    porServidor: new Map(porServidor.results.map((r) => [r.guild_id, r.total])),
    porComando: porComando.results,
  };
}

export async function listarUsoComandos(env) {
  const { results } = await env.DB.prepare(
    "SELECT guild_id, comando, total, ultimo_uso FROM command_usage ORDER BY total DESC"
  ).all();
  return results;
}

// Os caches de dados do jogo (roster, itens/runas) são guardados com a versão
// do patch na chave; depois de gravar a nova, as antigas não servem mais pra
// nada. O prefixo vem sempre do código (ver regra do topo do arquivo).
export async function limparCacheAntigo(env, prefixo, chaveAtual) {
  await env.DB.prepare("DELETE FROM bot_state WHERE key LIKE ? ESCAPE '\\' AND key != ?")
    .bind(`${prefixo.replace(/_/g, "\\_")}%`, chaveAtual)
    .run();
}

// Builds do OP.GG já buscadas (ver buscarBuild em builds.js).
export async function pegarCacheBuild(env, chave) {
  return env.DB.prepare("SELECT valor, em FROM build_cache WHERE chave = ?").bind(chave).first();
}

export async function salvarCacheBuild(env, chave, valor) {
  await env.DB.prepare(
    `INSERT INTO build_cache (chave, valor, em) VALUES (?, ?, ?)
     ON CONFLICT(chave) DO UPDATE SET valor = excluded.valor, em = excluded.em`
  )
    .bind(chave, valor, new Date().toISOString())
    .run();
}

export async function contarCacheBuild(env) {
  const linha = await env.DB.prepare("SELECT COUNT(*) AS total FROM build_cache WHERE chave LIKE 'build:%'").first();
  return linha?.total ?? 0;
}

// ---------- estatísticas (painel de administração) ----------

// Dia no fuso de Brasília, "2026-10-30": é por ele que tudo é agrupado.
export function diaBrasil(data = new Date()) {
  return new Intl.DateTimeFormat("en-CA", { timeZone: "America/Sao_Paulo" }).format(data);
}

// Uma página vista por uma pessoa (ver migracoes/0013). Pessoa nova ganha
// linha com a origem de chegada; pessoa que já existe só atualiza o último
// dia (e soma um dia se for outro dia). Página repetida no mesmo dia e
// presença repetida são ignoradas — recarregar não conta de novo.
// humano: a página avisou que a pessoa mexeu nela (ver 0018). Uma vez
// marcada, a pessoa continua humana.
export async function registrarVista(env, { hash, caminho, origem, humano = false, rede = null }) {
  const dia = diaBrasil();
  await env.DB.batch([
    env.DB.prepare(
      `INSERT INTO pessoas (hash, primeiro_dia, ultimo_dia, origem, humano, rede) VALUES (?, ?, ?, ?, ?, ?)
       ON CONFLICT(hash) DO UPDATE SET
         dias = dias + (CASE WHEN ultimo_dia < excluded.ultimo_dia THEN 1 ELSE 0 END),
         ultimo_dia = excluded.ultimo_dia,
         humano = MAX(humano, excluded.humano),
         rede = COALESCE(rede, excluded.rede)`
    ).bind(hash, dia, dia, origem, humano ? 1 : 0, rede),
    env.DB.prepare("INSERT OR IGNORE INTO presencas (dia, hash) VALUES (?, ?)").bind(dia, hash),
    env.DB.prepare("INSERT OR IGNORE INTO vistas (dia, hash, caminho) VALUES (?, ?, ?)").bind(dia, hash, caminho),
  ]);
}

// Marca que a pessoa clicou em "Adicionar ao Discord" (convidou) ou entrou
// no painel (entrou). Só vale para quem já foi contado como pessoa de
// verdade — robô que segue o link não tem linha e não soma.
const MARCAS_DE_PESSOA = new Set(["convidou", "entrou"]);
export async function marcarPessoa(env, hash, marca) {
  if (!MARCAS_DE_PESSOA.has(marca)) return;
  await env.DB.prepare(`UPDATE pessoas SET ${marca} = 1 WHERE hash = ?`).bind(hash).run();
}

export async function registrarEvento(env, evento) {
  await env.DB.prepare(
    `INSERT INTO eventos (dia, evento, total) VALUES (?, ?, 1)
     ON CONFLICT(dia, evento) DO UPDATE SET total = total + 1`
  )
    .bind(diaBrasil(), evento)
    .run();
}

export async function registrarBuildPedida(env, campeao, modo) {
  await env.DB.prepare(
    `INSERT INTO builds_pedidas (campeao, modo, total, ultimo) VALUES (?, ?, 1, datetime('now'))
     ON CONFLICT(campeao, modo) DO UPDATE SET total = total + 1, ultimo = datetime('now')`
  )
    .bind(campeao, modo)
    .run();
}

// Último retrato do alcance (servidores e membros somados), para o número
// "ao vivo" da página inicial e das listas de bots.
export async function ultimaMetrica(env) {
  return env.DB.prepare("SELECT dia, servidores, membros FROM metricas_diarias ORDER BY dia DESC LIMIT 1").first();
}

// Total de comandos usados no Discord desde sempre (sem as ações do painel),
// para os números da página inicial.
export async function totalDeComandos(env) {
  const linha = await env.DB.prepare("SELECT SUM(total) AS total FROM command_usage WHERE comando NOT LIKE 'painel:%'").first();
  return linha?.total ?? 0;
}

export async function salvarMetricaDiaria(env, servidores, membros) {
  await env.DB.prepare(
    `INSERT INTO metricas_diarias (dia, servidores, membros) VALUES (?, ?, ?)
     ON CONFLICT(dia) DO UPDATE SET servidores = excluded.servidores, membros = excluded.membros`
  )
    .bind(diaBrasil(), servidores, membros)
    .run();
}

// O código de cada pessoa só vive enquanto ela volta: 90 dias sem aparecer e
// some tudo dela. As tabelas antigas da 0011 (visitantes) também são limpas.
export async function limparVisitantesAntigos(env) {
  const limite = diaBrasil(new Date(Date.now() - 90 * 86400000));
  await env.DB.batch([
    env.DB.prepare("DELETE FROM visitantes WHERE dia < ?").bind(limite),
    env.DB.prepare("DELETE FROM presencas WHERE dia < ?").bind(limite),
    env.DB.prepare("DELETE FROM vistas WHERE dia < ?").bind(limite),
    env.DB.prepare("DELETE FROM pessoas WHERE ultimo_dia < ?").bind(limite),
  ]);
}

// Tudo que o painel de administração mostra, dos últimos 30 dias. "Pessoa"
// conta uma vez no período inteiro, não uma vez por dia.
export async function estatisticasDoSite(env, periodo = null) {
  const dia = (n) => diaBrasil(new Date(Date.now() - n * 86400000));
  // Gráficos: o período, mas nunca menos que os últimos 14 dias (um dia só
  // não forma gráfico).
  const de = periodo?.de ?? dia(29);
  const ate = periodo?.ate ?? diaBrasil();
  const desde = de < dia(13) ? de : dia(13);
  const humano = "hash IN (SELECT hash FROM pessoas WHERE humano = 1)";
  const [porDia, vistasPorDia, totais, paginas, canais, eventos, builds, metricas, robos, redesRobo] = await env.DB.batch([
    // Séries dos gráficos: de "desde" até "ate".
    env.DB.prepare(
      `SELECT p.dia, COUNT(*) AS pessoas, SUM(CASE WHEN pe.primeiro_dia = p.dia THEN 1 ELSE 0 END) AS novas
       FROM presencas p JOIN pessoas pe ON pe.hash = p.hash
       WHERE p.dia BETWEEN ?1 AND ?2 AND pe.humano = 1 GROUP BY p.dia`
    ).bind(desde, ate),
    env.DB.prepare(`SELECT dia, COUNT(*) AS vistas FROM vistas WHERE dia BETWEEN ?1 AND ?2 AND ${humano} GROUP BY dia`).bind(desde, ate),
    // Números do período escolhido (de "de" até "ate").
    env.DB.prepare(
      `SELECT
         (SELECT COUNT(DISTINCT hash) FROM presencas WHERE dia BETWEEN ?1 AND ?2 AND ${humano}) AS pessoas,
         (SELECT COUNT(*) FROM pessoas WHERE primeiro_dia BETWEEN ?1 AND ?2 AND humano = 1) AS novas,
         (SELECT COUNT(*) FROM vistas WHERE dia BETWEEN ?1 AND ?2 AND ${humano}) AS vistas,
         (SELECT COUNT(DISTINCT hash) FROM vistas WHERE dia BETWEEN ?1 AND ?2 AND (caminho LIKE '/build%' OR caminho LIKE '/wild-rift%') AND ${humano}) AS viramBuild,
         (SELECT COUNT(DISTINCT pr.hash) FROM presencas pr JOIN pessoas pe ON pe.hash = pr.hash
           WHERE pr.dia BETWEEN ?1 AND ?2 AND pe.humano = 1 AND pe.convidou = 1) AS convidaram,
         (SELECT COUNT(DISTINCT pr.hash) FROM presencas pr JOIN pessoas pe ON pe.hash = pr.hash
           WHERE pr.dia BETWEEN ?1 AND ?2 AND pe.humano = 1 AND pe.entrou = 1) AS entraram,
         (SELECT MIN(primeiro_dia) FROM pessoas) AS inicio`
    ).bind(de, ate),
    env.DB.prepare(
      `SELECT caminho, COUNT(DISTINCT hash) AS pessoas FROM vistas WHERE dia BETWEEN ?1 AND ?2 AND ${humano}
       GROUP BY caminho ORDER BY pessoas DESC LIMIT 15`
    ).bind(de, ate),
    // Canal = por onde a pessoa chegou na primeira vez (quem chegou no período).
    env.DB.prepare(
      `SELECT origem, COUNT(*) AS pessoas, SUM(convidou) AS convidaram, SUM(entrou) AS entraram,
              SUM(CASE WHEN dias > 1 THEN 1 ELSE 0 END) AS voltaram
       FROM pessoas WHERE primeiro_dia BETWEEN ?1 AND ?2 AND humano = 1 GROUP BY origem ORDER BY pessoas DESC, convidaram DESC LIMIT 20`
    ).bind(de, ate),
    env.DB.prepare("SELECT dia, evento, total FROM eventos WHERE dia BETWEEN ?1 AND ?2").bind(de < desde ? de : desde, ate),
    env.DB.prepare("SELECT campeao, modo, total, ultimo FROM builds_pedidas ORDER BY total DESC LIMIT 12"),
    // Uma linha antes do período, para a variação "desde o começo do período".
    env.DB.prepare(
      `SELECT dia, servidores, membros FROM metricas_diarias
       WHERE dia >= (SELECT COALESCE(MAX(dia), ?1) FROM metricas_diarias WHERE dia < ?1) AND dia <= ?2 ORDER BY dia`
    ).bind(de < desde ? de : desde, ate),
    // Quem abriu páginas sem nunca mexer nelas: provável robô.
    env.DB.prepare(
      `SELECT COUNT(DISTINCT pr.hash) AS total,
              (SELECT COUNT(DISTINCT v.hash) FROM vistas v JOIN pessoas pe ON pe.hash = v.hash
                WHERE v.dia BETWEEN ?1 AND ?2 AND pe.humano = 0 AND (v.caminho LIKE '/build/%' OR v.caminho LIKE '/wild-rift/%')) AS emBuilds
       FROM presencas pr JOIN pessoas pe ON pe.hash = pr.hash WHERE pr.dia BETWEEN ?1 AND ?2 AND pe.humano = 0`
    ).bind(de, ate),
    env.DB.prepare(
      `SELECT COALESCE(pe.rede, 'desconhecida') AS rede, COUNT(DISTINCT pe.hash) AS total
       FROM presencas pr JOIN pessoas pe ON pe.hash = pr.hash
       WHERE pr.dia BETWEEN ?1 AND ?2 AND pe.humano = 0 GROUP BY 1 ORDER BY total DESC LIMIT 6`
    ).bind(de, ate),
  ]);
  return {
    porDia: porDia.results,
    vistasPorDia: vistasPorDia.results,
    totais: totais.results[0] ?? {},
    paginas: paginas.results,
    canais: canais.results,
    eventos: eventos.results,
    builds: builds.results,
    metricas: metricas.results,
    robos: { ...(robos.results[0] ?? {}), redes: redesRobo.results },
    hoje: diaBrasil(),
    desde,
  };
}

export async function pegarEstado(env, chave) {
  const linha = await env.DB.prepare("SELECT value FROM bot_state WHERE key = ?")
    .bind(chave)
    .first();
  return linha?.value ?? null;
}

export async function salvarEstado(env, chave, valor) {
  await env.DB.prepare(
    `INSERT INTO bot_state (key, value) VALUES (?, ?)
     ON CONFLICT(key) DO UPDATE SET value = excluded.value`
  )
    .bind(chave, valor)
    .run();
}

// ---------- instalações (ver migracoes/0017) ----------

export async function criarConvite(env, state, origem) {
  await env.DB.batch([
    env.DB.prepare("INSERT INTO convites (state, origem) VALUES (?, ?)").bind(state, origem),
    env.DB.prepare("DELETE FROM convites WHERE criado < datetime('now', '-2 days')"),
  ]);
}

export async function origemDoConvite(env, state) {
  const linha = await env.DB.prepare("SELECT origem FROM convites WHERE state = ?").bind(state).first();
  return linha?.origem ?? null;
}

// Por onde a pessoa chegou ao site na primeira vez (contador de acessos).
export async function origemDaPessoa(env, hash) {
  const linha = await env.DB.prepare("SELECT origem FROM pessoas WHERE hash = ?").bind(hash).first();
  return linha?.origem ?? null;
}

export async function registrarInstalacao(env, guildId, origem, via) {
  await env.DB.batch([
    env.DB.prepare("INSERT INTO instalacoes (guild_id, origem, via) VALUES (?, ?, ?)").bind(guildId, origem, via),
    env.DB.prepare(
      `INSERT INTO servidores_vistos (guild_id) VALUES (?)
       ON CONFLICT(guild_id) DO UPDATE SET saiu = NULL`
    ).bind(guildId),
  ]);
}

// Compara a lista atual de servidores do bot com a anterior: quem é novo
// (ou voltou) e quem saiu. Na primeira vez só anota todo mundo, sem contar
// ninguém como instalação nova.
export async function sincronizarServidoresVistos(env, idsAtuais, nomes = new Map()) {
  const { results } = await env.DB.prepare("SELECT guild_id, saiu, nome FROM servidores_vistos").all();
  const nomeGuardado = new Map(results.map((r) => [r.guild_id, r.nome]));
  const atuais = new Set(idsAtuais);
  const conhecidos = new Map(results.map((r) => [r.guild_id, r.saiu]));
  const primeiraVez = conhecidos.size === 0;
  const novos = idsAtuais.filter((id) => !conhecidos.has(id) || conhecidos.get(id) !== null);
  const sairam = results.filter((r) => r.saiu === null && !atuais.has(r.guild_id)).map((r) => r.guild_id);

  const consultas = [
    ...novos.map((id) =>
      env.DB.prepare(
        `INSERT INTO servidores_vistos (guild_id) VALUES (?) ON CONFLICT(guild_id) DO UPDATE SET saiu = NULL`
      ).bind(id)
    ),
    ...sairam.map((id) => env.DB.prepare("UPDATE servidores_vistos SET saiu = datetime('now') WHERE guild_id = ?").bind(id)),
    // Nome só é gravado quando muda (ou na primeira vez), para não escrever
    // a cada rodada.
    ...idsAtuais
      .filter((id) => nomes.get(id) && nomes.get(id) !== nomeGuardado.get(id))
      .map((id) => env.DB.prepare("UPDATE servidores_vistos SET nome = ? WHERE guild_id = ?").bind(nomes.get(id), id)),
  ];
  for (let i = 0; i < consultas.length; i += 40) await env.DB.batch(consultas.slice(i, i + 40));
  if (primeiraVez) return { novos: [], sairam: [], primeiraVez };

  // Novo que já passou pelo site nos últimos 2 dias já tem a instalação
  // anotada (com a origem certa); os outros entram como "fora do site".
  let jaAnotados = new Set();
  if (novos.length) {
    const { results: ja } = await env.DB.prepare(
      `SELECT DISTINCT guild_id FROM instalacoes WHERE criado >= datetime('now', '-2 days')
       AND guild_id IN (${novos.map(() => "?").join(",")})`
    )
      .bind(...novos)
      .all();
    jaAnotados = new Set(ja.map((r) => r.guild_id));
  }
  const semOrigem = novos.filter((id) => !jaAnotados.has(id));
  if (semOrigem.length) {
    await env.DB.batch(
      semOrigem.map((id) =>
        env.DB.prepare("INSERT INTO instalacoes (guild_id, origem, via) VALUES (?, 'fora do site', 'detectado')").bind(id)
      )
    );
  }
  return { novos, sairam };
}

// Para o painel admin: instalações e saídas dos últimos 30 dias.
export async function instalacoesRecentes(env, periodo = null) {
  // "criado" e "saiu" estão em UTC; o dia que conta é o de Brasília (-3h).
  const de = periodo?.de ?? diaBrasil(new Date(Date.now() - 29 * 86400000));
  const ate = periodo?.ate ?? diaBrasil();
  const [lista, saidas] = await env.DB.batch([
    env.DB.prepare(
      `SELECT guild_id, origem, via, criado FROM instalacoes
       WHERE date(criado, '-3 hours') BETWEEN ?1 AND ?2 ORDER BY criado DESC LIMIT 200`
    ).bind(de, ate),
    env.DB.prepare(
      `SELECT guild_id, saiu FROM servidores_vistos WHERE saiu IS NOT NULL
       AND date(saiu, '-3 hours') BETWEEN ?1 AND ?2 ORDER BY saiu DESC`
    ).bind(de, ate),
  ]);
  return { lista: lista.results, saidas: saidas.results };
}

// Nome guardado de cada servidor por onde o Ward passou (inclusive os que saíram).
export async function nomesDosServidoresVistos(env) {
  const { results } = await env.DB.prepare("SELECT guild_id, nome FROM servidores_vistos WHERE nome IS NOT NULL").all();
  return new Map(results.map((r) => [r.guild_id, r.nome]));
}

// Quantas vezes clicaram no botão de adicionar no período, e quando começou
// cada contagem (para o painel dizer o que "desde o início" cobre).
export async function contagensDoPeriodo(env, periodo) {
  const [cliques, inicios] = await env.DB.batch([
    env.DB.prepare("SELECT COALESCE(SUM(total), 0) AS total FROM eventos WHERE evento = 'convite' AND dia BETWEEN ?1 AND ?2").bind(periodo.de, periodo.ate),
    env.DB.prepare(
      `SELECT
         (SELECT MIN(dia) FROM metricas_diarias) AS metricas,
         (SELECT MIN(dia) FROM comandos_por_dia) AS comandosPorDia,
         (SELECT MIN(primeiro_dia) FROM pessoas) AS pessoas,
         (SELECT date(MIN(criado), '-3 hours') FROM instalacoes) AS instalacoes`
    ),
  ]);
  return { cliques: cliques.results[0]?.total ?? 0, inicios: inicios.results[0] ?? {} };
}

// ---------- quem mexe nos avisos ----------
const AVISOS_REGISTRADOS = ["patch", "news", "sale", "skins", "youtube", "pbe", "wildrift", "wrpatch", "wrvideos", "wrskins"];

// Layout e ajustes de cada aviso que também entram no registro. "padrao" é o
// valor de quem nunca mexeu; "rotulos" traduz o valor guardado.
const FORMATO_POST = { cartao: "Cartão", player: "Player" };
const AJUSTES_REGISTRADOS = [
  { aviso: "patch", campo: "patch_formato", nome: "Formato do post", padrao: "completo", rotulos: { completo: "Completo", resumido: "Resumido", compacto: "Compacto" } },
  { aviso: "patch", campo: "patch_arte", nome: "Arte do patch e destaques", padrao: 1 },
  { aviso: "patch", campo: "patch_detalhes", nome: "Detalhe de cada mudança", padrao: 1 },
  { aviso: "patch", campo: "patch_skins", nome: "Skins novas no post", padrao: 1 },
  { aviso: "youtube", campo: "youtube_formato", nome: "Formato do post", padrao: "cartao", rotulos: FORMATO_POST },
  { aviso: "skins", campo: "spotlight_formato", nome: "Formato dos vídeos do Spotlight", padrao: "cartao", rotulos: FORMATO_POST },
  { aviso: "skins", campo: "youtube_spotlight", nome: "Vídeos do Spotlight Brasil", padrao: 1 },
  { aviso: "wildrift", campo: "wildrift_torneios", nome: "Torneios de Comunidade", padrao: 0 },
  { aviso: "wildrift", campo: "wrsocial_enabled", nome: "Publicações do YouTube", padrao: 0 },
  { aviso: "wrvideos", campo: "wrvideos_formato", nome: "Formato do post", padrao: "cartao", rotulos: FORMATO_POST },
  { aviso: "wrskins", campo: "wrskins_formato", nome: "Formato do post", padrao: "cartao", rotulos: FORMATO_POST },
  { aviso: "wrcomandos", campo: "wrcomandos_enabled", nome: "/wr-build e /wr-build-aram", padrao: 0 },
];

function valorDoAjuste(a, config) {
  const v = config?.[a.campo] ?? a.padrao;
  if (a.rotulos) return a.rotulos[v] ?? String(v);
  return Number(v) ? "ligado" : "desligado";
}

// Compara a configuração de antes e de depois e diz o que mudou em cada aviso.
export function mudancasDosAvisos(antes = {}, depois = {}) {
  const lista = [];
  for (const c of AVISOS_REGISTRADOS) {
    const era = Boolean(Number(antes[`${c}_enabled`] ?? 0));
    const ficou = Boolean(Number(depois[`${c}_enabled`] ?? 0));
    const canal = depois[`${c}_channel_id`] ?? null;
    if (!era && ficou) lista.push({ aviso: c, acao: "ligou", canal_id: canal });
    else if (era && !ficou) lista.push({ aviso: c, acao: "desligou", canal_id: null });
    else if (era && ficou && (antes[`${c}_channel_id`] ?? null) !== canal) lista.push({ aviso: c, acao: "canal", canal_id: canal });
  }
  for (const a of AJUSTES_REGISTRADOS) {
    const era = valorDoAjuste(a, antes);
    const ficou = valorDoAjuste(a, depois);
    if (era !== ficou) lista.push({ aviso: a.aviso, acao: "ajuste", canal_id: null, detalhe: `${a.nome}: ${era} → ${ficou}` });
  }
  return lista;
}

export async function registrarMudancasAvisos(env, guildId, antes, depois, quem = {}, origem = "site") {
  const lista = mudancasDosAvisos(antes, depois);
  if (!lista.length) return 0;
  await env.DB.batch(
    lista.map((m) =>
      env.DB.prepare(
        "INSERT INTO mudancas_avisos (guild_id, usuario_id, usuario_nome, origem, aviso, acao, canal_id, detalhe) VALUES (?, ?, ?, ?, ?, ?, ?, ?)"
      ).bind(guildId, quem.id ?? null, quem.nome ?? null, origem, m.aviso, m.acao, m.canal_id, m.detalhe ?? null)
    )
  );
  return lista.length;
}

export async function mudancasAvisosNoPeriodo(env, periodo) {
  const { results } = await env.DB.prepare(
    `SELECT guild_id, usuario_id, usuario_nome, origem, aviso, acao, canal_id, detalhe, criado FROM mudancas_avisos
     WHERE date(criado, '-3 hours') BETWEEN ? AND ? ORDER BY criado DESC LIMIT 200`
  )
    .bind(periodo.de, periodo.ate)
    .all();
  return results ?? [];
}

// Wild Rift: mesma ideia do news_seeded_at — na estreia marca o que já existe
// como visto, sem postar o atrasado.
export async function marcarWrPatchSemeado(env, guildId) {
  await env.DB.prepare("UPDATE guild_config SET wrpatch_seeded_at = datetime('now') WHERE guild_id = ?")
    .bind(guildId)
    .run();
}

export async function marcarWildRiftSemeado(env, guildId) {
  await env.DB.prepare("UPDATE guild_config SET wildrift_seeded_at = datetime('now') WHERE guild_id = ?")
    .bind(guildId)
    .run();
}

// Link de convite de cada servidor no site (faixa "Comunidades que usam o
// Ward"), posto à mão pelo dono do bot no painel de uso. Guarda só o código
// do convite (o que vem depois de discord.gg/).
export async function pegarLinksPublicos(env) {
  const { results } = await env.DB.prepare(
    "SELECT key, value FROM bot_state WHERE key LIKE 'link\\_publico\\_%' ESCAPE '\\'"
  ).all();
  return new Map((results ?? []).map((r) => [r.key.slice("link_publico_".length), r.value]));
}

export async function salvarLinkPublico(env, guildId, codigo) {
  if (!codigo) {
    await env.DB.prepare("DELETE FROM bot_state WHERE key = ?").bind(`link_publico_${guildId}`).run();
    return;
  }
  await salvarEstado(env, `link_publico_${guildId}`, codigo);
}
