// Each blog post as a clean Markdown file, /blog/<id>/index.md, for agents and language-model
// tools; the post's HTML page links to it (rel="alternate"). Built by src/lib/llms.ts.
import type { APIRoute, GetStaticPaths } from "astro";
import { entries } from "../../../lib/content";
import { postDocument } from "../../../lib/llms";

export const getStaticPaths = (async () => (await entries("blog")).map((post) => ({ params: { id: post.id }, props: { post } }))) satisfies GetStaticPaths;

export const GET: APIRoute = ({ props }) =>
  new Response(postDocument(props.post), { headers: { "Content-Type": "text/markdown; charset=utf-8" } });
