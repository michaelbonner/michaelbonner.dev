<script lang="ts">
	import '../app.css';
	import '@fontsource-variable/newsreader';
	import '@fontsource-variable/public-sans';
	// The Latin subsets are what nearly every page renders in. Preloading them
	// starts the download alongside the CSS instead of after it, so the swap
	// lands before first paint on most connections.
	import newsreaderLatin from '@fontsource-variable/newsreader/files/newsreader-latin-wght-normal.woff2?url';
	import publicSansLatin from '@fontsource-variable/public-sans/files/public-sans-latin-wght-normal.woff2?url';

	import { browser } from '$app/env';
	import { afterNavigate, beforeNavigate } from '$app/navigation';
	import { page } from '$app/state';
	import { PUBLIC_POSTHOG_ENABLED, PUBLIC_POSTHOG_API_KEY } from '$app/env/public';
	import { partytownSnippet } from '@qwik.dev/partytown/integration';
	import { classNames } from '../functions/classNames';
	import Menu from '../icons/Menu.svelte';
	import { classes } from '../styles/classes';
	import { resolve } from '$app/paths';
	interface Props {
		children?: import('svelte').Snippet;
	}

	let { children }: Props = $props();

	/*
	 * Marks the moment the app is interactive. Before this, the server-rendered
	 * markup is on screen but has no event listeners, so the E2E tests wait for
	 * it before typing or clicking (see e2e/hydration.ts).
	 */
	$effect(() => {
		document.documentElement.dataset.hydrated = '';
	});

	/*
	 * The header stays deliberately short. "Home" is not in it because the
	 * wordmark to its left already goes there, which frees the slot for Uses —
	 * the one footer-only page whose audience overlaps the blog's.
	 */
	const mainNav = [
		{ label: 'Blog', href: resolve('/blog') },
		{ label: 'Uses', href: resolve('/uses') },
		{ label: 'Contact', href: resolve('/contact') }
	];

	/*
	 * The mobile panel is vertical, so rows are free and it can carry the whole
	 * site without crowding anything. That matters most here: on a phone the
	 * footer is the longest possible scroll away.
	 */
	const mobileNav = [
		{ label: 'Home', href: resolve('/') },
		{ label: 'Blog', href: resolve('/blog') },
		{ label: 'Uses', href: resolve('/uses') },
		{ label: 'Resume', href: resolve('/resume') },
		{ label: 'Favorite Restaurants', href: resolve('/restaurants') },
		{ label: 'Favorite Shows', href: resolve('/favorite-shows') },
		{ label: 'Patents', href: resolve('/patents') },
		{ label: 'Contact', href: resolve('/contact') }
	];

	const footerNav = [
		{ label: 'Home', href: resolve('/') },
		{ label: 'Blog', href: resolve('/blog') },
		{ label: 'Uses', href: resolve('/uses') },
		{ label: 'Resume', href: resolve('/resume') },
		{ label: 'Favorite Restaurants', href: resolve('/restaurants') },
		{ label: 'Favorite Shows', href: resolve('/favorite-shows') },
		{ label: 'Patents', href: resolve('/patents') },
		{ label: 'Policies', href: resolve('/policies') },
		{ label: 'Contact', href: resolve('/contact') }
	];

	// The home link should only light up on home itself; every other section
	// link also covers its child routes, so a blog post still marks "Blog".
	const isCurrent = (href: string) =>
		href === resolve('/') ? page.url.pathname === href : page.url.pathname.startsWith(href);

	let menuOpen = $state(false);
	let headerEl = $state<HTMLElement>();
	let menuButtonEl = $state<HTMLButtonElement>();

	/*
	 * Escape returns focus to the button that opened the panel; a pointer press
	 * outside just dismisses it, because focus is already headed elsewhere.
	 */
	const closeMenu = (returnFocus = false) => {
		if (!menuOpen) return;
		menuOpen = false;
		if (returnFocus) menuButtonEl?.focus();
	};

	// Following a link inside the panel should leave it closed behind you.
	afterNavigate(() => closeMenu());

	if (browser && PUBLIC_POSTHOG_ENABLED !== 'false' && PUBLIC_POSTHOG_API_KEY) {
		const apiKey = PUBLIC_POSTHOG_API_KEY;

		/*
		 * posthog-js is ~100 KB over the wire, the largest script on the site.
		 * Imported statically it is modulepreloaded with the page and competes
		 * with the CSS, fonts, and hero for the first paint on a phone, so it
		 * waits for the load event and an idle moment instead. Navigation
		 * events queue on the promise, so the first pageview is still sent.
		 */
		const posthogReady = new Promise<void>((resolve) => {
			const whenIdle = () =>
				'requestIdleCallback' in window
					? requestIdleCallback(() => resolve(), { timeout: 3000 })
					: setTimeout(resolve, 1);
			if (document.readyState === 'complete') whenIdle();
			else addEventListener('load', whenIdle, { once: true });
		})
			.then(() => import('posthog-js'))
			.then(({ default: posthog }) => {
				posthog.init(apiKey, {
					api_host: 'https://g.michaelbonner.dev',
					capture_pageleave: false,
					capture_pageview: false,
					defaults: '2026-05-30',
					ui_host: 'https://us.posthog.com'
				});
				return posthog;
			});

		// Shallow navigations (the restaurant filters rewriting the query string)
		// stay on the same page, so they are not pageviews.
		beforeNavigate(({ shallow }) => {
			if (!shallow) posthogReady.then((posthog) => posthog.capture('$pageleave'));
		});
		afterNavigate(({ shallow }) => {
			if (!shallow) posthogReady.then((posthog) => posthog.capture('$pageview'));
		});
	}

	const children_render = $derived(children);
