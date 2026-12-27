/**
 * Looks up every show in `src/lib/data/tvShows.ts` on TVMaze, writes what it finds
 * to `src/lib/data/tvShowDetails.json`, and saves each poster to
 * `src/lib/images/tv-shows/<slug>.jpg`, resized to 800px wide. Both are committed
 * so the site stays static. Posters for shows no longer on the list are deleted.
 *
 *   bun run tv-shows                 # refresh details, download missing posters
 *   bun run tv-shows --posters       # also re-download posters that already exist
 *
 * TVMaze needs no key and allows 20 requests every 10 seconds; the delay below
 * keeps well under that. Its data is CC BY-SA, which the page credits.
 */

import { access, mkdir, readdir, readFile, rm, writeFile } from 'node:fs/promises';
import { dirname, resolve } from 'node:path';
import { fileURLToPath } from 'node:url';
import { format, resolveConfig } from 'prettier';
import sharp from 'sharp';

const projectRoot = resolve(dirname(fileURLToPath(import.meta.url)), '..');
const detailsPath = resolve(projectRoot, 'src/lib/data/tvShowDetails.json');
const postersDir = resolve(projectRoot, 'src/lib/images/tv-shows');

const USER_AGENT = 'michaelbonner.dev favorite shows (https://michaelbonner.dev)';
const RATE_LIMIT_MS = 600;
/** Wide enough for the largest card on a 2x screen; TVMaze originals run up to 2000px. */
const POSTER_WIDTH = 800;
const refreshPosters = process.argv.includes('--posters');

const sleep = (ms) => new Promise((done) => setTimeout(done, ms));

const getJson = async (url) => {
	const response = await fetch(url, { headers: { 'User-Agent': USER_AGENT } });
	if (!response.ok) throw new Error(`${url} responded ${response.status} ${response.statusText}`);
	return response.json();
};

const downloadPoster = async (url, slug) => {
	const response = await fetch(url, { headers: { 'User-Agent': USER_AGENT } });
	if (!response.ok) throw new Error(`${url} responded ${response.status} ${response.statusText}`);
	// Resized and re-encoded here so the repo does not carry multi-megabyte
	// originals; enhanced-img still builds the avif/webp variants from this.
	await sharp(Buffer.from(await response.arrayBuffer()))
		.resize({ width: POSTER_WIDTH, withoutEnlargement: true })
		.jpeg({ quality: 82, mozjpeg: true })
		.toFile(resolve(postersDir, `${slug}.jpg`));
};

const summarize = (show) => {
	// Only regular episodes count. TVMaze files specials separately, and counting
	// them would make a show look longer than anyone would sit through.
	const episodes = (show._embedded?.episodes ?? []).filter((episode) => episode.type === 'regular');
	const aired = episodes.filter(
		(episode) => episode.airdate && new Date(episode.airdate) <= new Date()
	);
	const counted = aired.length > 0 ? aired : episodes;
	const runtime = show.averageRuntime ?? show.runtime ?? 0;

	// The page builds its years, sorting, and length filters from these, so a show
	// TVMaze knows too little about is refused here rather than shipped half-blank.
	if (!show.premiered) throw new Error('TVMaze has no premiere date yet');
	if (counted.length === 0) throw new Error('TVMaze lists no regular episodes');
	if (runtime <= 0) console.warn(`  ! no runtime on TVMaze; the card will show it as unknown`);

	// ISO dates compare correctly as strings, and the latest one is the end
	// whatever order TVMaze happens to list episodes in.
	const lastAirdate = counted
		.map((episode) => episode.airdate)
		.filter(Boolean)
		.sort()
		.at(-1);

	return {
		network: (show.network ?? show.webChannel)?.name ?? 'Unknown',
		premiered: show.premiered,
		// TVMaze's own `ended` counts specials, which put Breaking Bad's end in 2019
		// (El Camino). The last regular episode is the date people mean.
		ended: show.status === 'Ended' ? (lastAirdate ?? show.ended) : null,
		status: show.status,
		runtime,
		episodes: counted.length,
		seasons: new Set(counted.map((episode) => episode.season)).size,
		rating: show.rating?.average ?? null,
		genres: show.genres,
		officialSite: show.officialSite,
		tvmazeUrl: show.url,
		imdbId: show.externals?.imdb ?? null
	};
};

const main = async () => {
	// tvShows.ts imports the details file, so it has to exist before the import
	// below, even on a first run or after deleting it to rebuild from scratch.
	await access(detailsPath).catch(() => writeFile(detailsPath, '{}\n'));
	const { entries } = await import('../src/lib/data/tvShows.ts');

	await mkdir(postersDir, { recursive: true });
	const existingPosters = new Set(
		(await readdir(postersDir)).map((file) => file.replace(/\.[^.]+$/, ''))
	);

	// Start from what is on disk, so one failed request leaves a show's last good
	// details in place instead of dropping it from the page.
	const previous = JSON.parse(await readFile(detailsPath, 'utf8').catch(() => '{}'));
	const results = {};
	const failures = [];

	for (const entry of entries) {
		let show;
		try {
			show = await getJson(`https://api.tvmaze.com/shows/${entry.tvmazeId}?embed=episodes`);
			results[entry.slug] = summarize(show);
			console.log(
				`✓ ${entry.name}: ${results[entry.slug].episodes} episodes, ${results[entry.slug].runtime} min`
			);
		} catch (error) {
			failures.push(entry.name);
			if (previous[entry.slug]) results[entry.slug] = previous[entry.slug];
			console.error(`✗ ${entry.name}: ${error.message}`);
			await sleep(RATE_LIMIT_MS);
			continue;
		}

		// A failed poster is reported on its own and keeps the fresh details: the
		// card falls back to the title until the next run fetches the poster.
		const posterUrl = show.image?.original;
		if (posterUrl && (refreshPosters || !existingPosters.has(entry.slug))) {
			try {
				await sleep(RATE_LIMIT_MS);
				await downloadPoster(posterUrl, entry.slug);
				console.log(`  ↓ poster`);
			} catch (error) {
				failures.push(`${entry.name} (poster)`);
				console.error(`  ✗ poster: ${error.message}`);
			}
		} else if (!posterUrl) {
			console.warn(`  ! no poster on TVMaze`);
		}
		await sleep(RATE_LIMIT_MS);
	}

	// Run through Prettier so a refresh only diffs the values that changed, not
	// the formatting `bun run format` would apply afterwards anyway.
	const prettierOptions = (await resolveConfig(detailsPath)) ?? {};
	await writeFile(
		detailsPath,
		await format(JSON.stringify(results), { ...prettierOptions, filepath: detailsPath })
	);
	console.log(`\nWrote ${Object.keys(results).length} shows to ${detailsPath}`);

	// The poster glob is eager, so a poster left behind by a removed show would
	// still be bundled into the site.
	const slugs = new Set(entries.map((entry) => entry.slug));
	for (const file of await readdir(postersDir)) {
		if (slugs.has(file.replace(/\.[^.]+$/, ''))) continue;
		await rm(resolve(postersDir, file));
		console.log(`Removed orphaned poster ${file}`);
	}

	if (failures.length > 0) {
		console.error(`Failed: ${failures.join(', ')}`);
		process.exitCode = 1;
	}
};

await main();
