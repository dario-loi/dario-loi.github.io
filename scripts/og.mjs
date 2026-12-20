// Share cards (Open Graph and Twitter images), one 1200x1200 file per indexable page.
//
//   npm run og            render every card into public/og/ (the home card is public/og.png)
//                         and write src/data/og.json with each card's size and alt text
//
// Every card is a square built around a safe band, the middle 1200x630 strip (y = 285..915).
// X, LinkedIn, and Facebook center-crop a square to about 1.91:1, so the band holds the whole
// message on its own. The bands above and below complete the square for Google, Slack, WhatsApp,
// Discord, and iMessage: a newspaper nameplate with double rules and a mustard strip on top, and
// a footer of Atari stripes on the bottom.
// - Pages with no picture of their own (home, CV, lists, topics, privacy) get a title card: an
//   Ultra headline with the tomato full stop beside a Vietoris-Rips complex seeded from the page
//   path. The footer is a row of section names with the current one in mustard.
// - Papers and projects keep their real cover in the band. A cover at least 1200px wide is
//   cropped to 1200x630 around a focal point. A smaller one, or a figure on a dark card margin
//   (which is trimmed first), is never stretched: it hangs at up to its own size on a gallery
//   wall. The footer carries the title, the venue or context, and the domain.
// - An entry with no cover gets a title card too. Drafts get nothing (their files would ship).
//
// Cards render with headless Chromium from HTML templates that load the site's real fonts from
// node_modules/@dario-loi/polytope. Base.astro reads src/data/og.json, so a page with a card
// points og:image and twitter:image at it.
import { execFileSync } from "node:child_process";
import { existsSync, mkdirSync, mkdtempSync, readFileSync, readdirSync, rmSync, writeFileSync } from "node:fs";
import { tmpdir } from "node:os";
import { join, resolve } from "node:path";
import { pathToFileURL } from "node:url";
import sharp from "sharp";
import YAML from "yaml";

const root = resolve(import.meta.dirname, "..");
const outDir = join(root, "public", "og");
const fonts = join(root, "node_modules/@dario-loi/polytope/dist/fonts");
const chromium = process.env.CHROMIUM || "chromium";
const W = 1200, H = 1200;
const BY = 285, BH = 630; // the safe band: top and height
const only = process.argv.slice(2); // optional filter: card keys to render

// ---- helpers -----------------------------------------------------------------------------

