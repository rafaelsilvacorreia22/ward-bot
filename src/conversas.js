// Conversas privadas do Ward: o que as pessoas respondem no privado do bot e
// o que o Ward manda para elas, para o painel /admin/mensagens.
//
// O Worker não fica conectado ao Discord, então nada chega sozinho: o cron
// consulta aos poucos as conversas que o Ward já abriu. Quem escreve sem
// nunca ter recebido nada do Ward não aparece (o Discord não lista esses
// privados para bots).

import { api, enviarMensagem } from "./discord.js";
import { CORES, texto, galeria, mensagemEmBloco, botaoLink, linhaDeBotoes } from "./visual.js";

const SUPORTE = "https://discord.gg/RcTKhsbpRC";
export const DIAS_GUARDADAS = 180;

// Texto legível de uma mensagem do Discord: o conteúdo, os embeds e as peças
// de texto do formato novo (Components V2), que os avisos do Ward usam.
export function textoDaMensagem(m) {
  const partes = [m.content];
  for (const e of m.embeds ?? []) partes.push(e.title, e.description);
  const andar = (pecas) => {
    for (const p of pecas ?? []) {
      if (p.type === 10) partes.push(p.content);
      andar(p.components);
    }
  };
  andar(m.components);
  for (const f of m.sticker_items ?? []) partes.push(`[figurinha: ${f.name}]`);
  return partes.filter(Boolean).join("\n").slice(0, 6000);
}

function linhaDaMensagem(env, usuarioId, m) {
  const anexos = (m.attachments ?? []).map((a) => ({ nome: a.filename, url: a.url }));
  return env.DB.prepare(
    "INSERT OR IGNORE INTO mensagens_dm (id, usuario_id, do_ward, texto, anexos, em) VALUES (?, ?, ?, ?, ?, ?)"
  ).bind(m.id, usuarioId, m.author?.id === usuarioId ? 0 : 1, textoDaMensagem(m), anexos.length ? JSON.stringify(anexos) : null, m.timestamp);
}

// Manda no privado e guarda no histórico. Devolve a mensagem enviada.
export async function mandarNaConversa(env, usuarioId, corpo) {
  const canal = await api(env, "/users/@me/channels", { method: "POST", body: JSON.stringify({ recipient_id: usuarioId }) });
  const enviada = await enviarMensagem(env, canal.id, corpo);
  const p = canal.recipients?.[0] ?? {};
  // Se só o histórico falhar, a mensagem já saiu: não pode virar "erro ao
  // enviar" (alguém mandaria de novo). A busca seguinte recupera o texto.
  await env.DB.batch([
    env.DB.prepare(
      `INSERT INTO conversas (usuario_id, canal_id, nome, usuario, avatar) VALUES (?1, ?2, ?3, ?4, ?5)
       ON CONFLICT (usuario_id) DO UPDATE SET canal_id = ?2, nome = COALESCE(?3, nome), usuario = COALESCE(?4, usuario),
         avatar = COALESCE(?5, avatar), erro = NULL`
    ).bind(usuarioId, canal.id, p.global_name ?? p.username ?? null, p.username ?? null, p.avatar ?? null),
    linhaDaMensagem(env, usuarioId, enviada),
  ]).catch((err) => console.log(`Enviei para ${usuarioId}, mas não guardei no histórico:`, err.message));
  return enviada;
}

// Busca o que chegou de novo numa conversa.
export async function buscarConversa(env, conversa) {
  const id = conversa.usuario_id;
  const agora = new Date().toISOString();
  try {
    let canal = conversa.canal_id;
    if (!canal) canal = (await api(env, "/users/@me/channels", { method: "POST", body: JSON.stringify({ recipient_id: id }) })).id;
    const novas = await api(env, `/channels/${canal}/messages?limit=100${conversa.ultima_id ? `&after=${conversa.ultima_id}` : ""}`);
    const ultima = novas.reduce((m, n) => (!m || BigInt(n.id) > BigInt(m) ? n.id : m), conversa.ultima_id ?? null);
    const autor = novas.find((n) => n.author?.id === id)?.author;
    await env.DB.batch([
      ...novas.map((m) => linhaDaMensagem(env, id, m)),
      env.DB.prepare(
        `UPDATE conversas SET canal_id = ?2, ultima_id = ?3, verificada_em = ?4, erro = NULL,
           nome = COALESCE(?5, nome), usuario = COALESCE(?6, usuario), avatar = COALESCE(?7, avatar) WHERE usuario_id = ?1`
      ).bind(id, canal, ultima, agora, autor?.global_name ?? autor?.username ?? null, autor?.username ?? null, autor?.avatar ?? null),
    ]);
    return { novas: novas.length };
  } catch (err) {
    await env.DB.prepare("UPDATE conversas SET verificada_em = ?2, erro = ?3 WHERE usuario_id = ?1")
      .bind(id, agora, err.message.slice(0, 300))
      .run();
    return { erro: err.message };
  }
}

