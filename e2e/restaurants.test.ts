import { expect, test } from '@playwright/test';
import { restaurants } from '../src/lib/data/restaurants';
import { waitForHydration } from './hydration';

/** Names as they appear in the desktop table, in render order. */
const renderedNames = (page: import('@playwright/test').Page) =>
	page.locator('tbody tr td:first-child button').allTextContents();

/**
 * Brings every row of a list into view in order. The photos only load as their
 * row comes near the viewport, so nothing below the fold exists until this runs.
 */
const scrollThrough = async (rows: import('@playwright/test').Locator) => {
	const count = await rows.count();
	for (let index = 0; index < count; index++) {
		await rows.nth(index).scrollIntoViewIfNeeded();
	}
};

/** The distinct rendered sizes of a set of photos, as `WxH` strings. */
const thumbnailSizes = (thumbnails: import('@playwright/test').Locator) =>
	thumbnails.evaluateAll((images) => [
		...new Set(
			images.map((image) => {
				const { width, height } = image.getBoundingClientRect();
				return `${Math.round(width)}x${Math.round(height)}`;
			})
		)
	]);

test.describe('Restaurants page', () => {
	test.beforeEach(async ({ page }) => {
		await page.goto('/restaurants');
		await waitForHydration(page);
	});

	test('lists every restaurant', async ({ page }) => {
		await expect(page.locator('tbody tr')).toHaveCount(restaurants.length);
		await expect(
			page.getByText(`Showing ${restaurants.length} of ${restaurants.length} restaurants`)
		).toBeVisible();
	});

	test('links to a restaurant website from the table, map popup, and mobile card', async ({
		page
	}) => {
		const linkName = 'Website for Antica Sicilia';
		const website = 'https://anticasiciliautah.com/';
		const row = page.locator('tr[data-restaurant="Antica Sicilia"]');
		const tableLink = row.getByRole('link', { name: linkName });

		await expect(tableLink).toBeVisible();
		await expect(tableLink).toHaveAttribute('href', website);
		await expect(tableLink).toHaveAttribute('target', '_blank');

		await row.getByRole('button', { name: 'Antica Sicilia' }).click();
		await expect(
			page.locator('.leaflet-popup').getByRole('link', { name: linkName })
		).toHaveAttribute('href', website);

		await page.setViewportSize({ width: 390, height: 844 });
		const card = page.locator('li[data-restaurant="Antica Sicilia"]');
		const cardLink = card.getByRole('link', { name: linkName });
		await expect(cardLink).toBeVisible();
		await expect(cardLink).toHaveAttribute('href', website);
	});

	test('defaults to highest rated first', async ({ page }) => {
		const ratings = await page.locator('tbody tr td:last-child').allTextContents();
		const values = ratings.map((text) => Number(text.split('/')[0]));
		expect(values).toEqual([...values].sort((a, b) => b - a));
	});

	test('sorts by a column header, and reverses on a second click', async ({ page }) => {
		const header = page.getByRole('button', { name: /^Restaurant/ });

		await header.click();
		const ascending = await renderedNames(page);
		// Guards the selector as much as the sort: an empty list would satisfy the
		// comparisons below without ever reading a name.
		expect(ascending).toHaveLength(restaurants.length);
		expect(ascending).toEqual([...ascending].sort((a, b) => a.localeCompare(b)));

		await header.click();
		const descending = await renderedNames(page);
		expect(descending).toEqual([...ascending].reverse());
	});

	test('filters by tag', async ({ page }) => {
		const tag = restaurants[0].tags[0];
		const expected = restaurants.filter((restaurant) => restaurant.tags.includes(tag));

		await page.getByLabel('Tag', { exact: true }).selectOption(tag);

		await expect(page.locator('tbody tr')).toHaveCount(expected.length);
		for (const restaurant of expected) {
			await expect(page.locator(`tr[data-restaurant="${restaurant.name}"]`)).toBeVisible();
		}
	});

	test('filters by location, including places listed in several', async ({ page }) => {
		const expected = restaurants.filter((restaurant) => restaurant.locations.includes('Midvale'));
		const multiple = expected.filter((restaurant) => restaurant.locations.length > 1);
		expect(multiple.length).toBeGreaterThan(0);

		await page.getByLabel('Location', { exact: true }).selectOption('Midvale');

		await expect(page.locator('tbody tr')).toHaveCount(expected.length);
		for (const restaurant of multiple) {
			await expect(page.locator(`tr[data-restaurant="${restaurant.name}"]`)).toBeVisible();
		}
	});

	test('selects a restaurant from the keyboard', async ({ page }) => {
		const target = restaurants.find((restaurant) => restaurant.lat != null);
		test.skip(!target, 'Nothing geocoded yet; run `bun run geocode` first.');

		const button = page.locator(`tr[data-restaurant="${target!.name}"] td:first-child button`);

		await button.focus();
		await page.keyboard.press('Enter');

		await expect(button).toHaveAttribute('aria-pressed', 'true');
		await expect(page.locator('.leaflet-popup')).toContainText(target!.name);
	});

	test('keeps the selected popup open when the filters change', async ({ page }) => {
		// A restaurant that stays visible under the filter applied below.
		const target = restaurants.find(
			(restaurant) => restaurant.lat != null && restaurant.rating >= 9
		);
		test.skip(!target, 'Nothing geocoded yet; run `bun run geocode` first.');

		await page.locator(`tr[data-restaurant="${target!.name}"] td:first-child button`).click();
		await expect(page.locator('.leaflet-popup')).toContainText(target!.name);

		// Rebuilding the markers used to drop the popup and never bring it back.
		await page.getByLabel('Rating', { exact: true }).selectOption('9');

		await expect(page.locator(`tr[data-restaurant="${target!.name}"]`)).toBeVisible();
		// The outgoing popup lingers for the length of Leaflet's fade, so settle on a
		// single popup before reading it. This also catches orphaned popup elements.
		await expect(page.locator('.leaflet-popup')).toHaveCount(1);
		await expect(page.locator('.leaflet-popup')).toContainText(target!.name);
	});

	test('filters by search text', async ({ page }) => {
		const target = restaurants[0];

		await page.getByLabel('Search', { exact: true }).fill(target.name);

		await expect(page.locator(`tr[data-restaurant="${target.name}"]`)).toBeVisible();
		await expect(page.locator('tbody tr')).toHaveCount(1);
	});

	test('clears filters', async ({ page }) => {
		await page.getByLabel('Search', { exact: true }).fill(restaurants[0].name);
		await expect(page.locator('tbody tr')).toHaveCount(1);

		await page.getByRole('button', { name: 'Clear filters' }).click();
		await expect(page.locator('tbody tr')).toHaveCount(restaurants.length);
	});

	test('shows an empty state when nothing matches', async ({ page }) => {
		await page.getByLabel('Search', { exact: true }).fill('definitely-not-a-restaurant');

		await expect(page.getByText('No restaurants match those filters.')).toBeVisible();
		await expect(page.locator('tbody tr')).toHaveCount(0);
	});

	test('shows a thumbnail in every table row', async ({ page }) => {
		const thumbnails = page.locator('tbody tr td:first-child img');
		await scrollThrough(page.locator('tbody tr'));

		await expect(thumbnails).toHaveCount(restaurants.length);
		// Every restaurant on the list currently has a photo, so no row should be
		// falling back to the placeholder.
		await expect(page.locator('tbody tr td:first-child [data-photo="missing"]')).toHaveCount(0);
		await expect(thumbnails.first()).toHaveAttribute('loading', 'lazy');
		// The <picture> that wraps each photo is the flex item, so it, and not the
		// image, is what has to hold the square. Without that the thumbnails squash.
		expect(await thumbnailSizes(thumbnails)).toEqual(['40x40']);
	});

	test('shows a thumbnail on every card at mobile widths', async ({ page }) => {
		// The card list only replaces the table below md, so the viewport has to
		// shrink before the cards are the thing actually being looked at.
		await page.setViewportSize({ width: 390, height: 844 });

		const cards = page.locator('ul li[data-restaurant]');
		await expect(cards.first()).toBeVisible();
		await expect(page.locator('table')).toBeHidden();
		await scrollThrough(cards);

		await expect(cards.locator('img')).toHaveCount(restaurants.length);
		expect(await thumbnailSizes(cards.locator('img'))).toEqual(['64x64']);
	});

	test('loads only the photos near the viewport', async ({ page }) => {
		const photos = new Set<string>();
		page.on('request', (request) => {
			if (/\/_app\/immutable\/assets\/.+\.(avif|webp|jpeg)$/.test(request.url())) {
				photos.add(request.url());
			}
		});

		await page.goto('/restaurants');
		await expect(page.locator('tbody tr td:first-child img').first()).toBeVisible();
		await page.waitForLoadState('networkidle');

		// A few rows' worth, not all thirty.
		expect(photos.size).toBeGreaterThan(0);
		expect(photos.size).toBeLessThan(restaurants.length);

		// The card list is display:none at this width. The browser cannot place a box
		// it does not render, so it would fetch every photo in it were the photos
		// there at all, which is what kept `loading="lazy"` from helping.
		await expect(page.locator('ul li[data-restaurant] img')).toHaveCount(0);

		await scrollThrough(page.locator('tbody tr'));
		expect(photos.size).toBe(restaurants.length);
	});

	test('does not scroll sideways on a narrow screen', async ({ page }) => {
		// The thumbnail leaves the card's text less room, so a location list with no
		// break opportunity ("Downtown/Sugarhouse/Midvale") is what pushes this over.
		await page.setViewportSize({ width: 320, height: 844 });
		// The cards sit below the map, so the first photo has to be scrolled to
		// before it loads and takes up its share of the card.
		const thumbnail = page.locator('ul li[data-restaurant] [data-photo]').first();
		await thumbnail.scrollIntoViewIfNeeded();
		await expect(thumbnail.locator('img')).toBeVisible();

		const { scrollWidth, clientWidth } = await page.evaluate(() => ({
			scrollWidth: document.documentElement.scrollWidth,
			clientWidth: document.documentElement.clientWidth
		}));
		expect(scrollWidth).toBeLessThanOrEqual(clientWidth);
	});

	test('renders the map with a pin for every geocoded restaurant', async ({ page }) => {
		const geocoded = restaurants.filter((r) => r.lat != null && r.lng != null);

		await expect(page.locator('.leaflet-container')).toBeVisible();
		await expect(page.locator('.restaurant-pin')).toHaveCount(geocoded.length);
	});

	test('color codes pins by rating and explains the scale', async ({ page }) => {
		await expect(page.getByLabel('Pin colors by rating')).toContainText('10');
		await expect(page.getByLabel('Pin colors by rating')).toContainText('9');
		await expect(page.getByLabel('Pin colors by rating')).toContainText('8');

		for (const restaurant of restaurants.filter((item) => item.lat != null && item.lng != null)) {
			const expectedBand =
				restaurant.rating >= 10 ? 'top' : restaurant.rating >= 9 ? 'great' : 'good';
			await expect(
				page.locator(`.restaurant-pin[title="${restaurant.name}"] .restaurant-pin__dot`)
			).toHaveClass(new RegExp(`restaurant-pin__dot--${expectedBand}`));
		}
	});

	test('shows a restaurant preview when a pin is hovered or focused', async ({ page }) => {
		const pin = page.locator('.restaurant-pin[title="Antica Sicilia"]');

		await pin.hover();
		await expect(page.locator('.restaurant-preview')).toContainText('Antica Sicilia');
		await expect(page.locator('.restaurant-preview')).toContainText('Italian');

		// The hover is a glance: a small photo to the left of the name. The full-size
		// photo belongs to the popup, which is what clicking the pin opens.
		const photo = page.locator('.restaurant-preview__image');
		await expect(photo).toBeVisible();
		expect(await thumbnailSizes(photo)).toEqual(['48x48']);
		const [photoBox, nameBox] = await Promise.all([
			photo.boundingBox(),
			page.locator('.restaurant-preview__name').boundingBox()
		]);
		expect(photoBox!.x + photoBox!.width).toBeLessThanOrEqual(nameBox!.x);

		await page.mouse.move(0, 0);
		await expect(page.locator('.restaurant-preview')).toHaveCount(0);

		await pin.focus();
		await expect(page.locator('.restaurant-preview')).toContainText('Antica Sicilia');
	});

	test('keeps the filters and sort in the URL so a view can be shared', async ({ page }) => {
		// Filters that leave at least one row, so the sortable headers stay on screen.
		const target = restaurants.find((restaurant) => restaurant.rating >= 9)!;

		await page.getByLabel('Search', { exact: true }).fill(target.name);
		await page.getByLabel('Tag', { exact: true }).selectOption(target.tags[0]);
		await page.getByLabel('Rating', { exact: true }).selectOption('9');
		await page.getByRole('button', { name: /^Restaurant/ }).click();

		await expect(page).toHaveURL(/sort=name-asc/);

		const params = new URL(page.url()).searchParams;
		expect(params.get('q')).toBe(target.name);
		expect(params.get('tag')).toBe(target.tags[0]);
		expect(params.get('rating')).toBe('9');
	});

	test('drops the query string again when the filters are cleared', async ({ page }) => {
		await page.getByLabel('Search', { exact: true }).fill(restaurants[0].name);
		await expect(page).toHaveURL(/\?q=/);

		await page.getByRole('button', { name: 'Clear filters' }).click();

		await expect(page).toHaveURL(/\/restaurants$/);
	});

	test('restores the filters and sort from a shared URL', async ({ page }) => {
		const expected = restaurants
			.filter((restaurant) => restaurant.locations.includes('Midvale'))
			.map((restaurant) => restaurant.name)
			.sort((a, b) => a.localeCompare(b));
		expect(expected.length).toBeGreaterThan(1);

		await page.goto('/restaurants?location=Midvale&sort=name-asc');

		await expect(page.getByLabel('Location', { exact: true })).toHaveValue('Midvale');
		await expect(page.locator('tbody tr')).toHaveCount(expected.length);
		expect(await renderedNames(page)).toEqual(expected);
	});

	test('ignores filter values that are not in the data', async ({ page }) => {
		await page.goto('/restaurants?tag=NotACuisine&location=Atlantis&price=7&rating=3');

		await expect(page.locator('tbody tr')).toHaveCount(restaurants.length);
		await expect(page.getByLabel('Tag', { exact: true })).toHaveValue('');
		await expect(page.getByLabel('Rating', { exact: true })).toHaveValue('0');
	});

	test('survives a reload', async ({ page }) => {
		await page.getByLabel('Rating', { exact: true }).selectOption('10');
		await expect(page).toHaveURL(/rating=10/);
		const expected = await page.locator('tbody tr').count();

		await page.reload();

		await expect(page.getByLabel('Rating', { exact: true })).toHaveValue('10');
		await expect(page.locator('tbody tr')).toHaveCount(expected);
	});

	test('selecting a row opens its map popup and closes it again', async ({ page }) => {
		const target = restaurants.find((r) => r.lat != null && r.lng != null);
		test.skip(!target, 'No geocoded restaurants; run `bun run geocode` first.');

		const row = page.locator(`tr[data-restaurant="${target!.name}"]`);

		await row.click();
		await expect(page.locator('.leaflet-popup')).toContainText(target!.name);
		await expect(page.locator('.restaurant-popup__image')).toBeVisible();

		await row.click();
		await expect(page.locator('.leaflet-popup')).toHaveCount(0);
	});
});
