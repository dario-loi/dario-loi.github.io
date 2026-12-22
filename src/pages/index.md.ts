// The home page as Markdown, /index.md: the llms.txt index, so an agent that asks for the home
// page as text/markdown (the Cloudflare rewrite rule sends it here) gets the map of the site.
import type { APIRoute } from "astro";
import { llms } from "../lib/llms";

export const GET: APIRoute = async () =>
  new Response(await llms(false), { headers: { "Content-Type": "text/markdown; charset=utf-8" } });