/** The page's card file name: its path with slashes made hyphens. */
const keyOf = (path) => path.replace(/^\/|\/$/g, "").replace(/\//g, "-");

/** The same FNV-1a seed src/lib/content.ts gives an entry, so a card and its page agree. */
function seedOf(s) {
  let h = 0x811c9dc5;
  for (let i = 0; i < s.length; i++) h = Math.imul(h ^ s.charCodeAt(i), 0x01000193);
  return h >>> 0 || 1;
}

/** Polytope's Complex, as src/components/CoverComplex.astro draws it: jittered grid, radius.
 *  vh is the viewBox height (56 is the site's own 100x56); a taller panel gets more points. */
function complexSvg(seed, points = 28, radius = 0.17, vh = 56) {
  let s = seed >>> 0 || 1;
  const rand = () => ((s = (s * 1664525 + 1013904223) >>> 0) / 4294967296);
  const spanY = vh - 10;
  const cols = Math.ceil(Math.sqrt((points * 88) / spanY)), rows = Math.ceil(points / cols);
  const pts = Array.from({ length: points }, (_, i) => {
    const c = i % cols, r = Math.floor(i / cols);
    return [6 + ((c + 0.15 + rand() * 0.7) / cols) * 88, 5 + ((r + 0.15 + rand() * 0.7) / rows) * spanY];
  });
  const R = radius * 100;
  const adj = pts.map(() => new Set());
  const edges = [];
  for (let i = 0; i < points; i++) for (let j = i + 1; j < points; j++) {
    if (Math.hypot(pts[i][0] - pts[j][0], pts[i][1] - pts[j][1]) <= R) { edges.push([i, j]); adj[i].add(j); adj[j].add(i); }
  }
  const tris = [];
  for (const [i, j] of edges) for (const k of adj[i]) if (k > j && adj[j].has(k)) tris.push([i, j, k]);
  return `<svg viewBox="0 0 100 ${vh}" preserveAspectRatio="xMidYMid meet" aria-hidden="true">
<g class="tri">${tris.map(([a, b, c]) => `<polygon points="${pts[a]} ${pts[b]} ${pts[c]}"/>`).join("")}</g>
<g class="edge">${edges.map(([a, b]) => `<line x1="${pts[a][0]}" y1="${pts[a][1]}" x2="${pts[b][0]}" y2="${pts[b][1]}"/>`).join("")}</g>
<g class="pt">${pts.map(([x, y]) => `<circle cx="${x}" cy="${y}" r="0.9"/>`).join("")}</g></svg>`;
}

const esc = (s) => String(s).replace(/&/g, "&amp;").replace(/</g, "&lt;").replace(/>/g, "&gt;").replace(/"/g, "&quot;");
const plain = (s) => String(s).replace(/<[^>]+>/g, "");

/** Front matter of a content file. */
function matter(file) {
  const m = readFileSync(file, "utf8").match(/^---\n([\s\S]*?)\n---/);
  return YAML.parse(m[1]);
}

// ---- cards -------------------------------------------------------------------------------

const PAGES = [
  { path: "/", home: true, title: "Dario Loi", sub: "Ph.D. student in Computer Engineering at Northeastern University", tone: "paper", tri: "mustard", section: "Home" },
  { path: "/cv/", section: "Curriculum vitae", also: ["/cv/pdf/"], title: "Curriculum vitae", sub: "Dario Loi, Ph.D. student in Computer Engineering at Northeastern University", tone: "paper", tri: "mustard" },
  { path: "/publications/", section: "Publications", title: "Publications", sub: "Papers by Dario Loi on topological deep learning and sheaf neural networks", tone: "paper", tri: "tomato" },
  { path: "/projects/", section: "Projects", title: "Projects", sub: "Software and research code by Dario Loi", tone: "paper", tri: "teal" },
  { path: "/blog/", section: "Blog", title: "Blog", sub: "Writing by Dario Loi", tone: "paper", tri: "mustard" },
  { path: "/privacy/", section: "Privacy", title: "Privacy", sub: "How this site counts visits without cookies", tone: "paper", tri: "teal" },
  { path: "/publications/topics/", section: "Publications", title: "Topics", sub: "Publications by Dario Loi, grouped by research topic", tone: "ink", tri: "mustard" },
];

const topicSrc = readFileSync(join(root, "src/data/topics.ts"), "utf8");
const topics = [...topicSrc.matchAll(/^\s*topic\("([^"]+)",/gm)].map((m) => m[1]);
const slug = (n) => n.toLowerCase().replace(/[^a-z0-9]+/g, "-").replace(/^-|-$/g, "");
const TRI = ["mustard", "tomato", "teal"];
topics.forEach((name, i) => {
  const used = readdirSync(join(root, "src/content/publications")).some((f) => f.endsWith(".mdx") && matter(join(root, "src/content/publications", f)).topics?.includes(name));
  if (used) PAGES.push({ path: `/publications/topics/${slug(name)}/`, title: name, sub: "Publications by Dario Loi", tone: "ink", tri: TRI[i % 3], section: "Publications" });
});

/** Crop focus for a cover wider than the card is tall: fraction of the spare height above the crop. */
const FOCUS = { default: 0.5, polytope: 0 };

/** Entries (papers and projects) with a cover or without. */
function entryCards() {
  const cards = [];
  for (const [kind, dir, ext] of [["publications", "publications", ".mdx"], ["projects", "projects", ".md"]]) {
    for (const f of readdirSync(join(root, "src/content", dir)).filter((n) => n.endsWith(ext))) {
      const d = matter(join(root, "src/content", dir, f));
      if (d.draft) continue;
      const id = f.slice(0, -ext.length);
      const path = `/${kind}/${id}/`;
      const title = plain(d.shortTitle ?? d.title);
      const sub = kind === "publications" ? d.venue : d.context?.split(",")[0];
      const cover = d.cover ? join(root, "src/content", dir, d.cover) : undefined;
      cards.push({ path, section: kind === "publications" ? "Publications" : "Projects", title, sub, cover, alt: d.coverAlt, tone: "paper", tri: TRI[seedOf(path) % 3], id });
    }
  }
  return cards;
}


// ---- HTML templates ----------------------------------------------------------------------

const url = (p) => pathToFileURL(p).href;
const STRIPES = ["#E9A81C", "#D9412B", "#0F6E73", "#3A62C4"];
const NAV = [["Publications", "Publications"], ["Projects", "Projects"], ["CV", "Curriculum vitae"], ["Blog", "Blog"]];
const CSS = `
@font-face { font-family: "Ultra"; src: url("${url(join(fonts, "ultra-latin-400.woff2"))}") format("woff2"); }
@font-face { font-family: "Libre Franklin"; font-weight: 100 900; src: url("${url(join(fonts, "libre-franklin-latin-wght.woff2"))}") format("woff2"); }
html, body { margin: 0; }
body { width: ${W}px; height: ${H}px; position: relative; overflow: hidden; background: var(--ground); color: var(--fg); font-family: "Libre Franklin", Arial, sans-serif; }
body.paper { --ground: #FFFFFF; --fg: #141414; --muted: #4A4A47; --panel: #141414; --rule: #141414; --wall: #EEF0EF; }
body.ink { --ground: #161615; --fg: #F2F2EE; --muted: #B9BAB4; --panel: #262624; --rule: #E9A81C; --wall: #262624; }
.stop { color: #D9412B; }
.abs { position: absolute; margin: 0; }
.bar { left: 0; right: 0; background: var(--rule); }
.mast { left: 64px; top: 38px; width: 1072px; height: 108px; font: 400 104px/108px "Ultra", Georgia, serif; letter-spacing: -0.01em; white-space: nowrap; color: var(--fg); }
.dateline { left: 64px; right: 64px; top: 196px; height: 44px; display: flex; justify-content: space-between; align-items: center; font-weight: 700; font-size: 26px; letter-spacing: 0.09em; text-transform: uppercase; color: var(--fg); }
.band { left: 0; top: ${BY}px; width: ${W}px; height: ${BH}px; overflow: hidden; }
.head { margin: 0; position: absolute; font: 400 120px/0.98 "Ultra", Georgia, serif; letter-spacing: -0.01em; overflow-wrap: normal; text-wrap: balance; color: var(--fg); }
.ht { display: block; text-wrap: balance; }
.sub { margin: 0; position: absolute; font-weight: 400; font-size: 32px; line-height: 1.3; color: var(--fg); }
.panel { position: absolute; background: var(--panel); display: grid; place-items: center; }
.panel svg { width: 100%; height: 100%; }
.tri polygon { fill: var(--tri); fill-opacity: 0.55; }
.edge line { stroke: #F6F7F6; stroke-opacity: 0.7; stroke-width: 0.28; }
.pt circle { fill: #F6F7F6; }
body.mustard { --tri: #E9A81C; } body.tomato { --tri: #F0654F; } body.teal { --tri: #5CC2C7; }
.nav { left: 64px; top: 953px; width: 1072px; height: 126px; display: flex; }
.nav span { flex: 1 1 auto; box-sizing: border-box; border: 3px solid var(--fg); margin-left: -3px; padding: 0 22px; display: flex; align-items: center; justify-content: center; font: 400 44px/1 "Ultra", Georgia, serif; white-space: nowrap; }
.nav span:first-child { margin-left: 0; }
.nav span.on { background: #E9A81C; border-color: #141414; color: #141414; position: relative; z-index: 1; }
.ftitle { left: 64px; top: 948px; width: 1072px; height: 132px; font: 400 76px/1.02 "Ultra", Georgia, serif; letter-spacing: -0.01em; overflow: hidden; display: -webkit-box; -webkit-box-orient: vertical; -webkit-line-clamp: 2; color: var(--fg); }
.fmeta { left: 64px; right: 64px; top: 1088px; height: 32px; display: flex; justify-content: space-between; font-weight: 600; font-size: 26px; color: var(--muted); }
.stripes { left: 0; right: 0; top: 1128px; height: 72px; background: linear-gradient(to bottom, ${STRIPES.map((c, i) => `${c} ${i * 25}%, ${c} ${(i + 1) * 25}%`).join(", ")}); }
`;

/** Shrinks each [data-fit] element until it fits its box without breaking a word, once the fonts are in. */
const FIT = `
const fit = (el, max, min) => { let s = max; el.style.fontSize = s + "px"; while (s > min && (el.scrollHeight > el.clientHeight + 1 || el.scrollWidth > el.clientWidth + 1)) { s -= 2; el.style.fontSize = s + "px"; } };
Promise.all([document.fonts.load('400 100px "Ultra"'), document.fonts.load('400 30px "Libre Franklin"'), document.fonts.load('600 24px "Libre Franklin"'), document.fonts.load('700 24px "Libre Franklin"')]).then(() => {
  document.querySelectorAll("[data-fit]").forEach((el) => fit(el, +el.dataset.fit, +(el.dataset.min || 24)));
  document.title = "ready";
});`;

/** The nameplate: top bar, the domain as a mast, a double rule, a dateline, a mustard strip. */
const top = (c) => `<div class="abs bar" style="top:0;height:14px"></div>
<p class="abs mast" data-fit="104" data-min="60">dario-loi.github.io</p>
<div class="abs bar" style="top:164px;height:9px"></div><div class="abs bar" style="top:179px;height:3px"></div>
<p class="abs dateline"><span>${esc(c.section)}</span><span>Dario Loi</span></p>
<div class="abs" style="left:0;right:0;top:273px;height:12px;background:#E9A81C"></div>`;

const page = (c, inner, foot) => `<!doctype html><meta charset="utf-8"><style>${CSS}${inner.css}</style><body class="${c.tone} ${c.tri}">
${top(c)}
<div class="abs band"${inner.bandStyle ? ` style="${inner.bandStyle}"` : ""}>${inner.html}</div>
<div class="abs bar" style="top:915px;height:12px"></div>
${foot}
<div class="abs stripes"></div>
<script>${FIT}</script></body>`;

const navFoot = (c) => `<div class="abs nav">${NAV.map(([label, section]) => `<span${c.section === section ? ' class="on"' : ""}>${label}</span>`).join("")}</div>`;

function titleCard(c) {
  // The headline runs across the band, so even "Publications." sets large; the complex panel
  // sits bottom right, the line of context bottom left. Home stacks the name tall beside a
  // taller complex.
  const inner = c.home
    ? { css: `.head { left: 64px; top: 30px; width: 520px; height: 420px; }
.sub { left: 64px; top: 468px; width: 520px; max-height: 140px; overflow: hidden; }
.panel { left: 616px; top: 40px; width: 520px; height: 550px; }`,
        html: `<h1 class="head" data-fit="212">Dario<br>Loi<span class="stop">.</span></h1><p class="sub">${esc(c.sub)}</p><div class="panel">${complexSvg(seedOf("/"), 48, 0.2, 106)}</div>` }
    : { css: `.head { left: 64px; top: 34px; width: 1072px; height: 290px; display: flex; align-items: center; }
.sub { left: 64px; top: 362px; width: 470px; max-height: 210px; overflow: hidden; font-size: 36px; }
.panel { left: 580px; top: 344px; width: 556px; height: 250px; }`,
        html: `<h1 class="head" data-fit="150"><span class="ht">${esc(c.title)}<span class="stop">.</span></span></h1>${c.sub ? `<p class="sub">${esc(c.sub)}</p>` : ""}<div class="panel">${complexSvg(seedOf(c.path))}</div>` };
  return page(c, inner, navFoot(c));
}

const entryFoot = (c) => `<p class="abs ftitle" data-fit="76" data-min="40">${esc(c.title)}<span class="stop">.</span></p>
<p class="abs fmeta"><span>${esc(c.sub ?? "")}</span><span>dario-loi.github.io</span></p>`;

/** A cover in the band: a full-bleed crop (img is already 1200x630) or a mounted picture. */
function coverCard(c, img, mount) {
  const html = mount
    ? `<img src="${url(img)}" alt="" style="position:absolute;left:${Math.round((W - mount.w) / 2)}px;top:${Math.round((BH - mount.h) / 2)}px;width:${mount.w}px;height:${mount.h}px;outline:3px solid #141414;display:block">`
    : `<img src="${url(img)}" alt="" style="display:block;width:${W}px;height:${BH}px">`;
  return page(c, { css: "", html, bandStyle: mount ? "background:var(--wall)" : "" }, entryFoot(c));
}

// ---- render ------------------------------------------------------------------------------

function shoot(html, tmp, name) {
  const page = join(tmp, `${name}.html`), png = join(tmp, `${name}.png`);
  writeFileSync(page, html);
  execFileSync(chromium, ["--headless=new", "--hide-scrollbars", "--no-sandbox", "--disable-gpu", "--force-device-scale-factor=1", `--window-size=${W},${H}`, "--virtual-time-budget=5000", `--screenshot=${png}`, url(page)], { stdio: "ignore" });
  return png;
}

mkdirSync(outDir, { recursive: true });
const tmp = mkdtempSync(join(tmpdir(), "og-"));
const manifest = {};
const log = [];

const MAST_ALT = "Under a newspaper nameplate reading dario-loi.github.io, with double rules and a mustard strip,";
const STRIPE_ALT = "and colored stripes along the bottom";

async function save(card, buf, ext, alt, aliases = []) {
  const meta = await sharp(buf).metadata();
  if (meta.width !== W || meta.height !== H) throw new Error(`${card.path}: rendered ${meta.width}x${meta.height}`);
  let out;
  if (ext === "png") out = await sharp(buf).png({ palette: true, quality: 92, effort: 10, colors: 128 }).toBuffer();
  else for (const q of [90, 86, 82, 76, 70]) { out = await sharp(buf).jpeg({ quality: q, mozjpeg: true }).toBuffer(); if (out.length < 380_000) break; }
  const key = keyOf(card.path), file = card.home ? "og.png" : `${key}.${ext}`;
  writeFileSync(card.home ? join(root, "public", file) : join(outDir, file), out);
  const src = card.home ? "/og.png" : `/og/${file}`;
  for (const p of [card.path, ...aliases]) manifest[p] = { src, type: ext === "png" ? "image/png" : "image/jpeg", width: W, height: H, alt };
  log.push(`${card.path.padEnd(48)} ${src.padEnd(56)} ${(out.length / 1024).toFixed(0)} KB`);
}

const wanted = (c) => only.length === 0 || only.includes(keyOf(c.path)) || (c.home && only.includes("og"));
const titleAlt = (c) => `${c.title}. ${c.sub ? `${c.sub}. ` : ""}${MAST_ALT} the title is set large beside a drawing of a Vietoris-Rips complex, above a row of section names ${STRIPE_ALT}.`;

try {
  for (const c of PAGES.filter(wanted)) {
    const buf = readFileSync(shoot(titleCard(c), tmp, keyOf(c.path) || "home"));
    await save(c, buf, "png", titleAlt(c), c.also);
  }
  for (const c of entryCards().filter(wanted)) {
    if (!c.cover) {
      const buf = readFileSync(shoot(titleCard({ ...c, sub: c.sub ?? "" }), tmp, keyOf(c.path)));
      await save(c, buf, "png", titleAlt({ ...c, sub: c.sub ?? "" }));
      continue;
    }
    const alt = `${c.title}. ${c.alt ?? ""} ${MAST_ALT} the cover fills the middle, with the title below ${STRIPE_ALT}.`.replace(/\s+/g, " ");
    const meta = await sharp(c.cover).metadata();
    const name = keyOf(c.path);
    // A figure card has a dark margin around its picture; trim it so the picture itself is mounted.
    const trimmed = /(-card|-samples)\.webp$/.test(c.cover);
    if (!trimmed && meta.width >= W) {
      const h = Math.round((meta.height * W) / meta.width);
      const top = Math.round(Math.max(0, h - BH) * (FOCUS[c.id] ?? FOCUS.default));
      const img = join(tmp, `${name}-cover.png`);
      await sharp(c.cover).resize({ width: W }).extract({ left: 0, top, width: W, height: BH }).png().toFile(img);
      await save(c, readFileSync(shoot(coverCard(c, img), tmp, name)), "jpg", alt);
    } else {
      const img = join(tmp, `${name}-cover.png`);
      const info = trimmed
        ? await sharp(c.cover).trim({ threshold: 12 }).png().toFile(img)
        : await sharp(c.cover).png().toFile(img);
      const k = Math.min(1, 1072 / info.width, 546 / info.height);
      const mount = { w: Math.round(info.width * k), h: Math.round(info.height * k) };
      await save(c, readFileSync(shoot(coverCard(c, img, mount), tmp, name)), "jpg", alt.replace("the cover fills the middle", "the cover hangs on a pale gallery wall in the middle"));
    }
  }
} finally {
  rmSync(tmp, { recursive: true, force: true });
}

if (only.length === 0) {
  // A full run owns src/data/og.json; a filtered run merges into it.
  const sorted = Object.fromEntries(Object.entries(manifest).sort(([a], [b]) => a.localeCompare(b)));
  writeFileSync(join(root, "src/data/og.json"), JSON.stringify(sorted, null, 2) + "\n");
} else {
  const f = join(root, "src/data/og.json");
  const prev = existsSync(f) ? JSON.parse(readFileSync(f, "utf8")) : {};
  writeFileSync(f, JSON.stringify({ ...prev, ...manifest }, null, 2) + "\n");
}
console.log(log.join("\n"));
