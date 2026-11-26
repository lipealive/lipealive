/**
 * Gera as imagens de compartilhamento estáticas (< 300 KB cada). Rode com `npm run build:og`.
 * Estáticas de propósito: o WhatsApp ignora imagens pesadas e às vezes falha com rotas dinâmicas.
 *
 * - public/og.jpg (1200x630): fundo preto; texto à esquerda ("PEGA A SENHA.", seguidores, domínio);
 *   6 tiras verticais à direita na ordem de `senhas` (src/content/site.ts): YouTube, Alive, Spotify,
 *   Ensina, Constrói, Treina. Zona segura: o texto e as 3 primeiras tiras ficam dentro do quadrado
 *   central de 630x630 (x 285 a 915), para plataformas que cortam em quadrado.
 * - public/og-square.jpg (1200x1200): texto em cima, as mesmas 6 tiras embaixo.
 *
 * A tira do YouTube usa a thumb do vídeo longo mais recente (RSS do canal; reserva: src/content/youtube.json).
 */
import sharp from "sharp";
import { readFile, stat } from "node:fs/promises";
import path from "node:path";
import { ROOT, COLORS, measure, textPath, capHeight, assertGlyphs, iconSvg } from "./lib/brand.mjs";

const MAX_BYTES = 300 * 1024;

/** Textos (Bebas Neue só tem caixa alta). "+2,1 milhões" acompanha o total do hero (+2.100.000). */
const TEXT = {
  headline: ["PEGA A", "SENHA"],
  ponto: ".",
  /** Uma linha na quadrada; duas na og.jpg (coluna estreita). */
  prova: ["+2,1 MILHÕES", "DE SEGUIDORES"],
  dominio: "LIPEALIVE.COM.BR",
};

/**
 * Tiras na ordem de `senhas`. Enquadramento: foco no rosto (fx/fy em fração da foto), `zoom` sobre
 * "altura da foto = altura da tira", `faceAt` = altura do rosto na tira. `ink` = rótulo escuro.
 */
const STRIPS = [
  { id: "youtube", color: COLORS.youtube, label: "YOUTUBE", fx: 0.5, fy: 0.36, zoom: 1, faceAt: 0.3, play: true },
  { file: "lipe-marina.jpg", color: COLORS.alive, label: "ALIVE", fx: 0.48, fy: 0.33, zoom: 1.9, faceAt: 0.3, ink: true },
  { file: "spotify-capa.png", color: COLORS.spotify, label: "SPOTIFY", fx: 0.6, fy: 0.62, zoom: 1.7, faceAt: 0.34, ink: true },
  { file: "lipe-close.jpg", color: COLORS.ensina, label: "ENSINA", fx: 0.6, fy: 0.27, zoom: 1.15, faceAt: 0.3 },
  { file: "lipe-obra-capacete.jpg", color: COLORS.constroi, label: "CONSTRÓI", fx: 0.79, fy: 0.55, zoom: 1.05, faceAt: 0.42, ink: true },
  // as fotos de treino têm o rosto sob o boné: o enquadramento foca no boné "Stay Alive"
  { file: "lipe-treino.jpg", color: COLORS.treina, label: "TREINA", fx: 0.5, fy: 0.2, zoom: 1.45, faceAt: 0.24 },
];

/** Thumb 16:9 do vídeo longo mais recente: maxres; sem ela, hqdefault sem as faixas pretas. */
async function thumbYoutube() {
  const { channelId, videos } = JSON.parse(await readFile(path.join(ROOT, "src/content/youtube.json"), "utf8"));
  let id = videos[0]?.id;
  try {
    const xml = await (await fetch(`https://www.youtube.com/feeds/videos.xml?playlist_id=UULF${channelId.slice(2)}`)).text();
    id = xml.match(/<yt:videoId>([^<]+)<\/yt:videoId>/)?.[1] ?? id;
  } catch {
    console.warn("RSS do YouTube indisponível: usando src/content/youtube.json");
  }
  const max = await fetch(`https://i.ytimg.com/vi/${id}/maxresdefault.jpg`);
  if (max.ok) return { id, buf: Buffer.from(await max.arrayBuffer()) };
  const hq = Buffer.from(await (await fetch(`https://i.ytimg.com/vi/${id}/hqdefault.jpg`)).arrayBuffer());
  return { id, buf: await sharp(hq).extract({ left: 0, top: 45, width: 480, height: 270 }).toBuffer() };
}

