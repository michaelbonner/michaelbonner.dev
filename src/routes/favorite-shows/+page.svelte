<script lang="ts">
	import { goto } from '$app/navigation';
	import { resolve } from '$app/paths';
	import { page } from '$app/state';
	import type { ResolvedPathname } from '$app/types';
	import Seo from '../../components/Seo.svelte';
	import TvShowCard from '../../components/TvShowCard.svelte';
	import { classNames } from '../../functions/classNames';
	import { classes } from '../../styles/classes';
	import {
		hoursToWatch,
		tvShowCategories,
		tvShowNetworks,
		tvShows,
		type TvShow
	} from '#lib/data/tvShows.js';

	type SortKey = 'favorites' | 'rating' | 'name' | 'premiered' | 'episodes' | 'runtime' | 'hours';
	type SortDirection = 'asc' | 'desc';
	type Length = '' | 'half' | 'hour';
	type Status = '' | 'ended' | 'running';

	const sortOptions: { value: `${SortKey}-${SortDirection}`; label: string }[] = [
		{ value: 'favorites-desc', label: 'My favorites first' },
		{ value: 'rating-desc', label: 'TVMaze rating, high to low' },
		{ value: 'rating-asc', label: 'TVMaze rating, low to high' },
		{ value: 'name-asc', label: 'Name, A to Z' },
		{ value: 'name-desc', label: 'Name, Z to A' },
		{ value: 'premiered-desc', label: 'Newest first' },
		{ value: 'premiered-asc', label: 'Oldest first' },
		{ value: 'episodes-desc', label: 'Most episodes' },
		{ value: 'episodes-asc', label: 'Fewest episodes' },
		{ value: 'runtime-asc', label: 'Shortest episodes' },
		{ value: 'runtime-desc', label: 'Longest episodes' },
		{ value: 'hours-asc', label: 'Quickest to binge' },
		{ value: 'hours-desc', label: 'Longest to binge' }
	];

	/**
	 * Under this many minutes reads as a half-hour show; at or over it, an hour-long
	 * one. 45 sits in the gap between the longest comedy and the shortest drama, so
	 * a 37-minute episode is not filed as hour-long.
	 */
	const HOUR_LONG_MINUTES = 45;
	const lengthOptions: { value: Exclude<Length, ''>; label: string }[] = [
		{ value: 'half', label: 'Half-hour' },
		{ value: 'hour', label: 'Hour-long' }
	];
	const statusOptions: { value: Exclude<Status, ''>; label: string }[] = [
		{ value: 'ended', label: 'Finished' },
		{ value: 'running', label: 'Still airing' }
	];
	const ratingOptions = [9, 8.5, 8];

	type Filters = {
		search: string;
		category: string;
		network: string;
		length: Length;
		status: Status;
		minRating: number;
		sort: `${SortKey}-${SortDirection}`;
	};

	const defaults: Filters = {
		search: '',
		category: '',
		network: '',
		length: '',
		status: '',
		minRating: 0,
		sort: 'favorites-desc'
	};

	// A hand-edited or stale link falls back to the default rather than filtering the
	// list down to nothing, so every value has to be one the controls can produce.
	const oneOf = <T,>(options: readonly T[], value: T, fallback: T) =>
		options.includes(value) ? value : fallback;

	const readFilters = (url: { searchParams: Pick<URLSearchParams, 'get'> }): Filters => {
		const params = url.searchParams;
		return {
			search: params.get('q') ?? defaults.search,
			category: oneOf(tvShowCategories, params.get('category') ?? '', defaults.category),
			network: oneOf(tvShowNetworks, params.get('network') ?? '', defaults.network),
			length: oneOf<Length>(
				lengthOptions.map((option) => option.value),
				(params.get('length') ?? '') as Length,
				defaults.length
			),
			status: oneOf<Status>(
				statusOptions.map((option) => option.value),
				(params.get('status') ?? '') as Status,
				defaults.status
			),
			minRating: oneOf(ratingOptions, Number(params.get('rating')), defaults.minRating),
			sort: oneOf(
				sortOptions.map((option) => option.value),
				(params.get('sort') ?? '') as Filters['sort'],
				defaults.sort
			)
		};
	};

	// Defaults are left out so an unfiltered page keeps a clean `/favorite-shows` URL.
	const toQuery = (filters: Filters) => {
		const params: [string, string][] = [];
		if (filters.search.trim()) params.push(['q', filters.search]);
		if (filters.category) params.push(['category', filters.category]);
		if (filters.network) params.push(['network', filters.network]);
		if (filters.length) params.push(['length', filters.length]);
		if (filters.status) params.push(['status', filters.status]);
		if (filters.minRating) params.push(['rating', String(filters.minRating)]);
		if (filters.sort !== defaults.sort) params.push(['sort', filters.sort]);
		return params.map(([key, value]) => `${key}=${encodeURIComponent(value)}`).join('&');
	};

	// Read during render, so a shared link is already filtered in the server HTML.
	const initial = readFilters(page.url);

	let search = $state(initial.search);
	let category = $state(initial.category);
	let network = $state(initial.network);
	let length = $state<Length>(initial.length);
	let status = $state<Status>(initial.status);
	let minRating = $state(initial.minRating);
	let sort = $state<Filters['sort']>(initial.sort);

	const hasFilters = $derived(
		Boolean(search.trim() || category || network || length || status || minRating)
	);

	const matchesSearch = (show: TvShow, query: string) =>
		[show.name, show.network, show.notes, ...show.categories, ...show.genres]
			.filter(Boolean)
			.join(' ')
			.toLowerCase()
			.includes(query);

	const filtered = $derived.by(() => {
		const query = search.trim().toLowerCase();

		return tvShows.filter((show) => {
			if (query && !matchesSearch(show, query)) return false;
			if (category && !show.categories.includes(category)) return false;
			if (network && show.network !== network) return false;
			// A show with no known runtime belongs to neither length.
			if (length && show.runtime <= 0) return false;
			if (length === 'half' && show.runtime >= HOUR_LONG_MINUTES) return false;
			if (length === 'hour' && show.runtime < HOUR_LONG_MINUTES) return false;
			if (status === 'ended' && show.status !== 'Ended') return false;
			if (status === 'running' && show.status === 'Ended') return false;
			if (minRating && (show.rating == null || show.rating < minRating)) return false;
			return true;
		});
	});

	/** `null` means unknown, which sorts last whichever way the list is ordered. */
	const sortValue: Record<SortKey, (show: TvShow) => number | string | null> = {
		// Favorites first, then everything by rating. Favorites get a head start
		// no rating out of 10 can close, so one number keeps both orders.
		favorites: (show) => (show.favorite ? 100 : 0) + (show.rating ?? 0),
		rating: (show) => show.rating,
		name: (show) => show.name.replace(/^(the|a|an) /i, ''),
		premiered: (show) => show.premiered,
		episodes: (show) => show.episodes,
		runtime: (show) => (show.runtime > 0 ? show.runtime : null),
		hours: (show) => (show.runtime > 0 ? hoursToWatch(show) : null)
	};

	const visible = $derived.by(() => {
		const [key, dir] = sort.split('-') as [SortKey, SortDirection];
		const direction = dir === 'asc' ? 1 : -1;
		const value = sortValue[key];

		return [...filtered].sort((a, b) => {
			const left = value(a);
			const right = value(b);
			if (left === null || right === null) {
				if (left === right) return a.name.localeCompare(b.name);
				return left === null ? 1 : -1;
			}
			const comparison =
				typeof left === 'number' && typeof right === 'number'
					? left - right
					: String(left).localeCompare(String(right));
			// Fall back to name so ties keep a stable, predictable order.
			return comparison === 0 ? a.name.localeCompare(b.name) : comparison * direction;
		});
	});

	const totals = $derived({
		episodes: visible.reduce((sum, show) => sum + show.episodes, 0),
		hours: Math.round(visible.reduce((sum, show) => sum + hoursToWatch(show), 0))
	});

	const allTotals = {
		episodes: tvShows.reduce((sum, show) => sum + show.episodes, 0),
		hours: Math.round(tvShows.reduce((sum, show) => sum + hoursToWatch(show), 0))
	};

	const toggleCategory = (value: string) => {
		category = category === value ? '' : value;
	};

	const clearFilters = () => {
		search = defaults.search;
		category = defaults.category;
		network = defaults.network;
		length = defaults.length;
		status = defaults.status;
		minRating = defaults.minRating;
	};

	// The URL is the shareable record of the current view: the controls write to it,
	// and a navigation (a pasted link, the back button) writes back into the controls.
	$effect(() => {
		const filters = readFilters(page.url);
		search = filters.search;
		category = filters.category;
		network = filters.network;
		length = filters.length;
		status = filters.status;
		minRating = filters.minRating;
		sort = filters.sort;
	});

	let urlSynced = false;

	$effect(() => {
		const query = toQuery({ search, category, network, length, status, minRating, sort });

		// Nothing to write on the first run, since the controls came from this URL.
		if (!urlSynced) {
			urlSynced = true;
			return;
		}
		if (query === window.location.search.replace(/^\?/, '')) return;

		// Shallow and replacing, so the back button leaves the page rather than
		// walking back through every keystroke.
		const target = `${resolve('/favorite-shows')}${query ? `?${query}` : ''}` as ResolvedPathname;
		goto(target, { shallow: true, replace: true });
	});

	const itemListSchema = JSON.stringify({
		'@context': 'https://schema.org',
		'@type': 'ItemList',
		name: 'Favorite TV Shows',
		description: 'Michael Bonner’s favorite TV shows.',
		numberOfItems: tvShows.length,
		itemListElement: tvShows.map((show, index) => ({
			'@type': 'ListItem',
			position: index + 1,
			item: {
				'@type': 'TVSeries',
				name: show.name,
				genre: show.categories,
				startDate: show.premiered,
				...(show.ended ? { endDate: show.ended } : {}),
				numberOfEpisodes: show.episodes,
				numberOfSeasons: show.seasons,
				...(show.imdbId ? { sameAs: `https://www.imdb.com/title/${show.imdbId}/` } : {})
			}
		}))
	});

	const labelClasses = classes.label;
	const inputClasses = classes.input;
