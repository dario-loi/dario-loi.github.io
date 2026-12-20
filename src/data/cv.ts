// The CV: one entry per role or degree, newest first. The Atlas orders its route by `from`.
// Dates are "YYYY-MM"; `to: "now"` marks a current entry. Entries with `draft: true` show only
// under `astro dev` until their facts are confirmed.
export interface CvEntry {
  title: string;
  org: string;
  /** Three kinds at most, so the filter above the list stays one short row. */
  kind: "Education" | "Experience" | "Conference";
  place: string;
  lat: number;
  lon: number;
  from: string;
  to?: string;
  /** One or two plain sentences about what you did. */
  text?: string;
  /** The program, event, or conference site, linked under the entry. */
  href?: string;
  /** Ids of my papers presented there, linked under the entry to their pages on this site. */
  papers?: string[];
  draft?: boolean;
}

/** One line of the Honors and awards section. */
export interface Award { text: string; year: string }
/** One line of the Service section: a role with its organization and years, or the reviewed venues. */
export interface ServiceRole { role: string; org: string; years: string }
/** One group of the Skills section. */
export interface SkillGroup { name: string; items: string[] }

const BOSTON = { place: "Boston, United States", lat: 42.34, lon: -71.09 };
const ARLINGTON = { place: "Arlington, United States", lat: 38.88, lon: -77.1 };
const ROME = { place: "Rome, Italy", lat: 41.9, lon: 12.51 };
const PISA = { place: "Pisa, Italy", lat: 43.72, lon: 10.4 };
const XIAN = { place: "Xi'an, China", lat: 34.25, lon: 108.98 };
const RIO = { place: "Rio de Janeiro, Brazil", lat: -22.91, lon: -43.17 };
const TRONDHEIM = { place: "Trondheim, Norway", lat: 63.43, lon: 10.4 };
const OXFORD = { place: "Oxford, United Kingdom", lat: 51.75, lon: -1.26 };
const ROCCELLA = { place: "Roccella Ionica, Italy", lat: 38.32, lon: 16.4 };

const all: CvEntry[] = [
  {
    title: "Learning on Graphs Conference (LoG 2026)",
    href: "https://logconference.org/",
    org: "Northeastern University",
    kind: "Conference",
    ...BOSTON,
    from: "2026-11",
    text: "November 20-22, 2026.",
  },
  {
    title: "METACOG-26",
    href: "https://metacognition.syracuse.edu/metacog-26-symposium-on-artificial-metacognition/",
    papers: ["metacognitive-tta", "metacognitive-ad"],
    org: "AAAI Fall Symposium on Artificial Metacognition",
    kind: "Conference",
    ...ARLINGTON,
    from: "2026-11",
    text: "Presented A Metacognitive Framework for Test-Time Adaptation (November 5-7, 2026). Top 3 paper out of 27.",
  },
  {
    title: "Ph.D. in Computer Engineering",
    href: "https://ece.northeastern.edu/academics/graduate-studies/phd-cmpe/",
    org: "Northeastern University",
    kind: "Education",
    ...BOSTON,
    from: "2026-09",
    to: "now",
    text: "Research on sheaf neural networks, with work on graph and simplicial learning.",
  },
  {
    title: "Topological Deep Learning Challenge 2026",
    href: "https://www.khoury.northeastern.edu/event/the-boston-tag-party-faculty-conference/2026-08-19/",
    papers: ["tdl-challenge-2026"],
    org: "2nd Conference on Topology, Algebra, and Geometry in Data Science (TAG-DS 2026)",
    kind: "Conference",
    ...BOSTON,
    from: "2026-08",
    text: "Placed first of 37 in the graph neural network track, with Gabriele Onorato. The team also received an Excellent portfolio honorable mention.",
  },
  {
    title: "FUSION 2026",
    href: "https://www.ntnu.edu/fusion2026/",
    org: "International Conference on Information Fusion",
    kind: "Conference",
    ...TRONDHEIM,
    from: "2026-06",
    text: "Presented Decision-Driven Credal Information Fusion on behalf of its authors.",
  },
  {
    title: "ICLR 2026",
    href: "https://iclr.cc/Conferences/2026",
    papers: ["implicit-inversion-clip"],
    org: "International Conference on Learning Representations",
    kind: "Conference",
    ...RIO,
    from: "2026-04",
    text: "Poster: Implicit Inversion turns CLIP into a Decoder.",
  },
  {
    title: "Research intern",
    href: "https://www.evidence.eu.com/",
    org: "Evidence Srl",
    kind: "Experience",
    ...PISA,
    from: "2025-12",
    to: "2026-06",
    text: "Prototyped an LLM agent for Simulink-style control diagrams, scaling reliable output from 5 to 100+ blocks. Built the pipeline in vLLM, LangChain, and LangGraph using structured outputs and a custom DSL.",
  },
  {
    title: "Python instructor",
    href: "https://www.mondodigitale.org/",
    org: "Fondazione Mondo Digitale",
    kind: "Experience",
    ...ROME,
    from: "2025-09",
    to: "2025-12",
    text: "Taught all 80 in-person hours of a free 160-hour Python course for 20+ participants in Tor Bella Monaca, guiding students through a final project and certificate.",
  },
  {
    title: "ROCKIN' AI 2.0",
    href: "https://sites.google.com/view/rockinai2025",
    org: "Roccella Conference on Inference and AI",
    kind: "Conference",
    ...ROCCELLA,
    from: "2025-09",
  },
  {
    title: "Oxford Machine Learning Summer School (OxML)",
    href: "https://www.oxfordml.school/",
    org: "Summer school, Representation Learning and Generative AI",
    kind: "Education",
    ...OXFORD,
    from: "2025-08",
  },
  {
    title: "Summer camp, Information Technology",
    href: "https://en.xjtu.edu.cn/",
    org: "Xi'an Jiaotong University",
    kind: "Education",
    ...XIAN,
    from: "2025-07",
    to: "2025-08",
    text: "One of 10 students selected across Sapienza's Faculty of Information Engineering, Informatics, and Statistics.",
  },
  {
    title: "Research assistant, AutoBench",
    papers: ["autobench"],
    org: "DIAG, Sapienza University of Rome, with eZecute S.R.L.",
    kind: "Experience",
    ...ROME,
    from: "2025-07",
    to: "2025-10",
    text: "Ranked LLMs using PageRank and Rank Centrality over mutual peer evaluations across 12 open models. Designed the experiments and wrote the paper, reaching a 0.78 Spearman correlation with MMLU-Pro.",
  },
  {
    title: "Honors Program, M.S.",
    org: "Sapienza University of Rome",
    kind: "Experience",
    ...ROME,
    from: "2025-01",
    to: "2025-10",
    text: "Researched text-to-image generation from a frozen CLIP model without a decoder or fine-tuning at OmnAI Lab with Prof. Iacopo Masi.",
  },
  {
    title: "Teaching assistant, Computer Architecture I and II",
    org: "Sapienza University of Rome",
    kind: "Experience",
    ...ROME,
    from: "2024-05",
    to: "2024-09",
    text: "Led labs on logic gates, registers, counters, RISC-V, pipelines, caches, and custom instructions for 30-40 students. Graded exams and homework, ran review sessions, and held one-on-one office hours.",
  },
  {
    title: "Computer vision software engineer",
    href: "https://www.sasa-aerospace.it/",
    org: "Sapienza Flight Team",
    kind: "Experience",
    ...ROME,
    from: "2023-10",
    to: "2024-06",
    text: "Built a real-time YOLOv8 pipeline to detect payload drop sites from a drone in flight for SUAS 2024, delivering the team's first successful in-flight target detection.",
  },
  {
    title: "M.S. in Computer Science",
    href: "https://corsidilaurea.uniroma1.it/en/course/33508",
    org: "Sapienza University of Rome",
    kind: "Education",
    ...ROME,
    from: "2023-09",
    to: "2025-10",
    text: "GPA 29.8/30 (3.98/4.0), 110/110 cum laude. Thesis: hiding target nodes from overlapping community detection with deep reinforcement learning.",
  },
  {
    title: "Honors Program, B.S.",
    org: "Sapienza University of Rome",
    kind: "Experience",
    ...ROME,
    from: "2022-03",
    to: "2023-07",
    text: "One of seven students selected for Sapienza's honors program (Percorso d'Eccellenza). Researched motion video super-resolution with Prof. Danilo Avola, replacing optical flow with SIFT-based homographic alignment to run faster on CPU and edge hardware.",
  },
  {
    title: "B.S. in Applied Computer Science and Artificial Intelligence",
    href: "https://corsidilaurea.uniroma1.it/en/course/33502",
    org: "Sapienza University of Rome",
    kind: "Education",
    ...ROME,
    from: "2020-09",
    to: "2023-07",
    text: "GPA 28.4/30 (3.79/4.0), 110/110 cum laude.",
  },
];

