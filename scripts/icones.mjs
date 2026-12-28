// Gera todos os tamanhos do ícone do Ward a partir de arte/icone-ward.png
// (1024x1024, medalhão com a gata, cantos transparentes).
// Uso: node scripts/icones.mjs
import sharp from "sharp";
import { writeFileSync } from "node:fs";

const MESTRE = "arte/icone-ward.png";
// O aro dourado termina a 483 px do centro: corta a sobra transparente.
const cheio = await sharp(MESTRE).extract({ left: 28, top: 28, width: 968, height: 968 }).png().toBuffer();
const png = (t) => sharp(cheio).resize(t, t, { kernel: "lanczos3" }).png({ compressionLevel: 9 }).toBuffer();

await sharp(cheio).resize(256, 256).webp({ quality: 92, alphaQuality: 100 }).toFile("public/favicon.webp");
writeFileSync("public/icone-192.png", await png(192));
writeFileSync("public/icone-512.png", await png(512));

// iPhone e avatar do Discord não aceitam canto transparente: fundo escuro.
const quadrado = async (t, folga) =>
  sharp({ create: { width: t, height: t, channels: 3, background: "#0b0d0e" } })
    .composite([{ input: await png(t - folga * 2), left: folga, top: folga }])
    .png({ compressionLevel: 9 });
await (await quadrado(180, 8)).toFile("public/apple-touch-icon.png");
await (await quadrado(1024, 0)).toFile("arte/avatar-discord.png");

// favicon.ico com 16, 32 e 48 px (PNG dentro do ICO, aceito por todos).
const tamanhos = [16, 32, 48];
const imagens = await Promise.all(tamanhos.map(png));
const cabecalho = Buffer.alloc(6 + 16 * tamanhos.length);
cabecalho.writeUInt16LE(1, 2);
cabecalho.writeUInt16LE(tamanhos.length, 4);
let onde = cabecalho.length;
tamanhos.forEach((t, i) => {
  const p = 6 + 16 * i;
  cabecalho.writeUInt8(t, p);
  cabecalho.writeUInt8(t, p + 1);
  cabecalho.writeUInt16LE(1, p + 4);
  cabecalho.writeUInt16LE(32, p + 6);
  cabecalho.writeUInt32LE(imagens[i].length, p + 8);
  cabecalho.writeUInt32LE(onde, p + 12);
  onde += imagens[i].length;
});
writeFileSync("public/favicon.ico", Buffer.concat([cabecalho, ...imagens]));