/** Uma tira (largura x altura) com foto enquadrada no rosto, gradiente, faixa de cor e rótulo. */
async function strip(s, W, H, fontes) {
  const src = sharp(s.id === "youtube" ? fontes.youtube : path.join(ROOT, "public/fotos", s.file));
  const meta = await src.metadata();
  const h = Math.round(H * s.zoom);
  const w = Math.max(W, Math.round((meta.width / meta.height) * h));
  const left = Math.min(Math.max(0, Math.round(s.fx * w - W / 2)), w - W);
  const top = Math.min(Math.max(0, Math.round(s.fy * h - s.faceAt * H)), h - H);
  const photo = await src.resize(w, h, { fit: "cover" }).extract({ left, top, width: W, height: H }).toBuffer();

  const band = Math.round(Math.max(52, H * 0.11));
  let size = Math.round(band * 0.5);
  while (measure(s.label, size, 1.5) > W - 14) size -= 1;
  const tw = measure(s.label, size, 1.5);
  const play = s.play
    ? (() => {
        const pw = Math.min(W * 0.62, 78);
        const ph = pw * 0.7;
        const cx = W / 2;
        const cy = H * 0.64; // abaixo do rosto
        return `<rect x="${cx - pw / 2}" y="${cy - ph / 2}" width="${pw}" height="${ph}" rx="${ph * 0.28}" fill="${COLORS.youtube}"/>
          <path d="M${cx - ph * 0.16} ${cy - ph * 0.24} L${cx + ph * 0.24} ${cy} L${cx - ph * 0.16} ${cy + ph * 0.24} Z" fill="#fff"/>`;
      })()
    : "";
  const overlay = `<svg xmlns="http://www.w3.org/2000/svg" width="${W}" height="${H}">
    <defs><linearGradient id="g" x1="0" y1="0" x2="0" y2="1">
      <stop offset="0.45" stop-color="${s.color}" stop-opacity="0"/>
      <stop offset="1" stop-color="${s.color}" stop-opacity="0.55"/>
    </linearGradient></defs>
    <rect width="${W}" height="${H}" fill="url(#g)"/>
    ${play}
    <rect y="0" width="${W}" height="8" fill="${s.color}"/>
    <rect y="${H - band}" width="${W}" height="${band}" fill="${s.color}"/>
    <path d="${textPath(s.label, (W - tw) / 2, H - band / 2 + capHeight(size) / 2, size, 1.5)}" fill="${s.ink ? COLORS.bg : COLORS.white}"/>
  </svg>`;
  return sharp(photo).composite([{ input: Buffer.from(overlay) }]).toBuffer();
}

/** Headline ("SENHA" + ponto laranja na última linha), seguidores e domínio, alinhados à esquerda em x. */
function textBlock({ x, top, maxW, maxHs, linhas = TEXT.headline, prova = TEXT.prova, gapProva = 30 }) {
  const ultima = linhas.length - 1;
  const largura = (l, i, hs) => measure(l, hs) + (i === ultima ? measure(TEXT.ponto, hs) : 0);
  let hs = maxHs;
  while (Math.max(...linhas.map((l, i) => largura(l, i, hs))) > maxW) hs -= 1;
  const step = hs * 0.9;
  const cap = capHeight(hs);
  let ps = Math.round(hs * 0.42);
  while (Math.max(...prova.map((l) => measure(l, ps, 0.5))) > maxW) ps -= 1;
  const pstep = ps * 1.0;
  const ds = Math.max(22, Math.round(ps * 0.5));

  const altura = cap + step * ultima + gapProva + capHeight(ps) + pstep * (prova.length - 1) + 22 + capHeight(ds);
  let y = (top ?? 0) + cap;
  let paths = "";
  linhas.forEach((l, i) => {
    paths += `<path d="${textPath(l, x, y + i * step, hs)}" fill="${COLORS.white}"/>`;
    if (i === ultima) paths += `<path d="${textPath(TEXT.ponto, x + measure(l, hs), y + i * step, hs)}" fill="${COLORS.alive}"/>`;
  });
  y += step * ultima + gapProva + capHeight(ps);
  prova.forEach((l, i) => {
    paths += `<path d="${textPath(l, x, y + i * pstep, ps, 0.5)}" fill="${COLORS.alive}"/>`;
  });
  y += pstep * (prova.length - 1) + 22 + capHeight(ds);
  paths += `<path d="${textPath(TEXT.dominio, x, y, ds, 3)}" fill="${COLORS.muted}"/>`;
  return { paths, altura, hs, ps };
}

