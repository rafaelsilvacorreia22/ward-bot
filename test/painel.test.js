// Painel de uso (/admin/uso): tem que abrir mesmo sem dado nenhum, e mostrar
// o dono e os sinais de servidor suspeito quando houver.
import { test } from "node:test";
import assert from "node:assert/strict";
import { paginaUso } from "../src/paginas.js";

test("abre sem estatísticas, sem servidores e sem detalhes", () => {
  const html = paginaUso([], [], [], {});
  assert.match(html, /Painel do Ward/);
  assert.match(html, /Não consegui carregar as estatísticas/);
});

test("servidor suspeito vai para o fim, com o perfil do dono e sem convite", () => {
  const recente = new Date(Date.now() - 2 * 86400000).toISOString();
  const servidores = [
    { id: "100000000000000001", name: "Grande", approximate_member_count: 500 },
    { id: "100000000000000002", name: "Suspeito <b>", approximate_member_count: 2 },
  ];
  const info = new Map([
    ["100000000000000002", { criado: recente, online: 0, membros: 2, dono: { id: "200000000000000000", usuario: "novo", nome: "Novo", criado: recente } }],
  ]);
  const html = paginaUso(servidores, [], [], { infoServidores: info });
  assert.ok(html.indexOf("Grande") < html.indexOf("Suspeito"), "suspeito no fim");
  assert.match(html, /Suspeito &lt;b&gt;/, "nome do servidor escapado");
  assert.match(html, /discord\.com\/users\/200000000000000000/);
  assert.match(html, /servidor criado há menos de 7 dias/);
  assert.match(html, /sem convite público/);
});

test("servidor com endereço público ganha o botão de entrar", () => {
  const html = paginaUso([{ id: "100000000000000003", name: "Aberto", approximate_member_count: 50 }], [], [], {
    infoServidores: new Map([["100000000000000003", { convite: "aberto", membros: 50, online: 10, dono: { id: "3" } }]]),
  });
  assert.match(html, /discord\.gg\/aberto/);
});

