import { expect, test } from '@playwright/test';

test.describe('Resume page', () => {
	test('renders all resume sections and links to a valid downloadable PDF', async ({ page }) => {
		await page.goto('/resume');

		await expect(page).toHaveTitle('Resume | Michael Bonner');
		await expect(page.locator('link[rel="canonical"]')).toHaveAttribute(
			'href',
			'https://michaelbonner.dev/resume'
		);
		await expect(page.getByRole('heading', { level: 1, name: 'Michael Bonner' })).toBeVisible();

		for (const heading of [
			'Summary',
			'Work Experience',
			'Skills',
			'Products & Open Source',
			'Patents',
			'Education'
		]) {
			await expect(page.getByRole('heading', { level: 2, name: heading })).toBeVisible();
		}

		// Guard against accidentally reintroducing private/Indeed fields from the source PDF
		const bodyText = await page.locator('main').innerText();
		expect(bodyText).not.toContain('831-5287');
		expect(bodyText).not.toContain('Work Authorization');
		expect(bodyText).not.toContain('Willing to relocate');

		const downloadLink = page.getByRole('link', { name: 'Download PDF' });
		await expect(downloadLink).toBeVisible();
		await expect(downloadLink).toHaveAttribute('href', '/michael-bonner-resume.pdf');
		await expect(downloadLink).toHaveAttribute('download', 'Michael-Bonner-Resume.pdf');

		const pdfResponse = await page.request.get('/michael-bonner-resume.pdf');
		expect(pdfResponse.status()).toBe(200);
		expect(pdfResponse.headers()['content-type']).toContain('application/pdf');

		const pdfBody = await pdfResponse.body();
		expect(pdfBody.byteLength).toBeGreaterThan(10_000);
		expect(pdfBody.subarray(0, 5).toString('ascii')).toBe('%PDF-');
	});

	test('hides site chrome and action buttons in print media', async ({ page }) => {
		await page.goto('/resume');
		await page.emulateMedia({ media: 'print' });

		await expect(page.locator('header').first()).toBeHidden();
		await expect(page.locator('footer')).toBeHidden();
		await expect(page.getByRole('link', { name: 'Download PDF' })).toBeHidden();
		await expect(page.getByRole('button', { name: 'Print' })).toBeHidden();
		await expect(page.getByRole('heading', { level: 1, name: 'Michael Bonner' })).toBeVisible();
	});

	test('has no horizontal overflow at mobile and desktop widths', async ({ page }) => {
		for (const viewport of [
			{ width: 375, height: 800 },
			{ width: 1280, height: 900 }
		]) {
			await page.setViewportSize(viewport);
			await page.goto('/resume');

			const overflow = await page.evaluate(
				() => document.documentElement.scrollWidth > document.documentElement.clientWidth
			);
			expect(overflow, `horizontal overflow at ${viewport.width}px`).toBe(false);
		}
	});
});
