// Wild Rift completo: leitura das builds, comandos por servidor e os avisos de
// vídeos, skins e novidades.
import { test } from "node:test";
import assert from "node:assert/strict";
import fs from "node:fs";
import { lerBuildNormal, lerBuildAram, juntarElenco, chaveDoCampeao, atualizarProximaBuild } from "../src/wrbuilds.js";
import { DEFINICOES_WR, COMANDOS_WR, ASSINATURA_WR, embedBuildWR, embedAramWR, aplicarComandosWR } from "../src/wrcomandos.js";
import { NOMES_WR, ICONES_WR } from "../src/wrnomes.js";
import { lerFeed, lerPublicacoes, lerPaginaDeVideos, quandoFoi, ehRecente, mensagemNovidadeWR, mensagemSkinWR, nomeDaSkin } from "../src/wrredes.js";
import { ehNotaDeAtualizacao } from "../src/noticias.js";
import { DEFINICOES } from "../src/comandos.js";
import { formularioConfig } from "../src/paginas.js";
import { mudancasDosAvisos, salvarConfig } from "../src/db.js";
import { temWildRiftCompleto, WR_LIBERADO } from "../src/regras.js";

const exemplo = (n) => fs.readFileSync(new URL(`./exemplos/${n}`, import.meta.url), "utf8");
const normal = lerBuildNormal(exemplo("wr-meta-pantheon.html"));
const aram = lerBuildAram(exemplo("wr-tools-ashe.html"));

test("lê a build de cada rota, com números, runas e as 15 habilidades", () => {
  assert.equal(normal.patch, "7.3i");
  assert.deepEqual(normal.rotas.map((r) => r.rota).sort(), ["JUNGLE", "MIDDLE", "TOP"]);
  const selva = normal.rotas[0];
  assert.equal(selva.rota, "JUNGLE", "a mais jogada vem primeiro");
  assert.equal(selva.vitoria, 50.85);
  assert.equal(selva.final.length, 6);
  assert.equal(selva.runas[0], "Empowerment");
  assert.equal(selva.sequencia.length, 15);
  assert.deepEqual(selva.ordem, ["Q", "W", "E"]);
});

test("lê a build do ARAM e do AAA ARAM", () => {
  assert.equal(aram.itens[0], "Kraken Slayer");
  assert.equal(aram.runas[0], "Lethal Tempo");
  assert.equal(aram.aaa.length, 5);
});

test("página sem build (ou site mudado) devolve null, nunca build pela metade", () => {
  for (const html of ["", "<html>erro 503</html>", '<div id="root"></div>']) {
    assert.equal(lerBuildNormal(html), null);
    assert.equal(lerBuildAram(html), null);
  }
});

test("site fora do ar não apaga a build guardada", async () => {
  const gravado = [];
  const env = { DB: { prepare: (sql) => ({ first: async () => ({ campeao: "ahri", url_normal: "https://wr-meta.com/1", url_aram: "https://wildrifttools.com/1" }), bind: (...v) => ({ run: async () => gravado.push([sql, v]) }) }) } };
  const antes = globalThis.fetch;
  globalThis.fetch = async () => new Response("fora", { status: 503 });
  try {
    const r = await atualizarProximaBuild(env);
    assert.equal(r.erros.length, 2);
  } finally {
    globalThis.fetch = antes;
  }
  assert.match(gravado[0][0], /COALESCE\(\?, normal\)/);
  assert.deepEqual(gravado[0][1], [null, null, "ahri"]);
});

test("elenco junta os dois sites e os nomes tortos", () => {
  const mapa = ["veigar", "nunu-willump", "norra"].map((c) => `https://wildrifttools.com/champions/${c}/`).join(" ");
  const inicial = "https://wr-meta.com/9-vejgar.html https://wr-meta.com/8-nunu-amp-willump.html https://wr-meta.com/7-azir.html";
  const lol = [{ nome: "Veigar", arquivoImagem: "Veigar" }, { nome: "Nunu & Willump", arquivoImagem: "Nunu" }, { nome: "Azir", arquivoImagem: "Azir" }];
  const e = juntarElenco(mapa, inicial, lol);
  assert.deepEqual(e.map((c) => c.nome), ["Veigar", "Nunu & Willump", "Norra"]);
  assert.ok(e[0].urlNormal && e[1].urlNormal);
  assert.equal(chaveDoCampeao("Kai'Sa"), "kaisa");
});

const conferirEmbed = (e) => {
  const total = JSON.stringify(e).length;
  assert.ok(total < 6000, `embed grande demais: ${total}`);
  for (const f of e.fields) assert.ok(f.value && f.value.length <= 1024, f.name);
};

