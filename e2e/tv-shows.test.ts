import { expect, test } from '@playwright/test';
import { entries, tvShows } from '../src/lib/data/tvShows';
import { waitForHydration } from './hydration';

const cards = (page: import('@playwright/test').Page) => page.locator('article[data-show]');
/** The card titles, for order assertions that retry until the DOM settles. */
const titles = (page: import('@playwright/test').Page) => cards(page).locator('h2');
const renderedNames = (page: import('@playwright/test').Page) => titles(page).allTextContents();

test.describe('Favorite shows page', () => {
	test.beforeEach(async ({ page }) => {
		await page.goto('/favorite-shows');
		await waitForHydration(page);
	});

	test('every show in the list has fetched details', () => {
		// tvShows.ts drops a show it has no details for, so this is the check that
		// `bun run tv-shows` was run after the list last changed.
		expect(tvShows.map((show) => show.name)).toEqual(entries.map((entry) => entry.name));
	});

	test('lists every show with a poster', async ({ page }) => {
		await expect(cards(page)).toHaveCount(tvShows.length);
		await expect(
			page.getByText(`Showing ${tvShows.length} of ${tvShows.length} shows`)
		).toBeVisible();

		for (const card of await cards(page).all()) {
			await card.scrollIntoViewIfNeeded();
			// `complete` is also true for an image that failed; a decoded one has a width.
			await expect
				.poll(() => card.locator('img').evaluate((image: HTMLImageElement) => image.naturalWidth))
				.toBeGreaterThan(0);
		}
	});

	test('puts my favorites first, then the rest by rating', async ({ page }) => {
		const byRating = (a: (typeof tvShows)[number], b: (typeof tvShows)[number]) =>
			(b.rating ?? 0) - (a.rating ?? 0) || a.name.localeCompare(b.name);
		const favorites = tvShows.filter((show) => show.favorite).sort(byRating);
		const rest = tvShows.filter((show) => !show.favorite).sort(byRating);
		expect(favorites.length).toBeGreaterThan(0);

		await expect(titles(page)).toHaveText([...favorites, ...rest].map((show) => show.name));
		await expect(page.locator('article[data-favorite]')).toHaveCount(favorites.length);
		await expect(page.locator('article[data-favorite]').first()).toContainText('Personal favorite');
	});

	test('sorts purely by rating when asked to', async ({ page }) => {
		await page.getByLabel('Sort by').selectOption('rating-desc');
		const expected = [...tvShows]
			.sort((a, b) => (b.rating ?? 0) - (a.rating ?? 0) || a.name.localeCompare(b.name))
			.map((show) => show.name);
		await expect(titles(page)).toHaveText(expected);
	});

	test('filters by category from the dropdown and from a chip', async ({ page }) => {
		const expected = tvShows.filter((show) => show.categories.includes('Animated'));

		await page.getByLabel('Category', { exact: true }).selectOption('Animated');
		await expect(cards(page)).toHaveCount(expected.length);
		await expect(page).toHaveURL(/category=Animated/);

		// Pressing the active chip again turns the filter back off.
		await cards(page).first().getByRole('button', { name: 'Animated' }).click();
		await expect(cards(page)).toHaveCount(tvShows.length);

		await cards(page)
			.filter({ hasText: 'Breaking Bad' })
			.getByRole('button', { name: 'Crime' })
			.click();
		await expect(page.getByLabel('Category', { exact: true })).toHaveValue('Crime');
		await expect(cards(page)).toHaveCount(
			tvShows.filter((show) => show.categories.includes('Crime')).length
		);
	});

	test('filters by episode length', async ({ page }) => {
		await page.getByLabel('Episode length').selectOption('hour');
		await expect(cards(page)).toHaveCount(tvShows.filter((show) => show.runtime >= 45).length);
		await expect(cards(page).filter({ hasText: 'Seinfeld' })).toHaveCount(0);
	});

	test('filters by search text', async ({ page }) => {
		await page.getByLabel('Search', { exact: true }).fill('severance');
		await expect(cards(page)).toHaveCount(1);
		await expect(cards(page).first()).toContainText('Severance');
	});

	test('sorts by name, ignoring a leading "The"', async ({ page }) => {
		await page.getByLabel('Sort by').selectOption('name-asc');
		await expect(page).toHaveURL(/sort=name-asc/);
		const names = await renderedNames(page);
		expect(names).toHaveLength(tvShows.length);
		expect(names.indexOf('The Office')).toBeGreaterThan(names.indexOf('Lost'));
		expect(names.indexOf('The Office')).toBeLessThan(names.indexOf('Parks and Recreation'));
	});

	test('shows an empty state and clears filters', async ({ page }) => {
		await page.getByLabel('Search', { exact: true }).fill('definitely-not-a-show');
		await expect(page.getByText('No shows match those filters.')).toBeVisible();

		await page.getByRole('button', { name: 'Clear filters' }).click();
		await expect(cards(page)).toHaveCount(tvShows.length);
		await expect(page).toHaveURL(/\/favorite-shows$/);
	});

	test('restores filters from a shared URL and ignores bad values', async ({ page }) => {
		await page.goto('/favorite-shows?status=ended&sort=episodes-desc&network=Atlantis');

		await expect(page.getByLabel('Status')).toHaveValue('ended');
		await expect(page.getByLabel('Network')).toHaveValue('');
		const expected = tvShows
			.filter((show) => show.status === 'Ended')
			.sort((a, b) => b.episodes - a.episodes || a.name.localeCompare(b.name))
			.map((show) => show.name);
		await expect(titles(page)).toHaveText(expected);
	});

	test('ignores a search that is only spaces', async ({ page }) => {
		await page.getByLabel('Search', { exact: true }).fill('   ');

		await expect(cards(page)).toHaveCount(tvShows.length);
		await expect(page.getByRole('button', { name: 'Clear filters' })).toHaveCount(0);
		await expect(page).toHaveURL(/\/favorite-shows$/);
	});

	test('files a 37-minute show as half-hour, not hour-long', async ({ page }) => {
		await page.getByLabel('Episode length').selectOption('half');
		await expect(cards(page).filter({ hasText: 'A Knight of the Seven Kingdoms' })).toHaveCount(1);
	});

	test('spells out the favorite badge on a wide card', async ({ page }) => {
		await expect(page.locator('article[data-favorite]').first()).toContainText('Personal favorite');
	});

	for (const width of [320, 375, 640]) {
		test(`fits every card's contents at ${width}px`, async ({ page }) => {
			await page.setViewportSize({ width, height: 844 });

			// The card clips its overflow, so a page-level scroll check cannot see a
			// row of stats spilling out of it. Measure the cards themselves.
			const overflowing = await cards(page).evaluateAll((articles) =>
				articles
					.filter((article) =>
						[...article.querySelectorAll<HTMLElement>('dl, [data-compact-stats]')].some(
							(element) =>
								element.offsetParent !== null && element.scrollWidth > element.clientWidth
						)
					)
					.map((article) => article.getAttribute('data-show'))
			);
			expect(overflowing).toEqual([]);

			// The favorite and rating badges share the poster's top edge.
			for (const card of await page.locator('article[data-favorite]').all()) {
				const [favorite, rating] = await card
					.locator('[data-badges] p')
					.evaluateAll((badges) => badges.map((badge) => badge.getBoundingClientRect().toJSON()));
				const overlaps =
					favorite.left < rating.right &&
					rating.left < favorite.right &&
					favorite.top < rating.bottom &&
					rating.top < favorite.bottom;
				expect(overlaps).toBe(false);
			}
		});
	}

	test('does not scroll sideways on a narrow screen', async ({ page }) => {
		await page.setViewportSize({ width: 320, height: 844 });
		const { scrollWidth, clientWidth } = await page.evaluate(() => ({
			scrollWidth: document.documentElement.scrollWidth,
			clientWidth: document.documentElement.clientWidth
		}));
		expect(scrollWidth).toBeLessThanOrEqual(clientWidth);
	});
});