</script>

<Seo
	title="Favorite TV Shows | Michael Bonner"
	description="The shows I rewatch, recommend, and quote too often. Search and filter by category, network, episode length, and rating."
	ogImage="/og/favorite-shows.jpg"
/>

<svelte:head>
	<link rel="canonical" href="https://michaelbonner.dev/favorite-shows" />
	<!-- eslint-disable-next-line svelte/no-at-html-tags -->
	{@html `<${'script'} type="application/ld+json">${itemListSchema}</${'script'}>`}
</svelte:head>

<div class="container mx-auto px-6 sm:px-8">
	<header class="grid gap-8 py-16 lg:grid-cols-[minmax(0,58ch)_1fr] lg:items-end lg:py-24">
		<div class="grid gap-5">
			<p class={classes.eyebrow}>On repeat</p>
			<h1 class="text-h1 text-ink font-serif font-semibold">Favorite TV Shows</h1>
			<p class="text-lead text-ink-muted font-serif">
				The shows I rewatch, recommend, and quote too often. Mostly comedy, with a few dramas I
				think about more than I should. Filter by category, network, or how long each episode runs.
			</p>
		</div>

		<dl class="grid grid-cols-3 gap-4 lg:justify-self-end">
			{#each [{ label: 'Shows', value: tvShows.length }, { label: 'Episodes', value: allTotals.episodes }, { label: 'Hours', value: allTotals.hours }] as stat (stat.label)}
				<div class="border-rule border-l pl-4">
					<dt class={classes.label}>{stat.label}</dt>
					<dd class="text-h2 text-ink font-serif font-semibold tabular-nums">
						{stat.value.toLocaleString()}
					</dd>
				</div>
			{/each}
		</dl>
	</header>

	<div class="border-rule border-t pt-10 pb-16">
		<div class={classNames(classes.surface, 'grid gap-4 p-5')}>
			<!--
				Labels sit beside their control rather than wrapping it: a <label> that wraps
				a <select> pulls every option into its accessible name.
			-->
			<div class="grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
				<div class="grid gap-1 sm:col-span-2">
					<label for="show-search" class={labelClasses}>Search</label>
					<input
						id="show-search"
						type="search"
						bind:value={search}
						placeholder="Title, network, genre&hellip;"
						class={inputClasses}
					/>
				</div>

				<div class="grid gap-1">
					<label for="show-category" class={labelClasses}>Category</label>
					<select id="show-category" bind:value={category} class={inputClasses}>
						<option value="">Any category</option>
						{#each tvShowCategories as option (option)}
							<option value={option}>{option}</option>
						{/each}
					</select>
				</div>

				<div class="grid gap-1">
					<label for="show-network" class={labelClasses}>Network</label>
					<select id="show-network" bind:value={network} class={inputClasses}>
						<option value="">Any network</option>
						{#each tvShowNetworks as option (option)}
							<option value={option}>{option}</option>
						{/each}
					</select>
				</div>

				<div class="grid gap-1">
					<label for="show-length" class={labelClasses}>Episode length</label>
					<select id="show-length" bind:value={length} class={inputClasses}>
						<option value="">Any length</option>
						{#each lengthOptions as option (option.value)}
							<option value={option.value}>{option.label}</option>
						{/each}
					</select>
				</div>

				<div class="grid gap-1">
					<label for="show-status" class={labelClasses}>Status</label>
					<select id="show-status" bind:value={status} class={inputClasses}>
						<option value="">Any status</option>
						{#each statusOptions as option (option.value)}
							<option value={option.value}>{option.label}</option>
						{/each}
					</select>
				</div>

				<div class="grid gap-1">
					<label for="show-rating" class={labelClasses}>TVMaze rating</label>
					<select id="show-rating" bind:value={minRating} class={inputClasses}>
						<option value={0}>Any</option>
						{#each ratingOptions as level (level)}
							<option value={level}>{level}+</option>
						{/each}
					</select>
				</div>

				<div class="grid gap-1">
					<label for="show-sort" class={labelClasses}>Sort by</label>
					<select id="show-sort" bind:value={sort} class={inputClasses}>
						{#each sortOptions as option (option.value)}
							<option value={option.value}>{option.label}</option>
						{/each}
					</select>
				</div>
			</div>

			<div class="border-rule flex flex-wrap items-center justify-between gap-4 border-t pt-4">
				<p aria-live="polite" class={classNames(classes.label, 'tabular-nums')}>
					Showing {visible.length} of {tvShows.length} shows &middot;
					{totals.episodes.toLocaleString()} episodes &middot; &asymp;
					{totals.hours.toLocaleString()} hours
				</p>
				{#if hasFilters}
					<button
						type="button"
						onclick={clearFilters}
						class={classNames(classes.label, 'hover:text-accent cursor-pointer')}
					>
						Clear filters
					</button>
				{/if}
			</div>
		</div>

		{#if visible.length === 0}
			<p
				class={classNames(
					classes.surface,
					'text-lead text-ink-muted mt-8 p-10 text-center font-serif'
				)}
			>
				No shows match those filters.
			</p>
		{:else}
			<ul class="mt-8 grid grid-cols-2 gap-4 sm:grid-cols-3 sm:gap-6 lg:grid-cols-4 xl:grid-cols-5">
				{#each visible as show, index (show.slug)}
					<li>
						<TvShowCard
							{show}
							activeCategory={category}
							onCategory={toggleCategory}
							eager={index < 5}
						/>
					</li>
				{/each}
			</ul>
		{/if}

		<p class={classNames(classes.label, 'mt-10')}>
			Posters, episode counts, and audience ratings from
			<a
				href="https://www.tvmaze.com/"
				target="_blank"
				rel="noopener noreferrer"
				class="hover:text-accent underline underline-offset-2"
			>
				TVMaze
			</a>
			(<a
				href="https://creativecommons.org/licenses/by-sa/4.0/"
				target="_blank"
				rel="noopener noreferrer"
				class="hover:text-accent underline underline-offset-2"
			>
				CC BY-SA
			</a>). Hours assume you watch every episode back to back.
		</p>
	</div>
</div>
