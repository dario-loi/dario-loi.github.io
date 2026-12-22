// Each project as a clean Markdown file, /projects/<id>/index.md, for agents and language-model
// tools; the project's HTML page links to it (rel="alternate"). Built by src/lib/llms.ts.
import type { APIRoute, GetStaticPaths } from "astro";
import { entries } from "../../../lib/content";
import { projectDocument } from "../../../lib/llms";

export const getStaticPaths = (async () => (await entries("projects")).map((project) => ({ params: { id: project.id }, props: { project } }))) satisfies GetStaticPaths;

export const GET: APIRoute = ({ props }) =>
  new Response(projectDocument(props.project), { headers: { "Content-Type": "text/markdown; charset=utf-8" } });
