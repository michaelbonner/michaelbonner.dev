<script lang="ts">
	import { classNames } from '../functions/classNames';
	import { classes } from '../styles/classes';
	import { tvShowPoster } from '#lib/data/tvShowPosters.js';
	import { hoursToWatch, yearsLabel, type TvShow } from '#lib/data/tvShows.js';

	interface Props {
		show: TvShow;
		/** The category filter currently applied, so its chip can read as selected. */
		activeCategory: string;
		onCategory: (category: string) => void;
		/** The first row is above the fold, so it loads eagerly. */
		eager?: boolean;
	}

	let { show, activeCategory, onCategory, eager = false }: Props = $props();

	const poster = $derived(tvShowPoster(show.slug));
	const hours = $derived(Math.round(hoursToWatch(show)));
	const hasRuntime = $derived(show.runtime > 0);
	// One string, so the separators keep their spaces however the markup is wrapped.
	const compactStats = $derived(
		[
			`${show.episodes} eps`,
			`${show.seasons} ${show.seasons === 1 ? 'season' : 'seasons'}`,
			hasRuntime ? `${show.runtime}m` : ''
		]
			.filter(Boolean)
			.join(' · ')
	);

	/*
	 * Matches the grid in +page.svelte: half the width on phones, a third from sm,
	 * a quarter from lg, and a fixed share of the container from xl and 2xl. The
	 * posters carry width descriptors (see tvShowPosters.ts), so the browser can
	 * use this to pick the smallest file that still looks sharp.
	 */
	const sizes =
		'(min-width: 1536px) 280px, (min-width: 1280px) 225px, (min-width: 1024px) 25vw, (min-width: 640px) 33vw, 50vw';
</script>

<!--
	`@container` lets the stats switch layout on the card's own width rather than the
	viewport's: two cards side by side on a phone are too narrow for three labelled
	columns, and so are three cards at sm.
-->
<article
	data-show={show.name}
	data-favorite={show.favorite ? '' : undefined}
	class={classNames(
		// Spelled out rather than built on `classes.surface`, whose `border-rule`
		// would win the cascade over the favorite's border.
		'bg-surface shadow-panel @container flex h-full flex-col overflow-hidden rounded-xl border',
		show.favorite ? 'border-accent-bright ring-accent-bright/40 ring-1' : 'border-rule'
	)}
>
	<!--
		The box holds the poster's 2:3 shape whether or not the image has arrived, so
		the grid never shifts. The title sits right below, so the poster is decorative.
	-->
	<div class="bg-ground-sunken relative aspect-[2/3] overflow-hidden">
		<!--
			The <picture> enhanced:img renders is what needs the full box, hence a wrapper
			of its own: a bare `*:size-full` on the box above also stretched the badges.
		-->
		<div class="absolute inset-0 *:size-full">
			{#if poster}
				<enhanced:img
					src={poster}
					alt=""
					loading={eager ? 'eager' : 'lazy'}
					{sizes}
					class="size-full object-cover"
				/>
			{:else}
				<div
					aria-hidden="true"
					class="text-ink-faint grid place-items-center p-4 text-center font-serif text-lg"
				>
					{show.name}
				</div>
			{/if}
		</div>

		<!-- One row that wraps, so the two badges stack on a narrow card instead of overlapping. -->
		<div
			data-badges
			class="absolute inset-x-2 top-2 flex flex-wrap items-start justify-between gap-1.5"
		>
			{#if show.favorite}
				<p
					class="bg-accent text-ground shadow-panel inline-flex items-center gap-1 rounded-md px-2 py-0.5 font-sans text-[0.75rem] font-semibold"
				>
					<span aria-hidden="true">★</span>
					<!-- Shortened on a narrow card so it leaves room for the rating beside it. -->
					<span class="hidden @[13.5rem]:inline">Personal favorite</span>
					<span class="@[13.5rem]:hidden">Favorite</span>
				</p>
			{/if}

			{#if show.rating != null}
				<p
					title="TVMaze audience rating"
					class="bg-surface/95 text-ink shadow-panel ml-auto rounded-md px-2 py-0.5 font-sans text-[0.8125rem] font-semibold tabular-nums"
				>
					<span class="sr-only">TVMaze rating</span>
					{show.rating.toFixed(1)}<span class="text-ink-muted"> /10 </span>
				</p>
			{/if}
		</div>
	</div>

	<div class="flex flex-1 flex-col gap-3 p-3 @[13rem]:p-4">
		<div>
			<h2 class="text-ink font-serif text-[1.125rem] leading-snug font-semibold">
				{show.name}
			</h2>
			<p class={classNames(classes.label, 'mt-0.5')}>
				{yearsLabel(show)} &middot; {show.network}
			</p>
			{#if show.notes}
				<p class="text-ui text-ink-muted mt-1 font-serif">{show.notes}</p>
			{/if}
		</div>

		<ul class="flex flex-wrap gap-1.5" aria-label="Categories">
			{#each show.categories as category (category)}
				<li>
					<button
						type="button"
						aria-pressed={activeCategory === category}
						onclick={() => onCategory(category)}
						class={classNames(
							'cursor-pointer rounded-full border px-2 py-0.5 font-sans text-[0.75rem] font-medium transition-colors duration-150',
							activeCategory === category
								? 'border-accent-bright bg-accent-soft text-accent'
								: 'border-rule text-ink-muted hover:border-rule-strong hover:text-ink'
						)}
					>
						{category}
					</button>
				</li>
			{/each}
		</ul>

		<!--
			Three labelled columns need about 13rem. Below that the same facts read as
			one wrapping line, so nothing is clipped by the card's overflow-hidden.
		-->
		<dl
			class="border-rule mt-auto hidden grid-cols-3 gap-2 border-t pt-3 text-center @[13rem]:grid"
		>
			<div>
				<dt class={classes.label}>Episodes</dt>
				<dd class="text-ui text-ink font-sans font-medium tabular-nums">{show.episodes}</dd>
			</div>
			<div>
				<dt class={classes.label}>Seasons</dt>
				<dd class="text-ui text-ink font-sans font-medium tabular-nums">{show.seasons}</dd>
			</div>
			<div>
				<dt class={classes.label}>Length</dt>
				<dd class="text-ui text-ink font-sans font-medium tabular-nums">
					{hasRuntime ? `${show.runtime}m` : 'Unknown'}
				</dd>
			</div>
		</dl>
		<p
			data-compact-stats
			class="border-rule text-ui text-ink mt-auto border-t pt-3 font-sans font-medium tabular-nums @[13rem]:hidden"
		>
			{compactStats}
		</p>

		<p class="flex flex-wrap items-center justify-between gap-x-3 gap-y-1">
			{#if hasRuntime}
				<span class={classNames(classes.label, 'tabular-nums')}>
					&asymp; {hours.toLocaleString()}
					{hours === 1 ? 'hr' : 'hrs'} to binge
				</span>
			{/if}
			<span class="flex gap-3">
				{#if show.imdbId}
					<a
						href={`https://www.imdb.com/title/${show.imdbId}/`}
						target="_blank"
						rel="noopener noreferrer"
						aria-label={`${show.name} on IMDb`}
						class={classNames(classes.label, 'hover:text-accent underline underline-offset-2')}
					>
						IMDb
					</a>
				{/if}
				<a
					href={show.tvmazeUrl}
					target="_blank"
					rel="noopener noreferrer"
					aria-label={`${show.name} on TVMaze`}
					class={classNames(classes.label, 'hover:text-accent underline underline-offset-2')}
				>
					TVMaze
				</a>
			</span>
		</p>
	</div>
</article>