test("respostas saem em português, com habilidades numeradas e a fonte", () => {
  const todosIcones = new Map(Object.values(NOMES_WR).filter(([, i]) => i).map(([, i]) => [i, "1234567890123456789"]));
  const linha = { nome: "Pantheon", arquivo: "Pantheon", url_normal: "https://wr-meta.com/1", normal };
  const e = embedBuildWR({ linha, rota: "MIDDLE", emojis: todosIcones, versao: "16.1.1" });
  conferirEmbed(e);
  assert.match(e.title, /Wild Rift/);
  assert.match(e.title, /Meio/);
  assert.match(JSON.stringify(e.fields), /Maximizar \*\*[123] > [123] > [123]\*\*/);
  assert.match(e.footer.text, /WR-META/);
  const a = embedAramWR({ linha: { nome: "Ashe", arquivo: null, aram }, emojis: null, versao: null });
  conferirEmbed(a);
  assert.match(JSON.stringify(a), /Mata-Cráquens/);
  assert.equal(a.thumbnail, undefined);
});

test("comandos do Wild Rift não são globais nem batem com os do LoL", () => {
  const globais = new Set(DEFINICOES.map((d) => d.name));
  for (const d of DEFINICOES_WR) {
    assert.ok(!globais.has(d.name));
    assert.ok(COMANDOS_WR[d.name]?.autocompletar);
    assert.ok(d.description.length <= 100);
  }
  for (const i of ICONES_WR) assert.ok(i.length <= 32 && fs.existsSync(new URL(`../public/wr/${i}.png`, import.meta.url)), i);
});

test("ligar registra só naquele servidor; desligar tira", async () => {
  const pedidos = [];
  const estado = [];
  const env = { DISCORD_TOKEN: "x", DISCORD_CLIENT_ID: "99", DB: { prepare: () => ({ bind: (...v) => ({ run: async () => estado.push(v) }) }) } };
  const antes = globalThis.fetch;
  globalThis.fetch = async (url, o) => (pedidos.push([String(url), o.method, JSON.parse(o.body)]), new Response("[]", { status: 200 }));
  try {
    await aplicarComandosWR(env, "5", true);
    await aplicarComandosWR(env, "5", false);
    globalThis.fetch = async () => new Response('{"code":50001}', { status: 403 });
    await assert.rejects(aplicarComandosWR(env, "5", true));
  } finally {
    globalThis.fetch = antes;
  }
  assert.match(pedidos[0][0], /applications\/99\/guilds\/5\/commands$/);
  assert.equal(pedidos[0][2].length, 2);
  assert.deepEqual(pedidos[1][2], []);
  assert.deepEqual(estado, [[ASSINATURA_WR, "5"], [null, "5"], [`recusado:${ASSINATURA_WR}`, "5"]]);
});

test("feed separa Shorts de vídeos", () => {
  const entrada = (id, tipo) => `<entry><yt:videoId>${id}</yt:videoId><title>A &amp; B</title><link rel="alternate" href="https://www.youtube.com/${tipo}${id}"/><published>2026-12-22T15:00:23+00:00</published></entry>`;
  const v = lerFeed(`<feed><title>canal</title>${entrada("aaaaaaaaaaa", "shorts/")}${entrada("bbbbbbbbbbb", "watch?v=")}</feed>`);
  assert.deepEqual(v.map((x) => x.short), [true, false]);
  assert.equal(v[0].titulo, "A & B");
});

test("só o que é recente vira aviso; sem data conhecida, não", () => {
  const agora = Date.parse("2026-12-23T12:00:00Z");
  const dias = (t) => (agora - quandoFoi(t, agora)) / 86400000;
  assert.equal(dias("há 4 dias"), 4);
  assert.equal(dias("há 2 sem."), 14);
  assert.equal(dias("há 1 mês"), 30);
  assert.equal(dias("3 hours ago"), 0.125);
  assert.ok(dias("há 5 minutos") < 0.01);
  assert.ok(ehRecente({ publicado: quandoFoi("há 2 dias", agora) }, agora));
  assert.ok(!ehRecente({ publicado: quandoFoi("há 4 dias", agora) }, agora));
  assert.ok(!ehRecente({ publicado: NaN }, agora));
});

test("página de vídeos: pega id, título e data", () => {
  const html = 'x"richItemRenderer":{"content":{"lockupViewModel":{"title":{"content":"Prévia \\"8.0\\""},"meta":{"content":"há 7 dias"},"videoId":"ccccccccccc"}';
  const [v] = lerPaginaDeVideos(html);
  assert.equal(v.titulo, 'Prévia "8.0"');
  assert.ok(Number.isFinite(v.publicado));
});