</script>

<svelte:head>
	<link rel="preload" href={newsreaderLatin} as="font" type="font/woff2" crossorigin="anonymous" />
	<link rel="preload" href={publicSansLatin} as="font" type="font/woff2" crossorigin="anonymous" />
	<meta name="theme-color" content="#faf6f2" />
	<meta name="color-scheme" content="light" />
	<meta property="og:url" content={`https://michaelbonner.dev${page.url.pathname}`} />
	<meta property="og:locale" content="en_US" />
	<meta name="author" content="Michael Bonner" />
	<meta property="profile:first_name" content="Michael" />
	<meta property="profile:last_name" content="Bonner" />
	<meta property="profile:username" content="michaelbonner" />
	<meta property="fb:app_id" content="383758763158159" />

	<link rel="shortcut icon" href="/favicon.ico" type="image/x-icon" />
	<link rel="apple-touch-icon" href="/apple-touch-icon.png" />
	<link rel="apple-touch-icon" sizes="57x57" href="/apple-touch-icon-57x57.png" />
	<link rel="apple-touch-icon" sizes="72x72" href="/apple-touch-icon-72x72.png" />
	<link rel="apple-touch-icon" sizes="76x76" href="/apple-touch-icon-76x76.png" />
	<link rel="apple-touch-icon" sizes="114x114" href="/apple-touch-icon-114x114.png" />
	<link rel="apple-touch-icon" sizes="120x120" href="/apple-touch-icon-120x120.png" />
	<link rel="apple-touch-icon" sizes="144x144" href="/apple-touch-icon-144x144.png" />
	<link rel="apple-touch-icon" sizes="152x152" href="/apple-touch-icon-152x152.png" />
	<link rel="apple-touch-icon" sizes="180x180" href="/apple-touch-icon-180x180.png" />

	<script>
		// Forward the necessary functions to the web worker layer
		partytown = {
			forward: ['dataLayer.push', 'gtag']
		};
	</script>

	<!-- eslint-disable @typescript-eslint/no-unused-expressions -->
	<!-- eslint-disable svelte/no-at-html-tags -->
	{@html '<script>' + partytownSnippet() + '</script>'}
	<!-- eslint-enable svelte/no-at-html-tags -->
	<!-- eslint-enable @typescript-eslint/no-unused-expressions -->

	<script
		type="text/partytown"
		src="https://www.googletagmanager.com/gtag/js?id=GTM-PCQSF3Z"
	></script>
	<script type="text/partytown">
		window.dataLayer = window.dataLayer || [];
		window.gtag = function () {
			dataLayer.push(arguments);
		};
		gtag('js', new Date());
		gtag('config', 'GTM-PCQSF3Z');
	</script>

	<script type="application/ld+json">
		{
			"@context": "https://schema.org",
			"@type": "Person",
			"name": "Michael Bonner",
			"alternateName": "Mike Bonner",
			"url": "https://michaelbonner.dev/",
			"image": "https://michaelbonner.dev/images/on-the-beach-600.jpg",
			"jobTitle": "Web Developer",
			"worksFor": {
				"@type": "Organization",
				"name": "Bootpack Digital",
				"url": "https://bootpackdigital.com"
			},
			"address": {
				"@type": "PostalAddress",
				"addressLocality": "Salt Lake City",
				"addressRegion": "UT",
				"addressCountry": "US"
			},
			"email": "mailto:michaelbonner@michaelbonner.dev",
			"sameAs": [
				"https://github.com/michaelbonner",
				"https://www.linkedin.com/in/michaelbonner",
				"https://www.instagram.com/michael__bonner"
			],
			"description": "Web developer in Salt Lake City, Utah. Founder of Bootpack Digital. Building websites, web apps, and mobile apps since 2003.",
			"knowsAbout": [
				"JavaScript",
				"TypeScript",
				"React",
				"Svelte",
				"Node",
				"PHP",
				"AWS",
				"Serverless",
				"Next.js",
				"Gatsby",
				"GraphQL",
				"Prisma",
				"Apollo",
				"Laravel",
				"MongoDB",
				"MySQL",
				"PostgreSQL",
				"WordPress",
				"Shopify"
			],
			"hasOccupation": {
				"@type": "Occupation",
				"name": "Web Developer",
				"description": "Building websites, web apps, and mobile apps.",
				"estimatedSalary": [
					{
						"@type": "MonetaryAmountDistribution",
						"currency": "USD",
						"duration": "PT1H",
						"median": "120",
						"name": "Hourly Rate"
					}
				],
				"mainEntityOfPage": {
					"@type": "WebPage",
					"lastReviewed": "2025-08-26T14:20:00-06:00"
				},
				"occupationLocation": [
					{
						"@type": "City",
						"name": "Salt Lake City"
					}
				]
			},
			"memberOf": [
				{
					"@type": "Organization",
					"name": "Bootpack Digital"
				}
			],
			"mainEntityOfPage": {
				"@type": "WebPage",
				"@id": "https://michaelbonner.dev/"
			},
			"makesOffer": [
				{
					"@type": "Offer",
					"itemOffered": {
						"@type": "Service",
						"name": "Web Development",
						"provider": {
							"@type": "Organization",
							"name": "Bootpack Digital"
						}
					}
				},
				{
					"@type": "Offer",
					"itemOffered": {
						"@type": "Service",
						"name": "Web Design",
						"provider": {
							"@type": "Organization",
							"name": "Bootpack Digital"
						}
					}
				},
				{
					"@type": "Offer",
					"itemOffered": {
						"@type": "Service",
						"name": "Digital Marketing",
						"provider": {
							"@type": "Organization",
							"name": "Bootpack Digital"
						}
					}
				},
				{
					"@type": "Offer",
					"itemOffered": {
						"@type": "Service",
						"name": "Software Consulting",
						"provider": {
							"@type": "Organization",
							"name": "Bootpack Digital"
						}
					}
				}
			]
		}
	</script>
