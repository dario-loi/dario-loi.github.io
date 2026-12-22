// Every page as Markdown: after the build, each dist/**/index.html that has no hand-made
// index.md next to it (papers, projects, posts, and the home page have their own, from
// src/lib/llms.ts) gets one converted from its <main>. With the Cloudflare rewrite rule that
// serves <page>/index.md to requests asking for text/markdown, an agent can read any page of
// the site, list pages included, as Markdown. Scripts, styles, SVG drawings, buttons, forms,
// and anything hidden or marked data-ply-no-md are left out; links and images become absolute.
import { existsSync, readdirSync, readFileSync, statSync, writeFileSync } from "node:fs";
import { join, relative } from "node:path";
import { fileURLToPath } from "node:url";
import { parse } from "node-html-parser";
import { NodeHtmlMarkdown } from "node-html-markdown";

const drop = "script, style, svg, noscript, template, button, form, dialog, [hidden], [aria-hidden=true], [data-ply-no-md], .ply-sr-only, .ply-visually-hidden";

const nhm = new NodeHtmlMarkdown({ bulletMarker: "-", emDelimiter: "*", maxConsecutiveNewlines: 2, useInlineLinks: true });

function pages(dir, out = []) {
  for (const name of readdirSync(dir)) {
    const p = join(dir, name);
    if (statSync(p).isDirectory()) pages(p, out);
    else if (name === "index.html") out.push(p);
  }
  return out;
}

export function pageMarkdown({ site, skip = [] }) {
  return {
    name: "page-markdown",
    hooks: {
      "astro:build:done": ({ dir, logger }) => {
        const root = fileURLToPath(dir);
        let made = 0;
        for (const file of pages(root)) {
          const md = file.replace(/index\.html$/, "index.md");
          const path = `/${relative(root, file).replace(/index\.html$/, "")}`.replace(/\\/g, "/");
          if (existsSync(md) || skip.some((s) => path.startsWith(s))) continue;
          const doc = parse(readFileSync(file, "utf8"));
          const url = new URL(path, site).href;
          const main = doc.querySelector("main");
          if (!main) {
            // An old address that only redirects: say where the page went, so an agent asking
            // for Markdown here gets an answer rather than a 404.
            const to = doc.querySelector('link[rel="canonical"]')?.getAttribute("href");
            if (to) {
              writeFileSync(md, `# Moved\n\nThis page moved to ${new URL(to, url).href}\n`);
              made++;
            }
            continue;
          }
          for (const el of main.querySelectorAll(drop)) el.remove();
          // Inline pieces set side by side by CSS (a date and a license, a row of links) would run
          // together as text; a space after each keeps them apart. Code is left as it is.
          for (const el of main.querySelectorAll("span, a, time, small, abbr, data")) if (!el.closest("pre, code")) el.insertAdjacentHTML("afterend", " ");
          for (const a of main.querySelectorAll("a[href]")) a.setAttribute("href", new URL(a.getAttribute("href"), url).href);
          for (const img of main.querySelectorAll("img[src]")) img.setAttribute("src", new URL(img.getAttribute("src"), url).href);
          const title = doc.querySelector("title")?.text.trim() ?? path;
          // Outside code fences: drop the spaces added above where they land before punctuation
          // or at a line's end (two spaces, a Markdown line break, stay).
          const body = nhm
            .translate(main.innerHTML)
            .split(/(^```[\s\S]*?^```$)/m)
            .map((part, i) => (i % 2 ? part : part.replace(/ +([,.;:)])/g, "$1").replace(/([^ ]) \n/g, "$1\n").replace(/([^ ]) $/gm, "$1")))
            .join("")
            .replace(/\n{3,}/g, "\n\n")
            .trim();
          const head = body.startsWith("# ") ? "" : `# ${title}\n\n`;
          writeFileSync(md, `${head}${body}\n\n---\n\nPage: ${url}\nFrom ${new URL("/", site).href} (index of the whole site: ${new URL("/llms.txt", site).href}).\n`);
          made++;
        }
        logger.info(`${made} pages converted to Markdown`);
      },
    },
  };
}
