// Facts about the person and the site, in one place. Pages read from here; nothing else
// hard-codes a name, an address, or a profile link.
import { existsSync } from "node:fs";
import { join } from "node:path";

export const person = {
  name: "Dario Loi",
  role: "Ph.D. student in Computer Engineering",
  affiliation: "Northeastern University",
  city: "Boston",
  lab: { name: "Mentis Laboratory", href: "https://mentis.info/" },
  /** Research areas, as the lab's team page lists them, for search engines. */
  topics: ["Topological deep learning", "Sheaf neural networks", "Graph neural networks", "Simplicial complexes", "Machine learning", "Geometric deep learning"],
  alumniOf: "Sapienza University of Rome",
  /** A square headshot in public/, for search engines; the pages do not show it. */
  photo: "/dario-loi.jpg",
  /** The terms for the photo, shown on the privacy page (#photo) and carried in its metadata. */
  photoRights: {
    notice: "\u00A9 2026 Dario Loi",
    terms: "Permission granted to reproduce for press, event programs, and speaker biographies with attribution. All other rights reserved.",
    page: "/privacy/#photo",
  },
  /** The one-line description under the name, in search results, and in link previews. */
  lede: "Ph.D. student in Computer Engineering at Northeastern University, working on topological deep learning and sheaf neural networks.",
  /** The address is split so it never appears whole in the HTML; js builds the mailto on use. */
  email: { user: "loi.d", domain: "northeastern.edu" },
  profiles: {
    scholar: "https://scholar.google.com/citations?user=r0Ty-c8AAAAJ",
    github: "https://github.com/dario-loi",
    linkedin: "https://www.linkedin.com/in/dario-loi",
    openreview: "https://openreview.net/profile?id=~Dario_Loi1",
    orcid: "https://orcid.org/0009-0006-3753-5668",
    dblp: "https://dblp.org/pid/409/1780.html",
    semanticscholar: "https://www.semanticscholar.org/author/2381985459",
    scopus: "https://www.scopus.com/authid/detail.uri?authorId=60116072400",
    wikidata: "https://www.wikidata.org/wiki/Q142164401",
    openalex: "https://openalex.org/A5119833556",
    arxiv: "https://arxiv.org/a/loi_d_1",
    huggingface: "https://huggingface.co/Neervana",
    mentis: "https://mentis.info/team/dario-loi/",
  },
};

export const siteMeta = {
  title: "Dario Loi",
  description: `${person.name}, ${person.lede}`,
  repo: "https://github.com/dario-loi/dario-loi.github.io",
  polytope: "https://darioloi.com/polytope/",
};

// The CV PDF lives at public/<file>. Until it exists, CV buttons open the CV page instead of a
// download, so no button on the site points at a missing file.
const cvFile = "dario-loi-cv.pdf";
export const cv = {
  page: "/cv/",
  pdf: existsSync(join(process.cwd(), "public", cvFile)) ? `/${cvFile}` : undefined,
};

// Umami Cloud, cookieless. The website id is public (it ships in every page); a build can
// override it with PUBLIC_UMAMI_WEBSITE_ID, and the script only ever runs on the domain below.
export const analytics = {
  websiteId: (import.meta.env.PUBLIC_UMAMI_WEBSITE_ID as string | undefined) || "1158556e-ddfc-4ca8-8640-44e08ebca4ad",
  // Served first-party by the Cloudflare Worker in workers/umami-proxy (same origin, so no
  // extra connection, and ad blockers keyed on cloud.umami.is leave it alone).
  src: "/a/s.js",
  hostUrl: "https://darioloi.com/a",
  domains: "darioloi.com",
};
