// Número de jogadores na inicial, instalações no painel e páginas do convite.
import { test } from "node:test";
import assert from "node:assert/strict";
import { numeroDeJogadores, landing, paginaUso, paginaConviteObrigado, paginaConviteCancelado } from "../src/paginas.js";
import { mensagemPromocoes } from "../src/avisos.js";

test("número de jogadores arredonda para baixo", () => {
  assert.deepEqual([850, 1234, 9999, 36116, 1250000, 2300000].map(numeroDeJogadores), [
    "850", "1,2 mil", "9,9 mil", "36 mil", "1,2 milhão", "2,3 milhões",
  ]);
});

test("inicial mostra os números e as comunidades", () => {
  const html = landing("1", {
    alcance: { membros: 36116, servidores: 16 },
    comandos: 210,
    comunidades: [{ id: "421363688486731786", nome: "League of Legends Brasil", icone: "abc", membros: 33000 }],
  });
  assert.match(html, /<strong>16<\/strong>\s*<span class="numero-titulo">Servidores ativos/);
  assert.match(html, /<strong>36\.116<\/strong>/);
  assert.match(html, /<strong>210<\/strong>/);
  assert.match(html, /League of Legends Brasil/);
  assert.match(html, /cdn\.discordapp\.com\/icons\/421363688486731786\/abc\.png/);
  assert.doesNotMatch(landing("1", {}), /Servidores ativos/);
});

test("painel mostra instalações por origem e saídas", () => {
  const html = paginaUso([{ id: "10000000000000001", name: "Novo Server", approximate_member_count: 9 }], [], [], {
    instalacoes: {
      lista: [
        { guild_id: "10000000000000001", origem: "topgg", via: "site", criado: "2026-12-01 10:00:00" },
        { guild_id: "10000000000000002", origem: "fora do site", via: "detectado", criado: "2026-11-30 10:00:00" },
      ],
      saidas: [{ guild_id: "3", saiu: "2026-11-30 12:00:00" }],
    },
  });
  assert.match(html, /<h2>Instalações<\/h2>/);
  assert.match(html, /<strong>2<\/strong> entradas/);
  assert.match(html, /<strong>1<\/strong> saída\b/);
  assert.match(html, /Novo Server/);
  assert.match(html, /topgg/);
});

test("páginas do convite", () => {
  assert.match(paginaConviteObrigado("123456789012345678"), /href="\/dashboard\/123456789012345678"/);
  assert.match(paginaConviteCancelado(), /href="\/convidar"/);
});

test("post de promoções não cita o OP.GG", () => {
  assert.doesNotMatch(JSON.stringify(mensagemPromocoes([{ nome: "A", skinId: 1001, arquivoCampeao: "Ahri", preco: 1, precoCheio: 2, desconto: 50, termina: "2026-12-06T00:00:00Z" }])), /OP\.?GG/i);
});

test("comunidade sem ícone mostra as iniciais do nome", async () => {
  const { secaoNumeros } = await import("../src/paginas.js");
  const html = secaoNumeros({ alcance: { servidores: 2, membros: 2000 }, comunidades: [{ id: "1", nome: "Gamepass Brasil 🇧🇷", icone: null, membros: 1900 }] });
  assert.match(html, /<span class="comunidade-sigla"[^>]*>GB<\/span>/);
  assert.match(html, /aria-label="Gamepass Brasil/, "nome continua acessível");
  assert.doesNotMatch(html, /membros<\/small>/, "não mostra a quantidade de membros");
});

test("poucas comunidades ficam paradas e sem repetir; muitas rolam", async () => {
  const { secaoNumeros } = await import("../src/paginas.js");
  const servidores = (n) => Array.from({ length: n }, (_, i) => ({ id: String(i), nome: `Servidor ${i}`, icone: "x", membros: 500 }));
  const poucos = secaoNumeros({ alcance: { servidores: 4, membros: 2000 }, comunidades: servidores(4) });
  assert.match(poucos, /comunidades-fixas/);
  assert.doesNotMatch(poucos, /faixa-rolante/);
  assert.equal((poucos.match(/alt="Servidor 0"/g) ?? []).length, 1, "cada servidor aparece uma vez");
  const muitos = secaoNumeros({ alcance: { servidores: 16, membros: 2000 }, comunidades: servidores(16) });
  assert.match(muitos, /faixa-rolante/);
  assert.equal((muitos.match(/class="comunidade"/g) ?? []).length, 24, "12 servidores + a cópia do loop");
});

test("página quem somos tem o cartão do criador", async () => {
  const { paginaQuemSomos } = await import("../src/paginas.js");
  const html = paginaQuemSomos();
  assert.match(html, /<h1[^>]*>Quem somos<\/h1>/);
  assert.match(html, /src="\/criador\.webp"/);
  assert.match(html, /Sem vínculo com a Riot/);
  assert.match(html, /href="https:\/\/discord\.gg\/RcTKhsbpRC"/);
});

test("painel mostra os prováveis robôs à parte", () => {
  const html = paginaUso([], [], [], {
    estatisticas: {
      totais: { pessoas7: 3, pessoas30: 5 },
      robos: { total: 50, semana: 28, emBuilds: 49, redes: [{ rede: "Rede <X>", total: 40 }] },
      porDia: [], vistasPorDia: [], paginas: [], canais: [], eventos: [], builds: [], metricas: [], hoje: "2026-12-03",
    },
  });
  assert.match(html, /<h2>Prováveis robôs<\/h2>/);
  assert.match(html, /50 robôs fora da conta/);
  assert.match(html, /Rede &lt;X&gt;/);
});

test("painel de uso mostra Spoilers em todos, ligado ou não", () => {
  const servidores = [
    { id: "10000000000000001", name: "Com Spoilers", approximate_member_count: 10 },
    { id: "10000000000000002", name: "Sem Spoilers", approximate_member_count: 10 },
  ];
  const configs = [
    { guild_id: "10000000000000001", pbe_enabled: 1, pbe_channel_id: "1" },
    { guild_id: "10000000000000002", pbe_enabled: 0, pbe_channel_id: null },
  ];
  const html = paginaUso(servidores, configs, [], {});
  assert.equal((html.match(/✓ Spoilers/g) ?? []).length, 1);
  assert.equal((html.match(/– Spoilers/g) ?? []).length, 1);
});

test("painel de uso: servidores com sinais vão para o fim e os do dono não são marcados", () => {
  const recente = new Date(Date.now() - 86400000).toISOString();
  const antigo = new Date(Date.now() - 400 * 86400000).toISOString();
  const servidores = [
    { id: "1", name: "Pequeno", approximate_member_count: 2 },
    { id: "2", name: "Grande", approximate_member_count: 500 },
    { id: "3", name: "Meu suporte", approximate_member_count: 2 },
  ];
  const info = new Map([
    ["1", { membros: 2, criado: antigo, dono: { id: "9", criado: antigo } }],
    ["2", { membros: 500, criado: antigo, dono: { id: "8", criado: antigo } }],
    ["3", { membros: 2, criado: recente, dono: { id: "7", criado: antigo } }],
  ]);
  const html = paginaUso(servidores, [], [], { infoServidores: info, donoId: "7" });
  const pos = (n) => html.indexOf(`id="s${n}"`);
  assert.ok(pos("2") < pos("1"), "grande antes do marcado");
  assert.ok(pos("3") < pos("1"), "servidor do dono não fica no fim");
  assert.ok(!html.slice(pos("3"), pos("1")).includes("Vale olhar"));
});
