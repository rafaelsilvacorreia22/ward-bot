import test from "node:test";
import assert from "node:assert/strict";
import { paginaBuildWR, paginaListaBuilds, paginaMensagens, paginaCounter, paginaComandos } from "../src/paginas.js";
import { DEFINICOES } from "../src/comandos.js";
import { DEFINICOES_WR, embedAramWR, embedBuildWR } from "../src/wrcomandos.js";
import { melhoresWR, patchWR } from "../src/wrbuilds.js";

const dados = { itens: {}, runas: { 8010: { nome: "Conquistador", icone: "perk-images/conq.png" } }, feiticos: { 4: { nome: "Flash", imagem: "SummonerFlash.png" } } };
const rota = (r, vitoria, escolha) => ({
  rota: r, vitoria, escolha, tier: "A", feiticos: ["Flash", "Ghost"], inicio: ["Ruby Crystal"],
  nucleo: [], botas: ["Plated Steelcaps", "Mercury's Treads"], final: ["Trinity Force", "Plated Steelcaps", "Amaranth's Twinguard"],
  runas: ["Conqueror", "Triumph"], ordem: ["Q", "E", "W"], sequencia: "WQEQR",
});
const linha = {
  campeao: "darius", nome: "Darius", arquivo: "Darius",
  normal: { patch: "7.3i", rotas: [rota("TOP", 49.5, 15), rota("JUNGLE", 50.3, 6)] },
  aram: { patch: "7.3i", itens: ["Trinity Force"], runas: ["Conqueror"], aaa: ["Trinity Force"] },
};

test("página do Wild Rift: rota pedida, bota fora da contagem e habilidades em número", () => {
  const html = paginaBuildWR({ linha, dados, versao: "16.24.1", modo: "normal", rota: "JUNGLE" });
  assert.match(html, /Selva · <strong class="verde">50,3%/);
  assert.match(html, /1º item[\s\S]*Botas[\s\S]*2º item/);
  assert.doesNotMatch(html, /3º item/);
  assert.match(html, /\/wr\/wr_amaranthstwinguard\.png/);
  assert.match(html, /<span class="tecla">1<\/span>/);
  assert.match(html, /Só para o Wild Rift/);
});

test("página do Wild Rift: ARAM, rota inválida e campeão que não existe no LoL", () => {
  assert.match(paginaBuildWR({ linha, dados, versao: "1", modo: "aram" }), /AAA ARAM/);
  assert.match(paginaBuildWR({ linha, dados, versao: "1", modo: "normal", rota: "<x>" }), /Barão · /);
  const norra = paginaBuildWR({ linha: { ...linha, campeao: "norra", nome: "Norra", arquivo: null }, dados, versao: "1", modo: "normal" });
  assert.doesNotMatch(norra, /null|undefined|ver no League/);
  assert.match(paginaBuildWR({ linha: { ...linha, normal: null }, dados, versao: "1", modo: "normal" }), /Ainda não tenho a build/);
});

test("listas de builds dizem de qual jogo são", () => {
  const lol = paginaListaBuilds([{ nome: "Ahri", arquivoImagem: "Ahri", classes: ["Mage"] }], "16.24.1");
  assert.match(lol, /Builds do League of Legends/);
  assert.match(lol, /href="\/build\/Ahri"/);
  const wr = paginaListaBuilds([{ nome: "Norra", chave: "norra", arquivoImagem: null }], "16.24.1", [], { jogo: "wr", patch: "7.3i" });
  assert.match(wr, /Builds do Wild Rift/);
  assert.match(wr, /href="\/wild-rift\/norra"/);
  assert.doesNotMatch(wr, /null\.png|undefined/);
});

test("destaques do Wild Rift ignoram quem é pouco jogado", () => {
  const raro = { nome: "Raro", normal: { patch: "7.3h", rotas: [rota("TOP", 60, 0.5)] } };
  const melhores = melhoresWR([linha, raro, linha]);
  assert.deepEqual(melhores.map((m) => [m.rota, m.nome]), [["Barão", "Darius"], ["Selva", "Darius"]]);
  assert.equal(patchWR([linha, raro, linha]), "7.3i");
  assert.equal(patchWR([]), null);
});

test("mensagens: atualiza no lugar, sem recarregar a página", () => {
  const html = paginaMensagens([], undefined, []);
  assert.match(html, /parte=1/);
  assert.doesNotMatch(html, /location\.replace/);
  assert.match(paginaMensagens([{ usuario_id: "1", nome: "A" }], "1", [{ id: "9", do_ward: 0, texto: "oi", em: "2026-12-27T15:00:00Z" }]), /data-id="9"/);
});

test("o título do /wr-build leva à página certa do site", () => {
  const e = embedBuildWR({ linha, rota: "JUNGLE", emojis: null, versao: "16.24.1" });
  assert.equal(e.url, "https://wardbot.com.br/wild-rift/darius?rota=JUNGLE");
  assert.equal(embedAramWR({ linha, emojis: null, versao: null }).url, "https://wardbot.com.br/wild-rift/darius?modo=aram");
});

test("counter em página: os dois lados, links entre campeões e copiar link", () => {
  const counters = { rota: "TOP", rotas: [{ rota: "TOP", jogos: 100 }], fracos: [{ campeaoId: 133, nome: "Quinn", taxa: 0.46, jogos: 1006 }], fortes: [{ campeaoId: 999, nome: "Novo", taxa: 0.55, jogos: 12 }] };
  const html = paginaCounter({ campeao: { nome: "Darius", arquivoImagem: "Darius" }, counters, versao: "16.24.1", porId: new Map([[133, { nome: "Quinn", arquivoImagem: "Quinn" }]]) });
  assert.match(html, /href="\/counter\/Quinn\?rota=TOP"[\s\S]*46%/);
  assert.match(html, /poucas, só referência/);
  assert.match(html, /data-copiar="https:\/\/wardbot\.com\.br\/counter\/Darius\?rota=TOP"/);
  assert.match(paginaCounter({ campeao: { nome: "Darius", arquivoImagem: "Darius" }, counters: null, versao: "16.24.1", porId: new Map() }), /não respondeu/);
});

test("a página de comandos cita todos os comandos registrados", () => {
  const html = paginaComandos();
  for (const d of [...DEFINICOES, ...DEFINICOES_WR]) assert.match(html, new RegExp(`/${d.name}[ <]`), d.name);
});
