import type { Picture } from '@sveltejs/enhanced-img';

/**
 * Maps show slugs to their poster, as saved by `bun run tv-shows`. The glob asks
 * for `?enhanced`, so each poster comes back with avif and webp srcsets, which
 * matters with two dozen of them on one page.
 *
 * The explicit widths make enhanced-img emit `w` descriptors. Without them it
 * emits `1x`/`2x`, the browser ignores the card's `sizes`, and a phone downloads
 * the full 800px poster for a 150px card.
 */
const posterModules = import.meta.glob<Picture>('/src/lib/images/tv-shows/*.jpg', {
	eager: true,
	import: 'default',
	query: { enhanced: true, w: '800;560;400;280' }
});

const postersBySlug: Record<string, Picture> = {};
for (const [path, picture] of Object.entries(posterModules)) {
	const slug = path
		.split('/')
		.pop()
		?.replace(/\.[^.]+$/, '');
	if (slug) postersBySlug[slug] = picture;
}

/** The poster for a show, or `undefined` when TVMaze had none. */
export const tvShowPoster = (slug: string): Picture | undefined => postersBySlug[slug];