test("formulário do servidor salva sozinho, sem depender do botão Salvar", async () => {
  const { formularioConfig } = await import("../src/paginas.js");
  const html = formularioConfig({ id: "100000000000000009", name: "X" }, { guild_id: "1" }, [], false, null, [], []);
  assert.match(html, /"X-Autosave": "1"/);
  assert.match(html, /addEventListener\("change"/);
  assert.match(html, /id="toast-salvo"/);
  // continua funcionando sem JavaScript
  assert.match(html, /<button class="botao" type="submit">Salvar<\/button>/);
});

test("painel de uso: ranking de comandos e hora das instalações", async () => {
  const { paginaUso } = await import("../src/paginas.js");
  const servidores = [
    { id: "1", name: "Pouco Uso", approximate_member_count: 50 },
    { id: "2", name: "Muito Uso", approximate_member_count: 80 },
  ];
  const html = paginaUso(servidores, [], [], {
    usoRecente: new Map([
      ["1", { guild_id: "1", hoje: 0, semana: 3 }],
      ["2", { guild_id: "2", hoje: 4, semana: 40 }],
    ]),
    instalacoes: { lista: [{ guild_id: "2", origem: "site", criado: "2026-12-09 22:45:04" }], saidas: [] },
  });
  assert.ok(html.includes("Quem mais usa os comandos"));
  const ranking = html.slice(html.indexOf("Quem mais usa os comandos"));
  assert.ok(ranking.indexOf("Muito Uso") < ranking.indexOf("Pouco Uso"), "o que mais usa vem primeiro");
  assert.ok(html.includes("09/12 · 19:45"), "hora de Brasília na instalação");
});

test("painel de uso: filtro de período muda os números e marca o botão", async () => {
  const { paginaUso } = await import("../src/paginas.js");
  const { periodoDoPainel } = await import("../src/db.js");
  const hoje = "2026-12-09";
  assert.deepEqual(
    ["hoje", "ontem", "mes", "tudo", "qualquer"].map((k) => { const p = periodoDoPainel(k, hoje); return [p.chave, p.de, p.ate]; }),
    [["hoje", hoje, hoje], ["ontem", "2026-12-08", "2026-12-08"], ["mes", "2026-12-01", hoje], ["tudo", "2000-01-01", hoje], ["mes", "2026-12-01", hoje]]
  );
  const servidores = [{ id: "1", name: "A", approximate_member_count: 10 }];
  const base = {
    estatisticas: { hoje, totais: { pessoas: 5, novas: 2, convidaram: 1 }, porDia: [], metricas: [], canais: [], robos: {} },
    serieComandos: [{ dia: "2026-12-08", total: 3 }, { dia: hoje, total: 7 }],
    comandosPeriodo: { porServidor: new Map([["1", 7]]), porComando: [{ comando: "build", total: 7 }] },
  };
  const deHoje = paginaUso(servidores, [], [], { ...base, periodo: periodoDoPainel("hoje", hoje) });
  assert.ok(deHoje.includes('href="/admin/uso?periodo=hoje" class="ativo"'));
  assert.ok(deHoje.includes("Comandos · hoje"));
  assert.ok(deHoje.includes("vs. ontem"));
  const tudo = paginaUso(servidores, [], [{ guild_id: "1", comando: "build", total: 40 }], { ...base, periodo: periodoDoPainel("tudo", hoje) });
  assert.ok(tudo.includes("Comandos · desde o início"));
  assert.ok(tudo.includes(">40<") || tudo.includes("40"), "desde o início usa o total geral");
});

test("quem mexeu nos avisos: diferença e cartão", async () => {
  const { mudancasDosAvisos } = await import("../src/db.js");
  const { cartaoMudancasAvisos } = await import("../src/paginas.js");
  const m = mudancasDosAvisos(
    { patch_enabled: 0, news_enabled: 1, news_channel_id: "1", sale_enabled: 1, sale_channel_id: "2" },
    { patch_enabled: 1, patch_channel_id: "9", news_enabled: 0, sale_enabled: 1, sale_channel_id: "3", pbe_enabled: 0 }
  );
  assert.deepEqual(m, [
    { aviso: "patch", acao: "ligou", canal_id: "9" },
    { aviso: "news", acao: "desligou", canal_id: null },
    { aviso: "sale", acao: "canal", canal_id: "3" },
  ]);
  const html = cartaoMudancasAvisos(
    [{ guild_id: "5", usuario_id: "7", usuario_nome: "fulano", origem: "discord", aviso: "pbe", acao: "ligou", criado: "2026-12-10 03:15:00" }],
    [{ id: "5", name: "Meu Servidor" }],
    { rotulo: "Hoje" }
  );
  assert.match(html, /Meu Servidor/);
  assert.match(html, /fulano/);
  assert.match(html, /Ligou <strong>Spoilers<\/strong>/);
  assert.match(html, /10\/12 · 00:15/);
  assert.match(html, /pelo \/avisos/);
});

test("Spotlight fica no cartão de Skins novas, com formato próprio", async () => {
  const { formularioConfig } = await import("../src/paginas.js");
  const html = formularioConfig({ id: "100000000000000009", name: "X" }, { guild_id: "1", spotlight_formato: "player", youtube_formato: "cartao" }, [], false, null, [], []);
  const skins = html.slice(html.indexOf("<h2>Skins novas</h2>"), html.indexOf("<h2>Vídeos do YouTube</h2>"));
  assert.match(skins, /name="youtube_spotlight"/);
  assert.match(skins, /name="spotlight_formato" value="player" checked/);
  const videos = html.slice(html.indexOf("<h2>Vídeos do YouTube</h2>"));
  assert.doesNotMatch(videos, /name="youtube_spotlight"/);
  assert.match(videos, /name="youtube_formato" value="cartao" checked/);
});

test("quem mexeu nos avisos: mudança de layout entra no registro e no cartão", async () => {
  const { mudancasDosAvisos } = await import("../src/db.js");
  const { cartaoMudancasAvisos } = await import("../src/paginas.js");
  const m = mudancasDosAvisos(
    { youtube_formato: "cartao", patch_formato: "completo", patch_arte: 1, spotlight_formato: "cartao", wildrift_torneios: 0 },
    { youtube_formato: "player", patch_formato: "resumido", patch_arte: 0, spotlight_formato: "cartao", wildrift_torneios: 0 }
  );
  assert.deepEqual(m, [
    { aviso: "patch", acao: "ajuste", canal_id: null, detalhe: "Formato do post: Completo → Resumido" },
    { aviso: "patch", acao: "ajuste", canal_id: null, detalhe: "Arte do patch e destaques: ligado → desligado" },
    { aviso: "youtube", acao: "ajuste", canal_id: null, detalhe: "Formato do post: Cartão → Player" },
  ]);
  // Quem nunca mexeu não vira mudança só porque o campo veio vazio.
  assert.deepEqual(mudancasDosAvisos({}, { youtube_formato: "cartao", patch_arte: 1 }), []);
  const html = cartaoMudancasAvisos(
    [{ guild_id: "5", usuario_id: "7", usuario_nome: "fulano", origem: "site", aviso: "youtube", acao: "ajuste", detalhe: "Formato do post: Cartão → Player", criado: "2026-12-10 03:15:00" }],
    [{ id: "5", name: "Meu Servidor" }],
    { rotulo: "Hoje" }
  );
  assert.match(html, /Mudou o layout de <strong>Vídeos<\/strong>/);
  assert.match(html, /Cartão → Player/);
  assert.match(html, /1<\/strong> mudança de layout/);
});
