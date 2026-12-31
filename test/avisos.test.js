// Montagem dos avisos (promoções, skins novas, vídeo) e as peças do layout.
import { test } from "node:test";
import assert from "node:assert/strict";
import { ehVideoDeSkin, mensagemPromocoes, mensagensSkinsNovas, mensagemVideo, assinaturaPromocoes, urlSplashSkin } from "../src/avisos.js";
import { mensagemEmBloco, texto, divisoria, galeria, resumir, FLAG_V2 } from "../src/visual.js";

const promo = [
  { nome: "Ahri Dinastia", skinId: 103001, arquivoCampeao: "Ahri", preco: 390, precoCheio: 975, desconto: 60, termina: "2026-11-29T09:00:00+09:00" },
  { nome: "Lux Feiticeira", skinId: 99001, arquivoCampeao: "Lux", preco: 487, precoCheio: 975, desconto: 50, termina: "2026-11-29T09:00:00+09:00" },
];

test("arte da skin no Data Dragon", () => {
  assert.equal(urlSplashSkin("Ahri", 103015), "https://ddragon.leagueoflegends.com/cdn/img/champion/splash/Ahri_15.jpg");
});

test("assinatura das promoções não depende da ordem", () => {
  assert.equal(assinaturaPromocoes(promo), assinaturaPromocoes([...promo].reverse()));
  assert.match(assinaturaPromocoes(promo), /^99001,103001@/);
});

test("post de promoções: preço riscado, data de fim e botão para a página", () => {
  const corpo = mensagemPromocoes(promo);
  const json = JSON.stringify(corpo);
  assert.equal(corpo.flags, FLAG_V2);
  assert.match(json, /~~975~~ \*\*390 RP\*\*/);
  assert.match(json, /<t:\d+:D>/);
  assert.match(json, /https:\/\/wardbot\.com\.br\/promocoes/);
});

test("skins novas: croma fica de fora, uma mensagem só", () => {
  const msgs = mensagensSkinsNovas([
    { skinId: 103001, nome: "Ahri Dinastia", arquivoCampeao: "Ahri" },
    { skinId: 103002, nome: "Ahri Dinastia (Rubi)", arquivoCampeao: "Ahri" },
  ]);
  assert.equal(msgs.length, 1);
  const json = JSON.stringify(msgs[0]);
  assert.match(json, /Skin nova no jogo!/);
  assert.doesNotMatch(json, /Rubi/);
  assert.deepEqual(mensagensSkinsNovas([{ skinId: 1, nome: "X (Rubi)", arquivoCampeao: "X" }]), []);
});

