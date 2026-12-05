import { defineCollection, z } from 'astro:content';
import { glob } from 'astro/loaders';

const blog = defineCollection({
	loader: glob({ base: './src/content/blog', pattern: '**/*.{md,mdx}' }),
	schema: z.object({
		title: z.string(),
		slug: z.string().optional(),
		date: z.coerce.date(),
		tags: z.array(z.string()).default([]),
		lastmod: z.coerce.date().optional(),
		updatedDate: z.coerce.date().optional(),
		draft: z.boolean().default(false),
		summary: z.string().optional(),
		cover: z.string().optional(),
		images: z.array(z.string()).optional(),
		authors: z.array(z.string()).default([]),
		layout: z.string().optional(),
		bibliography: z.string().optional(),
		canonicalUrl: z.string().optional(),
		preview: z.string().optional(),
		categories: z.array(z.string()).optional(),
		keywords: z.array(z.string()).optional(),
		author: z.string().optional(),
	}).passthrough(),
});

const authors = defineCollection({
	loader: glob({ base: './src/data/authors', pattern: '**/*.mdx' }),
	schema: z.object({
		name: z.string(),
		avatar: z.string().optional(),
		occupation: z.string().optional(),
		company: z.string().optional(),
		email: z.string().optional(),
		github: z.string().optional(),
		linkedin: z.string().optional(),
		instagram: z.string().optional(),
		youtube: z.string().optional(),
		twitter: z.string().optional(),
	}).passthrough(),
});

export const collections = { blog, authors };
