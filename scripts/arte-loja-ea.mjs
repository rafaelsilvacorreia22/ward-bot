// Faz a arte do aviso da Loja de Essências Azuis para a edição atual:
// splash de uma skin com cromas ao fundo, título, preço, as cores dos cromas
// e "Disponível até <fim>". Salva em public/anuncios/loja-ea-<início>.png.
//
//   node scripts/arte-loja-ea.mjs            (pula se a arte já existe)
//   node scripts/arte-loja-ea.mjs --forcar   (refaz)
//   node scripts/arte-loja-ea.mjs --skin 99019
//
// Roda sozinho no GitHub Actions (.github/workflows/arte-loja-ea.yml).
import fs from "node:fs";
import path from "node:path";
import sharp from "sharp";
import { buscarLojaEA } from "../src/noticias.js";

const CDRAGON = "https://raw.communitydragon.org/latest/plugins/rcp-be-lol-game-data/global/default/";
const LOJA_SVG = "https://raw.communitydragon.org/latest/plugins/rcp-fe-lol-static-assets/global/default/images/nav-icon-store.svg";
const W = 1200, H = 630;
const MESES = ["janeiro", "fevereiro", "março", "abril", "maio", "junho", "julho", "agosto", "setembro", "outubro", "novembro", "dezembro"];

const args = process.argv.slice(2);
const forcar = args.includes("--forcar");
const skinPedida = args.includes("--skin") ? args[args.indexOf("--skin") + 1] : null;

const ativo = (p) => CDRAGON + p.replace("/lol-game-data/assets/", "").toLowerCase();
const diaPorExtenso = (d) => { const [a, m, dia] = d.split("-").map(Number); return `${dia} de ${MESES[m - 1]} de ${a}`; };
const baixar = async (url) => { const r = await fetch(url); if (!r.ok) throw new Error(`${url} -> ${r.status}`); return Buffer.from(await r.arrayBuffer()); };
const esc = (s) => s.replace(/&/g, "&amp;").replace(/</g, "&lt;");

// Escolhe a skin: a pedida, ou uma com muitos cromas, trocando a cada edição.
function escolherSkin(skins, inicio) {
  if (skinPedida) return skins[skinPedida];
  const boas = Object.values(skins)
    .filter((s) => !s.isBase && (s.chromas?.length ?? 0) >= 6 && s.uncenteredSplashPath)
    .sort((a, b) => a.id - b.id);
  let h = 0;
  for (const c of inicio) h = (h * 31 + c.charCodeAt(0)) >>> 0;
  return boas[h % boas.length];
}

const loja = await buscarLojaEA();
if (!loja) throw new Error("lolskins sem datas da loja");
const saida = path.join("public", "anuncios", `loja-ea-${loja.inicio}.png`);
if (fs.existsSync(saida) && !forcar) {
  console.log(`já existe: ${saida}`);
  process.exit(0);
}

const skins = JSON.parse((await baixar(CDRAGON + "v1/skins.json")).toString());
const skin = escolherSkin(skins, loja.inicio);
const cores = skin.chromas.map((c) => c.colors ?? []).filter((c) => c.length).slice(0, 9);
console.log(`edição ${loja.inicio} até ${loja.fim} · skin ${skin.id} ${skin.name} · ${cores.length} cores`);

