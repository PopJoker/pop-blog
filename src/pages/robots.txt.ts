import type { APIRoute } from 'astro';

export const GET: APIRoute = ({ site }) => new Response(
	`User-agent: *\nAllow: /\nSitemap: ${new URL('/pop-blog/sitemap-index.xml', site)}`,
	{ headers: { 'Content-Type': 'text/plain; charset=utf-8' } },
);