test("publicações: texto, imagens grandes, e enquete sem imagem fica de fora", () => {
  const post = (id, anexo) => ({ backstagePostRenderer: { postId: id, contentText: { runs: [{ text: "Chaves { e aspas \" @everyone" }] }, publishedTimeText: { runs: [{ text: "há 1 dia" }] }, backstageAttachment: anexo } });
  const img = { image: { thumbnails: [{ url: "https://yt3.ggpht.com/a=s100" }, { url: "https://yt3.ggpht.com/abc=s1080-c-fcrop64=1,00ff-nd" }] } };
  const html = `lixo ${JSON.stringify([post("P1", { postMultiImageRenderer: { images: [{ backstageImageRenderer: img }, { backstageImageRenderer: img }] } }), post("P2", { pollRenderer: {} }), post("P3", { backstageImageRenderer: img })])}`;
  const p = lerPublicacoes(html);
  assert.deepEqual(p.map((x) => [x.id, x.imagens.length]), [["P1", 2], ["P3", 1]]);
  assert.equal(p[0].imagens[0], "https://yt3.ggpht.com/abc=s1200");
  const m = JSON.stringify(mensagemNovidadeWR({ ...p[0], tipo: "publicacao" }));
  assert.ok(!m.includes("@everyone"));
  assert.match(m, /youtube\.com\/post\/P1/);
  assert.match(mensagemNovidadeWR({ tipo: "short", id: "ddddddddddd" }).content, /shorts\/ddddddddddd/);
});

test("skin nova: nome limpo no cartão e no player", () => {
  assert.equal(nomeDaSkin("Snow Day Zoe Wild Rift Skin Spotlight"), "Snow Day Zoe");
  const v = { id: "eeeeeeeeeee", titulo: "Snow Day Zoe Wild Rift Skin Spotlight", capa: "https://i.ytimg.com/x.jpg" };
  assert.match(JSON.stringify(mensagemSkinWR(v, "Zoe Dia Nevado", "cartao")), /## Zoe Dia Nevado/);
  assert.match(mensagemSkinWR(v, "Zoe Dia Nevado", "player").content, /\*\*Zoe Dia Nevado\*\*\n\[▶ Assistir\]/);
});

test("salvar: uma interrogação por valor, e o ajuste entra no registro", async () => {
  let sql, valores;
  await salvarConfig({ DB: { prepare: (s) => ((sql = s), { bind: (...v) => ((valores = v), { run: async () => {} }) }) } }, "1", { wrcomandos_enabled: 1, wrskins_formato: "player" });
  assert.equal((sql.match(/\?/g) ?? []).length, valores.length);
  assert.equal(sql.slice(sql.indexOf("(") + 1, sql.indexOf(")")).split(",").length, valores.length + 1);
  const m = mudancasDosAvisos({ wrcomandos_enabled: 0 }, { wrcomandos_enabled: 1, wildrift_enabled: 1, wildrift_channel_id: "7", wrsocial_enabled: 1 });
  assert.deepEqual(m.map((x) => [x.aviso, x.acao]), [["wildrift", "ligou"], ["wildrift", "ajuste"], ["wrcomandos", "ajuste"]]);
});

test("até liberar, as opções novas só aparecem no servidor de testes", () => {
  const pagina = (id) => formularioConfig({ id, name: "S" }, {}, [], false, null);
  const testes = pagina("1049008778588201111");
  for (const campo of ["wrcomandos_enabled", "wrvideos_enabled", "wrskins_enabled", "wrsocial_enabled"]) assert.ok(testes.includes(campo), campo);
  assert.equal(pagina("1").includes("wrcomandos_enabled"), WR_LIBERADO);
  assert.equal(temWildRiftCompleto("1"), WR_LIBERADO);
  for (const antigo of ["wrpatch_enabled", "wildrift_enabled", "youtube_enabled"]) assert.ok(pagina("1").includes(antigo));
});

test("Patch leva só notas de atualização; o resto do site é Novidades", () => {
  const n = (titulo, caminho) => ({ titulo, url: `https://wildrift.leagueoflegends.com/pt-br/news/${caminho}` });
  assert.ok(ehNotaDeAtualizacao(n("Notas da Atualização 7.3i do Wild Rift", "game-updates/wild-rift-patch-notes-7-3i")));
  assert.ok(!ehNotaDeAtualizacao(n("Atualização 8.0 do Wild Rift: Lançamento do Shopping dos Tesouros", "game-updates/wild-rift-patch-8-0-treasure-mall-launch")));
  assert.ok(!ehNotaDeAtualizacao(n("Mudanças no ritmo do Rift e na selva chegam na Atualização 7.3", "game-updates/rift-pacing-and-jungle-updates-coming-in-patch-73")));
  assert.ok(!ehNotaDeAtualizacao(n("De olho no futuro: o Wild Rift em 2027", "game-updates/looking-ahead-wild-rift-in-2027")));
});