async function salvar(img, arquivo, W, H, info) {
  let quality = 84;
  let buf;
  do {
    buf = await img.clone().jpeg({ quality, mozjpeg: true, chromaSubsampling: "4:2:0" }).toBuffer();
    quality -= 4;
  } while (buf.length > MAX_BYTES && quality > 50);
  const out = path.join(ROOT, "public", arquivo);
  await sharp(buf).toFile(out);
  const { size } = await stat(out);
  console.log(`OK: public/${arquivo} ${W}x${H}, ${(size / 1024).toFixed(0)} KB (qualidade ${quality + 4}; ${info})`);
  if (size > MAX_BYTES) throw new Error(`${arquivo} passou de 300 KB`);
}

// ---- monta ----
[...TEXT.headline, TEXT.ponto, ...TEXT.prova, TEXT.dominio, ...STRIPS.map((s) => s.label)].forEach(assertGlyphs);
const yt = await thumbYoutube();
const fontes = { youtube: yt.buf };
const GAP = 5;

// og.jpg 1200x630
{
  const W = 1200;
  const H = 630;
  const SAFE_X0 = (W - H) / 2; // 285
  const TEXT_X = SAFE_X0 + 16;
  const STRIPS_X = 610;
  const STRIP_W = Math.floor((W - STRIPS_X - GAP * (STRIPS.length - 1)) / STRIPS.length);
  const pre = textBlock({ x: TEXT_X, maxW: STRIPS_X - 30 - TEXT_X, maxHs: 150 });
  const { paths, hs, ps } = textBlock({ x: TEXT_X, top: (H - pre.altura) / 2, maxW: STRIPS_X - 30 - TEXT_X, maxHs: 150 });

  // marca (ícone) na margem esquerda, fora da zona segura
  const MARK = 132;
  const mark = await sharp(Buffer.from(iconSvg({ variant: "full" })), { density: 200 }).resize(MARK, MARK).png().toBuffer();
  const base = `<svg xmlns="http://www.w3.org/2000/svg" width="${W}" height="${H}"><rect width="${W}" height="${H}" fill="${COLORS.bg}"/>${paths}</svg>`;
  const strips = await Promise.all(STRIPS.map((s) => strip(s, STRIP_W, H, fontes)));
  const img = sharp(Buffer.from(base)).composite([
    { input: mark, left: Math.round((SAFE_X0 - MARK) / 2), top: Math.round((H - MARK) / 2) },
    ...strips.map((s, i) => ({ input: s, left: STRIPS_X + i * (STRIP_W + GAP), top: 0 })),
  ]);
  await salvar(img, "og.jpg", W, H, `headline ${hs}px, prova ${ps}px, tiras ${STRIP_W}px, vídeo ${yt.id}`);
}

// og-square.jpg 1200x1200
{
  const W = 1200;
  const H = 1200;
  const PAD = 64;
  const TOPO = 470; // área do texto
  const STRIP_H = H - TOPO;
  const STRIP_W = Math.floor((W - GAP * (STRIPS.length - 1)) / STRIPS.length);
  const opts = { x: PAD, maxW: W - PAD * 2, maxHs: 260, linhas: [TEXT.headline.join(" ")], prova: [TEXT.prova.join(" ")], gapProva: 36 };
  const pre = textBlock(opts);
  const { paths, hs, ps } = textBlock({ ...opts, top: (TOPO - pre.altura) / 2 });
  const base = `<svg xmlns="http://www.w3.org/2000/svg" width="${W}" height="${H}"><rect width="${W}" height="${H}" fill="${COLORS.bg}"/>${paths}</svg>`;
  const strips = await Promise.all(STRIPS.map((s) => strip(s, STRIP_W, STRIP_H, fontes)));
  const img = sharp(Buffer.from(base)).composite(strips.map((s, i) => ({ input: s, left: i * (STRIP_W + GAP), top: TOPO })));
  await salvar(img, "og-square.jpg", W, H, `headline ${hs}px, prova ${ps}px, tiras ${STRIP_W}x${STRIP_H}px`);
}
