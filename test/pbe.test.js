// Post de novidades do PBE.
import { test } from "node:test";
import assert from "node:assert/strict";
import { mensagemDoPbe, linhasDosIcones, arquivoDoPbe, FUNDO_PBE_PERMITIDO } from "../src/pbe.js";

const skins = [
  { id: 92073, name: "Riven Vitoriosa", rarity: "kNoRarity", uncenteredSplashPath: "/lol-game-data/assets/ASSETS/Characters/Riven/Skins/Skin73/Images/riven_splash_uncentered_73.SKINS_Riven_Skin73.jpg" },
  { id: 267069, name: "Nami Inverno Mágico", rarity: "kEpic", uncenteredSplashPath: "/lol-game-data/assets/ASSETS/Characters/Nami/Skins/Skin69/Images/nami_splash_uncentered_69.SKINS_Nami_Skin69.jpg" },
];
const icones = [
  { id: 7357, title: "Ícone Moldura Nami Inverno Mágico", imagePath: "/lol-game-data/assets/v1/profile-icons/7357.jpg" },
  ...["Ouro", "Prata", "Bronze"].map((e, i) => ({ id: 7360 + i, title: `Temporada 2026 – Ícone ${e}`, imagePath: `/lol-game-data/assets/v1/profile-icons/${7360 + i}.jpg` })),
];

test("caminho do cliente vira arquivo do PBE em minúsculas", () => {
  const u = arquivoDoPbe(skins[1].uncenteredSplashPath);
  assert.equal(u, "https://raw.communitydragon.org/pbe/plugins/rcp-be-lol-game-data/global/default/assets/characters/nami/skins/skin69/images/nami_splash_uncentered_69.skins_nami_skin69.jpg");
  assert.match(u, FUNDO_PBE_PERMITIDO);
  assert.doesNotMatch("https://exemplo.com/a.jpg", FUNDO_PBE_PERMITIDO);
});

test("ícones da mesma leva viram uma linha", () => {
  assert.deepEqual(linhasDosIcones(icones), ["• Moldura Nami Inverno Mágico", "• **Temporada 2026** · 3 ícones"]);
});

test("post do PBE: arte da skin mais rara no topo, skins e ícones", () => {
  const json = JSON.stringify(mensagemDoPbe({ site: "https://wardbot.com.br", versao: "16.24", skins, icones }));
  assert.match(json, /arte\/pbe\.jpg\?fundo=[^"]*nami_splash/);
  assert.match(json, /# Novidades no PBE/);
  assert.match(json, /2 skins novas e 4 ícones novos/);
  assert.match(json, /\*\*Nami Inverno Mágico\*\* · Épica/);
  assert.match(json, /## Ícones novos/);
  assert.match(json, /profile-icons\/7357\.jpg/);
});