test("vídeo: capa, título e botão para o YouTube", () => {
  const json = JSON.stringify(mensagemVideo({ id: "abc123def45", titulo: "Trailer" }));
  assert.match(json, /i\.ytimg\.com\/vi\/abc123def45\/maxresdefault\.jpg/);
  assert.match(json, /## Trailer/);
  assert.match(json, /watch\?v=abc123def45/);
});

test("bloco: descarta peças vazias e divisórias sobrando", () => {
  const corpo = mensagemEmBloco(0x123, [divisoria(), null, texto("a"), divisoria(), divisoria(), galeria([]), texto("b"), divisoria()]);
  assert.deepEqual(
    corpo.components[0].components.map((p) => p.type),
    [10, 14, 10]
  );
  assert.equal(corpo.components[0].accent_color, 0x123);
});

test("resumir corta no fim da frase", () => {
  assert.equal(resumir("Primeira frase aqui. Segunda frase bem maior que o limite.", 30), "Primeira frase aqui.");
  assert.equal(resumir("curto", 30), "curto");
});

test("vídeo no formato player: só a origem e o ▶ Assistir, sem repetir o título", async () => {
  const { mensagemDoVideo } = await import("../src/avisos.js");
  const v = { id: "Th8JAVjBRXY", titulo: "Nami Inverno Mágico - Skin Spotlight COMPLETO" };
  const m = mensagemDoVideo(v, "player", "spotlight");
  assert.equal(m.content, "-# 🎬 Spotlight Brasil\n[▶ Assistir](https://www.youtube.com/watch?v=Th8JAVjBRXY)");
  assert.ok(!m.content.includes("Nami"));
  const cartao = mensagemDoVideo(v, "cartao", "spotlight");
  assert.ok(JSON.stringify(cartao).includes("Spotlight Brasil"));
  assert.ok(JSON.stringify(cartao).includes("Nami Inverno"));
});

import { lerPaginaLolskins, semanaAtual, escolherPromocoes, promocaoNova, juntarAssinaturas, semanaDaPromocao } from "../src/avisos.js";

test("promoções: lê a página do lolskins", () => {
  const html = `<p>December 21, 2026 to December 28, 2026</p>
    <li><a href="/champion/Lux/skin/1/"><img><p>Sorceress Lux</p><p><b class="x">208 RP</b> <s class="y">520 RP</s></p></a></li>
    <li><a href="/champion/KogMaw/skin/8/"><p>Battlecast</p><p><b>675 RP</b> <s>1,350 RP</s></p></a></li>`;
  const r = lerPaginaLolskins(html);
  assert.equal(r.termina, "2026-12-28T00:00:00.000Z");
  assert.deepEqual(r.cartoes, [
    { campeao: "Lux", num: 1, preco: 208, precoCheio: 520 },
    { campeao: "KogMaw", num: 8, preco: 675, precoCheio: 1350 },
  ]);
});

test("promoções: fica só a semana atual e a fonte mais nova ganha", () => {
  const agora = Date.parse("2026-12-22T12:00:00Z");
  const velha = [{ skinId: 1, desconto: 10, termina: "2026-11-30T09:00:00+09:00" }];
  const opgg = [...velha, { skinId: 2, desconto: 20, termina: "2026-11-23T13:00:00+09:00" }];
  assert.deepEqual(semanaAtual(opgg, agora), []);
  const lolskins = [{ skinId: 3, desconto: 50, termina: "2026-12-28T00:00:00.000Z" }];
  assert.equal(escolherPromocoes(semanaAtual(opgg, agora), semanaAtual(lolskins, agora))[0].skinId, 3);
  // Mesma semana nas duas fontes, com horários diferentes de fim.
  assert.equal(semanaDaPromocao("2026-12-28T09:00:00+09:00"), semanaDaPromocao("2026-12-28T00:00:00.000Z"));
  assert.equal(semanaDaPromocao("2026-12-28T20:00:00Z"), semanaDaPromocao("2026-12-28T00:00:00.000Z"));
});

test("promoções: a mesma semana das duas fontes não sai duas vezes", () => {
  const s = semanaDaPromocao("2026-12-28T00:00:00Z");
  assert.equal(promocaoNova(null, `1,2@${s}`), true);
  assert.equal(promocaoNova(`1,2,3@${s}`, `1,2@${s}`), false);
  assert.equal(promocaoNova(`1,2@${s}`, `2,1@${s}`), false);
  assert.equal(promocaoNova(`1,2@${s}`, `1,2,4@${s}`), true);
  assert.equal(promocaoNova(`1,2@${s}`, `1,2@${s + 1}`), true);
  assert.equal(juntarAssinaturas(`1,3@${s}`, `2,3@${s}`), `1,2,3@${s}`);
  assert.equal(juntarAssinaturas(`1@${s}`, `2@${s + 1}`), `2@${s + 1}`);
});

test("Spotlight Brasil: só passa vídeo de skin", () => {
  for (const t of ["Chogath Maldibula - Skin Spotlight COMPLETO", "Nilah Cosmos Negro - Skin Spotlight PREVIA", "Smolder Estrela Negra - Croma VIVIDO", "Yorick Noel Cromas", "Nilah Cosmos Negro Falas - Voz PT BR"]) assert.ok(ehVideoDeSkin(t), t);
  for (const t of ["1 ANO Sem abrir ESPÓLIOS", "Iconoclasta - Aatrox, Vayne e Warwick - Apresentações", "Gameplay de Smolder", "", undefined]) assert.ok(!ehVideoDeSkin(t), String(t));
});
