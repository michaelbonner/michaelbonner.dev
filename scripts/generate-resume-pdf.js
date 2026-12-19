/**
 * Generates static/michael-bonner-resume.pdf directly from src/lib/data/resume.ts
 * using headless Chromium (via Playwright) and the repo's bundled fonts.
 *
 * Output is completely self-contained and offline-reproducible.
 *
 * Usage: bun run resume:pdf
 */

import { chromium } from '@playwright/test';
import { dirname, resolve } from 'node:path';
import { fileURLToPath } from 'node:url';
import { resume } from '../src/lib/data/resume.ts';

const root = resolve(dirname(fileURLToPath(import.meta.url)), '..');
const outputPath = resolve(root, 'static/michael-bonner-resume.pdf');

const esc = (str) =>
	String(str)
		.replace(/&/g, '&amp;')
		.replace(/</g, '&lt;')
		.replace(/>/g, '&gt;')
		.replace(/"/g, '&quot;');

const renderHtml = () => {
	const contactItems = [
		`<span>${esc(resume.location)}</span>`,
		`<a href="mailto:${esc(resume.email)}">${esc(resume.email)}</a>`,
		...resume.links.map((l) => `<a href="${esc(l.href)}">${esc(l.display)}</a>`)
	]
		.map((item) => `<span class="contact-item">${item}</span>`)
		.join('');

	const summaryHtml = resume.summary.map((p) => `<p>${esc(p)}</p>`).join('\n');

	const experienceHtml = resume.experience
		.map(
			(item) => `
			<article class="entry">
				<div class="entry-header">
					<div>
						<h3>${esc(item.role)} <span class="company">&middot; ${esc(item.company)}</span></h3>
					</div>
					<div class="entry-meta">
						<span>${esc(item.period)}</span>${item.location ? ` &middot; <span>${esc(item.location)}</span>` : ''}
					</div>
				</div>
				<p class="entry-summary">${esc(item.summary)}</p>
				${
					item.highlights && item.highlights.length > 0
						? `<ul class="highlights">${item.highlights
								.map(
									(h) =>
										`<li>${h.lead ? `<strong>${esc(h.lead)}</strong> ` : ''}${esc(h.text)}</li>`
								)
								.join('')}</ul>`
						: ''
				}
			</article>`
		)
		.join('\n');

	const skillsHtml = resume.skills
		.map(
			(g) => `
			<div class="skill-row">
				<dt>${esc(g.label)}</dt>
				<dd>${esc(g.items.join(', '))}</dd>
			</div>`
		)
		.join('\n');

	const productsHtml = resume.products
		.map(
			(p) => `
			<li>
				<a href="${esc(p.url)}"><strong>${esc(p.name)}</strong></a>
				<span class="item-url">(${esc(p.displayUrl)})</span>: ${esc(p.description)}
			</li>`
		)
		.join('\n');

	const openSourceHtml = resume.openSource
		.map(
			(t) => `
			<li>
				<a href="${esc(t.url)}"><strong>${esc(t.name)}</strong></a>${
					t.githubUrl ? ` <a href="${esc(t.githubUrl)}" class="item-url">(GitHub)</a>` : ''
				}: ${esc(t.description)}
			</li>`
		)
		.join('\n');

	const patentsHtml = resume.patents
		.map(
			(p) => `
			<article class="patent-entry">
				<div class="entry-header">
					<h3><a href="${esc(p.url)}">${esc(p.title)}</a></h3>
					<div class="entry-meta">
						<span class="patent-num">${esc(p.patentNumber)}</span> &middot; Issued ${esc(p.issueDate)}
					</div>
				</div>
				<p class="entry-summary">${esc(p.summary)}</p>
			</article>`
		)
		.join('\n');

	const educationHtml = resume.education
		.map(
			(e) => `
			<article class="entry">
				<div class="entry-header">
					<h3>${esc(e.degree)} <span class="company">&middot; ${esc(e.school)}</span></h3>
					<div class="entry-meta">${esc(e.period)} &middot; ${esc(e.location)}</div>
				</div>
				<p class="entry-summary">${esc(e.summary)}</p>
			</article>`
		)
		.join('\n');

	return `<!doctype html>
<html lang="en">
	<head>
		<meta charset="utf-8" />
		<title>${esc(resume.name)} - Resume</title>
		<style>
			:root {
				--ink: #241f1c;
				--ink-muted: #4a433e;
				--ink-faint: #675f59;
				--rule: #e0dbd4;
				--accent: #9a4618;
				--font-serif: Georgia, 'Times New Roman', serif;
				--font-sans: 'Helvetica Neue', Helvetica, Arial, sans-serif;
			}

			@page {
				size: Letter;
				margin: 0.5in 0.6in;
			}

			* {
				box-sizing: border-box;
				margin: 0;
				padding: 0;
			}

			body {
				/*
				 * Use Georgia for serif runs in the PDF instead of the Newsreader variable
				 * font: Chromium's PDF backend fragments text extraction for Newsreader's
				 * variable glyphs, breaking ATS parsers. Georgia matches the site's fallback
				 * serif metrics and extracts cleanly across PDFKit and ATS tools.
				 */
				font-family: Georgia, 'Times New Roman', serif;
				color: var(--ink);
				background: #ffffff;
				font-size: 9.25pt;
				line-height: 1.44;
				-webkit-font-smoothing: antialiased;
			}

			a {
				color: inherit;
				text-decoration: none;
			}

			header {
				padding-bottom: 10pt;
				border-bottom: 1.5pt solid var(--ink);
				margin-bottom: 12pt;
			}

			h1 {
				font-family: Georgia, 'Times New Roman', serif;
				font-size: 21pt;
				font-weight: 700;
				letter-spacing: -0.015em;
				line-height: 1.1;
				color: var(--ink);
			}

			.headline {
				font-family: var(--font-sans);
				font-size: 9.25pt;
				font-weight: 500;
				color: var(--accent);
				margin-top: 3pt;
			}

			.contact {
				font-family: var(--font-sans);
				font-size: 7.75pt;
				color: var(--ink-muted);
				margin-top: 6pt;
				display: flex;
				flex-wrap: wrap;
				align-items: center;
				gap: 3pt 10pt;
			}

			.contact a {
				color: var(--ink-muted);
				border-bottom: 0.5pt solid #d4c4b8;
			}

			.contact-item {
				white-space: nowrap;
			}

			section {
				margin-bottom: 11pt;
			}

			section:last-child {
				margin-bottom: 0;
			}

			h2 {
				font-family: var(--font-sans);
				font-size: 8pt;
				font-weight: 700;
				text-transform: uppercase;
				letter-spacing: 0.03em;
				color: var(--accent);
				padding-bottom: 3pt;
				border-bottom: 0.75pt solid var(--rule);
				margin-bottom: 7pt;
				break-after: avoid;
			}

			.summary p {
				color: var(--ink-muted);
				margin-bottom: 4.5pt;
			}

			.summary p:last-child {
				margin-bottom: 0;
			}

			.entry {
				margin-bottom: 9pt;
				break-inside: avoid;
			}

			.entry:last-child {
				margin-bottom: 0;
			}

			.entry-header {
				display: flex;
				justify-content: space-between;
				align-items: baseline;
				gap: 10pt;
				margin-bottom: 2pt;
			}

			h3 {
				font-family: Georgia, 'Times New Roman', serif;
				font-size: 10pt;
				font-weight: 700;
				color: var(--ink);
				line-height: 1.25;
			}

			.company {
				font-family: var(--font-sans);
				font-size: 8.75pt;
				font-weight: 500;
				color: var(--accent);
			}

			.entry-meta {
				font-family: var(--font-sans);
				font-size: 8pt;
				color: var(--ink-faint);
				white-space: nowrap;
				font-variant-numeric: tabular-nums;
			}

			.entry-summary {
				color: var(--ink-muted);
				margin-bottom: 3pt;
			}

			.highlights {
				margin-left: 13pt;
				color: var(--ink-muted);
			}

			.highlights li {
				margin-bottom: 2.25pt;
			}

			.highlights li:last-child {
				margin-bottom: 0;
			}

			.highlights strong {
				color: var(--ink);
				font-weight: 600;
			}

			.skills-list {
				display: grid;
				gap: 3.5pt;
			}

			.skill-row {
				display: grid;
				grid-template-columns: 118pt 1fr;
				gap: 8pt;
				align-items: baseline;
				font-family: var(--font-sans);
				font-size: 8.5pt;
			}

			.skill-row dt {
				font-weight: 600;
				color: var(--ink);
			}

			.skill-row dd {
				color: var(--ink-muted);
			}

			.two-col {
				display: grid;
				grid-template-columns: 1fr 1fr;
				gap: 16pt;
			}

			.subhead {
				font-family: var(--font-sans);
				font-size: 8.25pt;
				font-weight: 600;
				color: var(--ink);
				margin-bottom: 4pt;
			}

			.compact-list {
				list-style: none;
				color: var(--ink-muted);
				font-size: 9.25pt;
			}

			.compact-list li {
				margin-bottom: 3.5pt;
			}

			.compact-list li:last-child {
				margin-bottom: 0;
			}

			.compact-list strong {
				color: var(--ink);
				font-weight: 600;
			}

			.item-url {
				font-family: var(--font-sans);
				font-size: 7.75pt;
				color: var(--ink-faint);
			}

			.patent-entry {
				margin-bottom: 6pt;
				break-inside: avoid;
			}

			.patent-entry:last-child {
				margin-bottom: 0;
			}

			.patent-num {
				color: var(--accent);
				font-weight: 600;
			}
		</style>
	</head>
	<body>
		<header>
			<h1>${esc(resume.name)}</h1>
			<p class="headline">${esc(resume.headline)}</p>
			<div class="contact">${contactItems}</div>
		</header>

		<section class="summary">
			<h2>Summary</h2>
			${summaryHtml}
		</section>

		<section>
			<h2>Work Experience</h2>
			${experienceHtml}
		</section>

		<section>
			<h2>Skills</h2>
			<dl class="skills-list">${skillsHtml}</dl>
		</section>

		<section>
			<h2>Products &amp; Open Source</h2>
			<div class="two-col">
				<div>
					<p class="subhead">Products I built and run</p>
					<ul class="compact-list">${productsHtml}</ul>
				</div>
				<div>
					<p class="subhead">Open source tools</p>
					<ul class="compact-list">${openSourceHtml}</ul>
				</div>
			</div>
		</section>

		<section>
			<h2>Patents</h2>
			${patentsHtml}
		</section>

		<section>
			<h2>Education</h2>
			${educationHtml}
		</section>
	</body>
</html>`;
};

const main = async () => {
	const html = renderHtml();

	const browser = await chromium.launch();
	try {
		const page = await browser.newPage();
		await page.setContent(html, { waitUntil: 'load' });
		await page.evaluate(async () => {
			await document.fonts.ready;
		});

		await page.pdf({
			path: outputPath,
			printBackground: true,
			preferCSSPageSize: true
		});
	} finally {
		await browser.close();
	}

	console.log(`Generated ${outputPath}`);
};

main().catch((err) => {
	console.error(err);
	process.exit(1);
});