const sobre = `<svg width="${W}" height="${H}" xmlns="http://www.w3.org/2000/svg">
  <defs>
    <linearGradient id="esq" x1="0" y1="0" x2="1" y2="0">
      <stop offset="0" stop-color="#05080f" stop-opacity=".95"/><stop offset=".38" stop-color="#05080f" stop-opacity=".82"/>
      <stop offset=".58" stop-color="#05080f" stop-opacity=".15"/><stop offset="1" stop-color="#05080f" stop-opacity="0"/>
    </linearGradient>
    <linearGradient id="base" x1="0" y1="0" x2="0" y2="1"><stop offset=".7" stop-color="#05080f" stop-opacity="0"/><stop offset="1" stop-color="#05080f" stop-opacity=".7"/></linearGradient>
    <linearGradient id="az" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#ffffff"/><stop offset=".55" stop-color="#bfe4ff"/><stop offset="1" stop-color="#5aa8ff"/></linearGradient>
    ${cores.map((c, i) => `<linearGradient id="c${i}" x1="0" y1="0" x2="1" y2="1"><stop offset="0" stop-color="${c[0]}"/><stop offset="1" stop-color="${c[c.length - 1]}"/></linearGradient>`).join("")}
  </defs>
  <rect width="${W}" height="${H}" fill="url(#esq)"/>
  <rect width="${W}" height="${H}" fill="url(#base)"/>
  <rect x="17" y="17" width="${W - 34}" height="${H - 34}" fill="none" stroke="#c8a24a" stroke-opacity=".75" stroke-width="2"/>
  <circle cx="104" cy="112" r="42" fill="#0b1530" stroke="#c8a24a" stroke-width="3"/>
  <text x="160" y="106" font-family="Arial, Liberation Sans, sans-serif" font-weight="700" font-size="22" letter-spacing="4" fill="#e7c66b">LOJA DO CLIENTE</text>
  <rect x="160" y="118" width="148" height="34" rx="17" fill="#2fbba0"/>
  <text x="234" y="142" text-anchor="middle" font-family="Arial, Liberation Sans, sans-serif" font-weight="700" font-size="20" letter-spacing="3" fill="#04131a">ABERTA</text>
  <text x="62" y="250" font-family="Impact, Anton, Arial Black, sans-serif" font-size="84" fill="url(#az)">LOJA DE</text>
  <text x="62" y="338" font-family="Impact, Anton, Arial Black, sans-serif" font-size="84" fill="url(#az)">ESSÊNCIAS AZUIS</text>
  <text x="64" y="398" font-family="Arial, Liberation Sans, sans-serif" font-weight="700" font-size="34" fill="#ffffff">Cromas por <tspan fill="#7cc4ff">2.000 EA</tspan></text>
  ${cores.map((_, i) => `<circle cx="${80 + i * 40}" cy="452" r="14" fill="url(#c${i})" stroke="#ffffff" stroke-opacity=".85" stroke-width="2"/>`).join("")}
  <text x="64" y="514" font-family="Arial, Liberation Sans, sans-serif" font-weight="700" font-size="30" fill="#e7c66b">Disponível até ${esc(diaPorExtenso(loja.fim))}</text>
  <text x="64" y="552" font-family="Arial, Liberation Sans, sans-serif" font-size="20" fill="#d6dde8">Cromas de skins com mais de 6 meses</text>
</svg>`;

// Splash deslocada para a direita, para o rosto não ficar atrás do título.
const arte = await sharp(await baixar(ativo(skin.uncenteredSplashPath))).resize({ height: 680 }).toBuffer();
const aw = (await sharp(arte).metadata()).width;
const DX = 170;
const fundo = await sharp({ create: { width: W, height: H, channels: 3, background: "#05080f" } })
  .composite([{ input: await sharp(arte).extract({ left: 0, top: 22, width: Math.min(aw, W - DX), height: H }).toBuffer(), left: DX, top: 0 }])
  .png()
  .toBuffer();

const svgLoja = (await baixar(LOJA_SVG)).toString().replace(/#f0e6d2/gi, "#e7c66b");
const iconeLoja = await sharp(Buffer.from(svgLoja), { density: 600 }).resize(50, 50, { fit: "contain", background: { r: 0, g: 0, b: 0, alpha: 0 } }).png().toBuffer();
const G = 84;
const mascara = Buffer.from(`<svg width="${G}" height="${G}"><circle cx="${G / 2}" cy="${G / 2}" r="${G / 2}" fill="#fff"/></svg>`);
const gato = await sharp("public/favicon.webp").resize(G, G).composite([{ input: mascara, blend: "dest-in" }]).png().toBuffer();
const aro = Buffer.from(`<svg width="${G + 10}" height="${G + 10}"><circle cx="${(G + 10) / 2}" cy="${(G + 10) / 2}" r="${(G + 6) / 2}" fill="#0b1530" stroke="#c8a24a" stroke-width="3"/></svg>`);
const GX = W - 48 - G, GY = H - 48 - G;

await sharp(fundo)
  .composite([
    { input: Buffer.from(sobre), left: 0, top: 0 },
    { input: iconeLoja, left: 104 - 25, top: 112 - 25 },
    { input: aro, left: GX - 5, top: GY - 5 },
    { input: gato, left: GX, top: GY },
  ])
  .png()
  .toFile(saida);
console.log(`salvo: ${saida}`);