// Uma leva do cron: as conversas há mais tempo sem conferir.
export async function buscarRespostas(env, quantas = 6) {
  const { results } = await env.DB.prepare("SELECT * FROM conversas ORDER BY verificada_em IS NOT NULL, verificada_em LIMIT ?").bind(quantas).all();
  const feitas = await Promise.all(results.map((c) => buscarConversa(env, c)));
  return { conferidas: feitas.length, novas: feitas.reduce((s, f) => s + (f.novas ?? 0), 0), erros: feitas.filter((f) => f.erro).length };
}

export async function limparConversasAntigas(env) {
  const corte = new Date(Date.now() - DIAS_GUARDADAS * 86400000).toISOString();
  await env.DB.prepare("DELETE FROM mensagens_dm WHERE em < ?").bind(corte).run();
}

export async function listarConversas(env) {
  const { results } = await env.DB.prepare(
    `SELECT c.*,
       (SELECT COUNT(*) FROM mensagens_dm m WHERE m.usuario_id = c.usuario_id AND m.do_ward = 0 AND (c.lida_ate IS NULL OR m.id > c.lida_ate)) AS nao_lidas,
       (SELECT COUNT(*) FROM mensagens_dm m WHERE m.usuario_id = c.usuario_id AND m.do_ward = 0) AS respostas,
       u.texto AS ultimo_texto, u.em AS ultima_em, u.do_ward AS ultima_do_ward
     FROM conversas c LEFT JOIN mensagens_dm u
       ON u.id = (SELECT MAX(id) FROM mensagens_dm m WHERE m.usuario_id = c.usuario_id)
     ORDER BY nao_lidas > 0 DESC, u.em DESC`
  ).all();
  return results;
}

export async function contarNaoLidas(env) {
  const r = await env.DB.prepare(
    `SELECT COUNT(*) AS n FROM mensagens_dm m JOIN conversas c ON c.usuario_id = m.usuario_id
     WHERE m.do_ward = 0 AND (c.lida_ate IS NULL OR m.id > c.lida_ate)`
  ).first();
  return r?.n ?? 0;
}

export async function pegarConversa(env, usuarioId) {
  return env.DB.prepare("SELECT * FROM conversas WHERE usuario_id = ?").bind(usuarioId).first();
}

// Histórico da conversa, do mais antigo para o mais novo. Marca como lida, a
// não ser que a página esteja em segundo plano (ninguém leu ainda).
export async function abrirConversa(env, usuarioId, marcarLida = true) {
  const { results } = await env.DB.prepare("SELECT * FROM mensagens_dm WHERE usuario_id = ? ORDER BY id DESC LIMIT 200").bind(usuarioId).all();
  if (results.length && marcarLida) await env.DB.prepare("UPDATE conversas SET lida_ate = ? WHERE usuario_id = ?").bind(results[0].id, usuarioId).run();
  return results.reverse();
}

// ---- mensagem única para os donos de servidor ----

const juntarNomes = (nomes) => {
  const n = nomes.map((x) => `**${String(x).replace(/([\\*_`~|[\]<>])/g, "\\$1")}**`);
  return n.length > 1 ? `${n.slice(0, -1).join(", ")} e ${n[n.length - 1]}` : n[0];
};

export const CAMPANHAS = {
  "natal-2026": (servidores) =>
    mensagemEmBloco(CORES.noticia, [
      galeria([{ url: "https://wardbot.com.br/anuncios/feliz-natal-2026.png" }]),
      texto(
        [
          "## 🎄 Feliz Natal e um ótimo ano novo!",
          "Oi! Aqui é o Ward 👋",
          "",
          `Obrigado pela parceria e por ter o Ward no ${juntarNomes(servidores)}. Ter a sua comunidade com a gente faz toda a diferença.`,
          "",
          "Os próximos anos vão ser de muitas melhorias e de novas ferramentas para o seu servidor.",
          "",
          "Quero te convidar para o nosso **servidor de suporte**: lá você fica sabendo das novidades primeiro.",
          "",
          "Boas festas para você e para toda a sua comunidade! 💙",
        ].join("\n")
      ),
      linhaDeBotoes({ ...botaoLink("Entrar no servidor de suporte", SUPORTE), emoji: { name: "💬" } }),
    ]),
};

// Manda uma leva. Cada linha é reservada ("enviando") antes do envio e nunca
// volta para a fila sozinha: na dúvida, melhor faltar do que mandar duas vezes.
export async function enviarParaDonos(env, quantas = 5) {
  const { results } = await env.DB.prepare(
    `UPDATE envios_donos SET status = 'enviando', em = ?1
     WHERE (campanha, usuario_id) IN (SELECT campanha, usuario_id FROM envios_donos WHERE status = 'pendente' LIMIT ?2)
     RETURNING *`
  )
    .bind(new Date().toISOString(), quantas)
    .all();
  let enviadas = 0;
  for (const e of results) {
    let status = "enviada", erro = null;
    try {
      await mandarNaConversa(env, e.usuario_id, CAMPANHAS[e.campanha](JSON.parse(e.servidores)));
      enviadas++;
    } catch (err) {
      status = "falhou";
      erro = err.message.slice(0, 300);
    }
    await env.DB.prepare("UPDATE envios_donos SET status = ?, erro = ?, em = ? WHERE campanha = ? AND usuario_id = ?")
      .bind(status, erro, new Date().toISOString(), e.campanha, e.usuario_id)
      .run();
  }
  return { tentadas: results.length, enviadas };
}