export const awards: Award[] = [
  { text: "First of 37 in the graph neural network track and Excellent portfolio honorable mention, Topological Deep Learning Challenge", year: "2026" },
  { text: "Top 3 of 27 papers, AAAI Fall Symposium on Artificial Metacognition (METACOG-26)", year: "2026" },
  { text: "One of 10 students selected across Sapienza's I3S faculty, Xi'an Jiaotong University summer camp", year: "2025" },
  { text: "Honors Program, Sapienza University of Rome: B.S. (one of seven selected) and M.S.", year: "2022 to 2025" },
];

/** Venues he reviews for; no years are recorded. */
export const reviewing: string[] = ["ICLR", "TMLR", "KDD", "ECML-PKDD", "WWW", "INFOCOM", "MILCOM", "ICASSP", "AAAI", "CIKM", "TKDD"];

export const service: { reviewer: string[]; roles: ServiceRole[] } = {
  reviewer: reviewing,
  roles: [
    { role: "Thesis supervision, anomaly detection research (Galiazzo et al., METACOG-26)", org: "Northeastern University", years: "2026" },
    { role: "Department student representative", org: "Computer Science Department, Sapienza University of Rome", years: "2020 to 2023" },
    { role: "Faculty student representative", org: "Sapienza University of Rome", years: "2022 to 2025" },
  ],
};

export const skills: SkillGroup[] = [
  { name: "Programming", items: ["Python", "C++", "C", "CUDA", "Java", "SQL", "Git", "Linux", "Docker", "SLURM", "Weights & Biases"] },
  { name: "Machine learning", items: ["PyTorch", "PyTorch Geometric", "TopoX", "Hugging Face", "LangGraph", "LangChain", "vLLM"] },
];

/** A stable anchor for an entry on the CV page: the slug of its title and its start date. */
export const cvAnchor = (e: Pick<CvEntry, "title" | "from">) =>
  `${e.title.toLowerCase().replace(/[^a-z0-9]+/g, "-").replace(/^-|-$/g, "")}-${e.from}`;

export const cvEntries = all.filter((e) => import.meta.env.DEV || !e.draft);
