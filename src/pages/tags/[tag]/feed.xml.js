import { getCollection } from 'astro:content';
import rss from '@astrojs/rss';
import { SITE_TITLE } from '../../../consts';
import { slugify } from '../../../utils/slug';

const base = import.meta.env.BASE_URL;

export async function getStaticPaths() {
	const posts = await getCollection('blog', ({ data }) => !data.draft);
	const tags = [...new Set(posts.flatMap((post) => post.data.tags))];

	return tags.map((tag) => ({
		params: { tag: slugify(tag) },
		props: { tag },
	}));
}

export async function GET({ props, site }) {
	const posts = await getCollection('blog', ({ data }) => !data.draft);
	const tagPosts = posts
		.filter((post) => post.data.tags.some((value) => slugify(value) === slugify(props.tag)))
		.sort((a, b) => b.data.date.valueOf() - a.data.date.valueOf());

	return rss({
		title: `#${props.tag} · ${SITE_TITLE}`,
		description: `包含「${props.tag}」標籤的最新文章。`,
		site,
		items: tagPosts.map((post) => ({
			title: post.data.title,
			pubDate: post.data.date,
			description: post.data.summary ?? '',
			link: new URL(`${base}blog/${post.id}/`, site).toString(),
			categories: post.data.tags,
		})),
	});
}