</svelte:head>

<svelte:window
	onkeydown={(event) => {
		if (event.key === 'Escape') closeMenu(true);
	}}
	onpointerdown={(event) => {
		if (menuOpen && !headerEl?.contains(event.target as Node)) closeMenu();
	}}
/>

<div class="bg-ground text-ink flex min-h-screen flex-col">
	<!--
		A hairline under the header is the only separation it needs; the old version
		floated the wordmark and nav on the same field as the page content with no
		edge at all. Sticky with a translucent ground so long pages keep the nav.
	-->
	<header
		bind:this={headerEl}
		class={classNames(
			'border-rule sticky top-0 isolate z-30 border-b print:hidden',
			'bg-ground/85 supports-[not(backdrop-filter:blur(0))]:bg-ground backdrop-blur-sm'
		)}
	>
		<!--
			`py-2.5` on mobile against `py-4` above it: the menu button is a 44px touch
			target, taller than the wordmark it sits beside, so the row needs less
			padding around it to land on the same 65px the desktop layout measures.
			Both breakpoints matching is what lets `--header-height` be one value.
		-->
		<div
			class="container mx-auto flex items-center justify-between gap-6 px-6 py-2.5 sm:px-8 sm:py-4"
		>
			<a
				href={resolve('/')}
				class={classNames(
					'text-ink font-serif text-xl font-semibold tracking-tight no-underline sm:text-2xl',
					'hover:text-accent transition-colors duration-150 ease-out'
				)}
			>
				Michael Bonner
			</a>

			<nav class="hidden items-baseline gap-7 sm:flex" aria-label="Main">
				{#each mainNav as item (item.href)}
					<a
						href={item.href}
						class={classes.menuItem}
						aria-current={isCurrent(item.href) ? 'page' : undefined}
					>
						{item.label}
					</a>
				{/each}
			</nav>

			<!--
				A labelled button rather than a bare glyph: "Menu" next to the bars
				costs one word and removes any doubt about what the icon does.
			-->
			<button
				bind:this={menuButtonEl}
				type="button"
				aria-controls="mobile-nav"
				aria-expanded={menuOpen}
				class={classNames(
					'-mr-2 inline-flex min-h-11 cursor-pointer items-center gap-2 rounded-lg px-2 sm:hidden',
					'text-ui font-sans font-medium tracking-wide',
					'transition-colors duration-150 ease-out',
					menuOpen ? 'text-ink' : 'text-ink-muted hover:text-ink'
				)}
				onclick={() => (menuOpen = !menuOpen)}
			>
				Menu
				<Menu className="size-[1.15em]" open={menuOpen} />
			</button>
		</div>

		<!--
			Positioned against the header rather than in its flow, so opening the
			panel never changes the header's height and `--header-height` stays a
			true measurement for anchor offsets.
		-->
		{#if menuOpen}
			<nav
				id="mobile-nav"
				class={classNames(
					'border-rule bg-ground shadow-lift absolute inset-x-0 top-full border-b sm:hidden',
					'motion-safe:animate-[menu-in_150ms_ease-out]'
				)}
				aria-label="Main"
			>
				<div class="container mx-auto grid gap-1 px-6 py-3">
					{#each mobileNav as item (item.href)}
						<a
							href={item.href}
							class={classNames(
								classes.menuItem,
								/*
									A full-width row with real padding: the underline treatment the
									desktop nav uses is a poor touch target on its own.
								*/
								'hover:bg-ground-sunken rounded-lg px-2 py-2.5 after:hidden',
								/* The wiping underline is hidden here, so the current page is marked with a fill. */
								'aria-[current=page]:bg-accent-soft aria-[current=page]:text-accent'
							)}
							aria-current={isCurrent(item.href) ? 'page' : undefined}
						>
							{item.label}
						</a>
					{/each}
				</div>
			</nav>
		{/if}
	</header>

	<main class="flex-1">
		{@render children_render?.()}
	</main>

	<footer class="border-rule bg-ground-sunken mt-24 border-t print:hidden">
		<div class="container mx-auto grid gap-10 px-6 py-14 sm:px-8 lg:grid-cols-[1fr_auto]">
			<div class="grid max-w-md gap-3">
				<p class="text-h3 text-ink font-serif font-semibold">Michael Bonner</p>
				<p class="text-ui text-ink-muted font-sans">
					Web developer in Salt Lake City, Utah. Building websites, web apps, and mobile apps since
					2003.
				</p>
			</div>

			<nav
				class="grid gap-x-10 gap-y-3 self-start sm:grid-cols-2 lg:justify-items-end"
				aria-label="Footer"
			>
				{#each footerNav as item (item.href)}
					<a
						href={item.href}
						class={classes.menuItem}
						aria-current={isCurrent(item.href) ? 'page' : undefined}
					>
						{item.label}
					</a>
				{/each}
			</nav>
		</div>

		<div class="border-rule border-t">
			<div class="container mx-auto px-6 py-6 sm:px-8">
				<p class="text-ui-sm text-ink-faint font-sans">
					&copy; 2021&ndash;{new Date().getFullYear()} Michael Bonner
				</p>
			</div>
		</div>
	</footer>
</div>
