# dario-loi.github.io

Personal academic site of Dario Loi, built with [Astro](https://astro.build) and
[Polytope](https://dario-loi.github.io/polytope/), and deployed to GitHub Pages.

## Develop

```sh
npm install
npm run dev       # http://localhost:4321, drafts included
npm run build     # static site in dist/ plus the search index (dist/pagefind), drafts left out
npm run check     # type-check Astro and TypeScript
npm run design:check   # fails if DESIGN.md is older than the installed Polytope
```

Node 22.12 or newer.

A production build leaves drafts out and rewrites `.astro/` without them. A dev server left
running during `npm run build` then fails on draft pages until you save a draft or restart the
server.

Search needs the index that `npm run build` writes (Pagefind runs after Astro). Under `npm run dev`
the field opens but reports that search is not available; use `npm run build && npm run preview`
to try it. Each page's `<main>` is indexed when its layout is given a `kind` (Papers, Projects,
Posts, CV, Topics, Pages); a page without one, such as the 404, privacy, and search pages, stays out.

## Add content

Everything a visitor reads is a file. Adding one needs no layout changes.

| What | Where | Notes |
|---|---|---|
| Blog post | `src/content/blog/<slug>.md` or `.mdx` | `title`, `description`, `date`, optional `tags`, `cover`. `writing-on-this-site.mdx` shows every component a post can use. |
| Publication | `src/content/publications/<slug>.mdx` | Authors, venue, abstract, links, and BibTeX in the front matter; `selected: true` puts it on the home page. Google Scholar meta tags are written from it. |
| Project | `src/content/projects/<slug>.md` | `featured: true` puts it on the home page. |
| CV entry | `src/data/cv.ts` | One object per role or degree, with coordinates for the Atlas globe. |
| CV PDF | `public/dario-loi-cv.pdf` | When the file exists, CV buttons download it; until then they open the CV page. |
| Name, links, email | `src/site.ts` | |

Prose in the front matter (a paper's `tldr`, `abstract`, and figure caption) takes `$math$`,
`*italic*`, `**bold**`, and `***both***`; elsewhere a post or entry is Markdown.

Any entry with `draft: true` renders under `npm run dev` with a Draft label and is left out of
the production build, the sitemap, and the RSS feed. Without a `cover` image, a card draws a
Vietoris-Rips complex seeded from the file name, so every entry gets its own figure.

## Topics

A paper lists up to three broad topics by name (`topics:` in its front matter), from the list in
`src/data/topics.ts`. They show as tags under the abstract, and each tag links to the topic's own
page (`/publications/topics/<slug>/`), which lists every paper on it; `/publications/topics/` lists
them all. A topic's description is about the field, not about the papers under it. `keywords:`
are the paper's narrower search terms: they go into its schema.org record and the PDF, and are
not shown.

## Models and plots on a paper page

A paper's front matter can name a working model (`widget:`), a small interactive drawing shown in
the margin beside the abstract. The models live in `src/components/widgets`, share one frame
(`Model.astro`), and are listed in `index.ts`. A model illustrates the paper's mechanism with
formulas computed in the browser, and its caption says it is not the paper's data. It is a draft
until the entry sets `widgetLive: true`: drafts show under `npm run dev` only.

Plots are Polytope `BarPlot` and `LinePlot` components, one per figure in `src/components/charts`,
with the numbers as a typed const and the paper table cited in a comment. The MDX page imports the
component and passes `alt`, which `src/lib/llms.ts` turns into a "[Figure: ...]" line for
`llms.txt`. A figure with no matching plot component (the GraphUniverse ranges) is built from the
plot parts in the same folder.

## References on a paper page

A paper page lists the works its body cites or discusses under "References", from
`src/content/publications/<id>.refs.json`: one entry per work, with its official BibTeX and the
address it was copied from (`source`). Take entries from the version of record: Crossref
(`curl -sLH "Accept: application/x-bibtex" https://doi.org/<doi>`), the proceedings site (NeurIPS,
ICLR, PMLR, CVF, ACL Anthology), or arXiv for a preprint. DBLP and OpenReview block scripts, so
an entry built in OpenReview's format says "constructed" in its `source`; check those by hand.

Each string in an entry's `cite` ("Bodnar et al., 2022", "Pei et al. (2020)") is linked in the
body to the entry, at build time (`src/lib/hast-cite-links.mjs`). The entries also become the
paper record's schema.org `citation` and a References list in the paper's Markdown and in
`llms-full.txt`. The dev server keeps a compiled body until its `.mdx` changes, so restart it
(`npx astro dev stop`, then `npm run dev`) after editing a `.refs.json`.

## Paper PDFs

The site hosts a copy of each paper's PDF at `public/publications/<slug>/<slug>.pdf`, since
Google Scholar lists a page as a version of a paper only when the PDF is on the same site. Each
copy has a record, `src/content/publications/<slug>.pdf.json`, naming its source and which version
of it was copied.

```sh
npm run papers:check                        # which sources have a newer version
npm run papers:sync -- <slug>               # copy the newer version in, compressed
npm run papers:sync -- <slug> --from <file> # the same from a PDF downloaded by hand
npm run papers:sync -- <slug> --source <url>  # a new paper's first copy
npm run papers:meta [-- <slug>]             # write the entry's title, authors, and summary into the PDF
```

A sync compresses with Ghostscript at full resolution and the highest JPEG quality, then
re-encodes large palette images with `scripts/pdf-palette.py`, which needs `pikepdf` and `Pillow`
(`python3 -m venv .venv && .venv/bin/pip install pikepdf pillow`). Last, `scripts/pdf-meta.py`
writes the entry's title, authors, summary, and keywords into the PDF, which LaTeX leaves blank:
Google titles a PDF result from them, and reference managers fill a record from them. Run
`papers:meta` after changing those fields. The Paper sources workflow
(`.github/workflows/papers.yml`) runs the check every Monday and opens an issue when a source
changes. It does not commit anything.

## Share cards

Every page shares a 1200x1200 image (Open Graph and Twitter). `npm run og` renders them into
`public/og/` (the home card is `public/og.png`) with headless Chromium and writes
`src/data/og.json`, which `Base.astro` reads by path along with each card's size. The middle
1200x630 strip (y = 285 to 915) holds the whole message, because X, LinkedIn, and Facebook
center-crop to about 1.91:1. The bands above and below complete the square for Google, Slack,
and chat apps: a nameplate on top and Atari stripes at the bottom. Pages with no picture (home,
CV, lists, topics, privacy) get a title card: an Ultra headline with the tomato full stop beside
a complex seeded from the page path, over a row of section names. A paper or project with a
cover shows it in the strip, cropped to 1200x630 when the cover is at least 1200px wide, and
hung at native size on a gallery wall when it is smaller, so nothing is stretched. The title
and venue sit below. An entry with no cover gets a title card; drafts get none. Run `npm run og`
after adding or retitling a page, entry, topic, or cover, and commit the output. `CHROMIUM`
names the browser binary if it is not `chromium`. Set a crop's focal point in `FOCUS` in
`scripts/og.mjs`.

## Search engines and language models

Every page carries schema.org records built from the collections (`src/lib/schema.ts`): the
person, the site, each paper, project, and post, and each list page. They point at one another
by `@id`, so a paper's author is the person on the home page. A paper's `sameAs` field lists
other pages for the same paper, such as the lab's, and joins its DOI, arXiv, and Scholar links
in the record. A paper page also says when it last changed, from git, as the sitemap does. `/llms.txt` and `/llms-full.txt`
(`src/lib/llms.ts`) give the same content as Markdown, and the full version adds every abstract
and BibTeX entry.

After each deploy, the workflow sends the pages that were added, changed, or dropped to
[IndexNow](https://www.indexnow.org), which passes them to Bing, Yandex, Seznam, Naver, and Yep
(`scripts/indexnow.mjs`; the key is `public/<key>.txt`). A manual run of the deploy workflow with
"all" checked sends every page. Google does not use IndexNow; Search Console covers it.

The sitemap lists each page's pictures as well, for Google Images.

Each list has an RSS feed once it has an entry: `/publications/rss.xml` (with abstracts, and
the hosted PDF as each item's enclosure), `/projects/rss.xml`, and `/rss.xml` for the blog. Pages
advertise them in the head and the footer.

## Analytics

[Umami Cloud](https://umami.is), cookieless: no cookies, nothing stored on the visitor's device,
so no consent banner. Do Not Track is not honored (`data-do-not-track="false"`): nothing is stored, so there is nothing to switch off. `data-performance="true"` records page-load timings (Core Web Vitals), shown under the Performance tab. The website id lives in `src/site.ts` (it is public;
every page carries it). The repository variable `UMAMI_WEBSITE_ID` (Settings > Secrets and
variables > Actions > Variables) overrides it at build time. The script runs only on
`dario-loi.github.io`, never on localhost or previews.

Custom events, each with `page`, `source` (the referrer: `direct`, a host name, or
`internal:/path`), any `utm_*` parameters, and `placement` (where on the page the link sits):

| Event | Fired by |
|---|---|
| `cv-download` | A link to the CV PDF |
| `cv-view` | A link to the CV page (top bar, menu, home) |
| `email` | An email link (the address is assembled in the browser on use, never written in the HTML) |
| `profile-link` | Google Scholar, GitHub, LinkedIn, ORCID links (`label` names which) |
| `paper-link` | OpenReview, PDF, arXiv, Code on a paper page (`label`) |
| `bibtex-copy` | The Copy button on a paper's BibTeX (`label` is the paper) |
| `citation-download` | The Download .bib and Download .ris buttons under a paper's BibTeX (`label` is `bib` or `ris`) |
| `project-link` | Links on a project page (`label`) |
| `open-post`, `open-publication`, `open-project` | Following a card to its page (`label` is the entry) |
| `open-topic` | A topic tag or a topic in the topics index (`label` is the topic) |
| `open-latest` | An item in the home page's Latest column (`label` is the entry) |
| `widget-interact` | First pointer, key, or input use of an interactive figure, once per figure per page view (`label` is its `data-model` name, e.g. `tta-gate`) |
| `read-end` | The end of a post, paper, or project body scrolls into view, once per page view, not when the page fits without scrolling (`label` is the entry slug) |
| `not-found` | The 404 page loads (`path` is the address asked for) |
| `outbound` | A link to another host that carries no `data-track` (`label` is the host without `www.`) |
| `theme-toggle` | The theme switch (`label` is the new theme, `light` or `dark`) |
| `search-open` | The search field gains focus (or the search page opens it) |
| `search-results` | A query settles, once per pause in typing (`bucket` is `0`, `1-5`, or `6+` results) |
| `search-select` | A result is followed (`kind` is the page kind, such as `Papers`, or `all` for the All results link; `label` is the path of the page opened) |

Search never records what a visitor types. Polytope's `<ply-search>` events carry no query text, `src/scripts/track.ts` forwards only the three fields above, and the analytics script drops query strings from every address (`data-exclude-search`), so `/search/?q=` is recorded as `/search/`.

In Umami, open Events, pick an event, and break it down by any of these properties.

## Design system

The look comes entirely from `@dario-loi/polytope`. `DESIGN.md` and `.impeccable/design.json`
are copies of Polytope's; refresh them after upgrading with `npx @dario-loi/polytope`.
`PRODUCT.md` records who the site is for and what it must do.

## License

Code under the [MIT License](LICENSE.md). Polytope is Apache 2.0.
