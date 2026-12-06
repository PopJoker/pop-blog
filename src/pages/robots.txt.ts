import type { APIRoute } from 'astro';

export const GET: APIRoute = ({ site }) => new Response(
	`User-agent: *\nAllow: /\nDisallow: ${import.meta.env.BASE_URL}admin/\nSitemap: ${new URL(`${import.meta.env.BASE_URL}sitemap-index.xml`, site)}`,
	{ headers: { 'Content-Type': 'text/plain; charset=utf-8' } },
);
