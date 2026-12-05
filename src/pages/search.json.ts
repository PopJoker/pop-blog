import type { APIRoute } from 'astro';
import { getCollection } from 'astro:content';

export const GET: APIRoute = async () => {
	const posts = await getCollection('blog', ({ data }) => !data.draft);
	const base = import.meta.env.BASE_URL;
	const index = posts.map((post) => ({
		title: post.data.title,
		date: post.data.date.toISOString(),
		summary: post.data.summary ?? '',
		tags: post.data.tags,
		slug: post.id,
		url: `${base}blog/${post.id}/`,
	}));
	return new Response(JSON.stringify(index), {
		headers: { 'Content-Type': 'application/json; charset=utf-8' },
	});
};
