<script lang="ts">
	import { resolve } from '$app/paths';
	import { resume } from '#lib/data/resume.js';
	import Section from '../../components/Section.svelte';
	import Seo from '../../components/Seo.svelte';
	import { classNames } from '../../functions/classNames';
	import { classes } from '../../styles/classes';
</script>

<Seo
	title="Resume | Michael Bonner"
	description="Full-stack TypeScript developer and founder of Bootpack Digital in Salt Lake City. Experience with React, Next.js, SvelteKit, React Native, Postgres, AWS, and Cloudflare."
	ogImage="/og/resume.jpg"
/>

<svelte:head>
	<link rel="canonical" href="https://michaelbonner.dev/resume" />
</svelte:head>

<div class="container mx-auto max-w-4xl px-6 sm:px-8 print:max-w-none print:px-0">
	<header class="grid gap-6 py-14 lg:py-20 print:gap-3 print:py-0 print:pb-6">
		<div class="flex flex-col gap-6 sm:flex-row sm:items-start sm:justify-between">
			<div class="grid gap-3">
				<p class={classNames(classes.eyebrow, 'print:hidden')}>Resume</p>
				<h1 class="text-h1 text-ink font-serif font-semibold">{resume.name}</h1>
				<p class="text-lead text-ink-muted max-w-[55ch] font-serif">{resume.headline}</p>
			</div>

			<div class="flex shrink-0 flex-wrap items-center gap-3 sm:pt-2 print:hidden">
				<a href={resume.pdfPath} download={resume.pdfFilename} class={classes.button}>
					<svg
						aria-hidden="true"
						viewBox="0 0 20 20"
						fill="none"
						stroke="currentColor"
						stroke-width="1.75"
						stroke-linecap="round"
						stroke-linejoin="round"
						class="size-4 shrink-0"
					>
						<path d="M10 3.25v9.5" />
						<path d="m6.25 9.25 3.75 3.75 3.75-3.75" />
						<path d="M3.75 15.75h12.5" />
					</svg>
					<span>Download PDF</span>
				</a>
				<button type="button" onclick={() => window.print()} class={classes.buttonQuiet}>
					Print
				</button>
			</div>
		</div>

		<ul
			class="border-rule text-ui text-ink-muted flex flex-wrap items-center gap-x-5 gap-y-2 border-t pt-5 font-sans print:pt-3"
		>
			<li>{resume.location}</li>
			<li>
				<a href={`mailto:${resume.email}`} class={classes.bodyLink}>{resume.email}</a>
			</li>
			{#each resume.links as link (link.href)}
				<li>
					<a href={link.href} target="_blank" rel="noreferrer" class={classes.bodyLink}>
						{link.display}
					</a>
				</li>
			{/each}
		</ul>
	</header>

	<div class="grid gap-14 lg:gap-16 print:gap-8">
		<Section eyebrow="Profile" heading="Summary">
			<div
				class="text-ink-muted grid max-w-[68ch] gap-4 font-serif text-[1.0625rem] leading-relaxed"
			>
				{#each resume.summary as paragraph (paragraph)}
					<p>{paragraph}</p>
				{/each}
			</div>
		</Section>

		<Section eyebrow="History" heading="Work Experience">
			<ol class="divide-rule divide-y">
				{#each resume.experience as item, index (`${item.company}-${item.role}-${item.period}`)}
					<li
						class={classNames(
							'grid gap-4 md:grid-cols-[12.5rem_1fr] md:gap-8',
							index === 0 ? 'pb-8' : 'py-8',
							index === resume.experience.length - 1 ? 'pb-0' : ''
						)}
					>
						<div class="grid content-start gap-1">
							<p class={classNames(classes.label, 'tabular-nums')}>
								{item.period}
							</p>
							{#if item.location}
								<p class="text-ui-sm text-ink-faint font-sans">{item.location}</p>
							{/if}
						</div>

						<div class="grid gap-3">
							<div class="grid gap-0.5">
								<h3 class="text-h3 text-ink font-serif font-semibold">{item.role}</h3>
								<p class="text-ui text-accent font-sans font-medium">{item.company}</p>
							</div>

							<p class="text-ink-muted max-w-[65ch] font-serif text-[1.0625rem] leading-relaxed">
								{item.summary}
							</p>

							{#if item.highlights && item.highlights.length > 0}
								<ul
									class="text-ink-muted marker:text-rule-strong grid max-w-[65ch] list-disc gap-2 pl-5 font-serif text-[1rem] leading-relaxed"
								>
									{#each item.highlights as highlight (highlight.text)}
										<li>
											{#if highlight.lead}
												<strong class="text-ink font-semibold">{highlight.lead}</strong>
												{highlight.text}
											{:else}
												{highlight.text}
											{/if}
										</li>
									{/each}
								</ul>
							{/if}
						</div>
					</li>
				{/each}
			</ol>
		</Section>

		<Section eyebrow="Toolkit" heading="Skills">
			<dl class="divide-rule divide-y">
				{#each resume.skills as group, index (group.label)}
					<div
						class={classNames(
							'grid gap-2 md:grid-cols-[12.5rem_1fr] md:gap-8',
							index === 0 ? 'pb-5' : 'py-5',
							index === resume.skills.length - 1 ? 'pb-0' : ''
						)}
					>
						<dt class={classNames(classes.label, 'md:pt-0.5')}>{group.label}</dt>
						<dd class="text-ui text-ink font-sans leading-relaxed">
							{group.items.join(', ')}
						</dd>
					</div>
				{/each}
			</dl>
		</Section>

		<Section eyebrow="Shipped" heading="Products & Open Source">
			<div class="grid gap-10 md:grid-cols-2 md:gap-12">
				<div class="grid content-start gap-4">
					<h3 class="text-h3 text-ink font-serif font-semibold">Products I built and run</h3>
					<ul class="divide-rule divide-y">
						{#each resume.products as product, index (product.name)}
							<li class={classNames('grid gap-1', index === 0 ? 'pb-4' : 'py-4')}>
								<div class="flex flex-wrap items-baseline justify-between gap-x-3 gap-y-1">
									<a
										href={product.url}
										target="_blank"
										rel="noreferrer"
										class={classNames(
											classes.bodyLink,
											'text-ink font-serif text-[1.0625rem] font-semibold'
										)}
									>
										{product.name}
									</a>
									<span class="text-ui-sm text-ink-faint font-sans">{product.displayUrl}</span>
								</div>
								<p class="text-ink-muted font-serif text-[0.9875rem] leading-relaxed">
									{product.description}
								</p>
							</li>
						{/each}
					</ul>
				</div>

				<div class="grid content-start gap-4">
					<h3 class="text-h3 text-ink font-serif font-semibold">Open source tools</h3>
					<ul class="divide-rule divide-y">
						{#each resume.openSource as tool, index (tool.name)}
							<li class={classNames('grid gap-1', index === 0 ? 'pb-4' : 'py-4')}>
								<div class="flex flex-wrap items-baseline justify-between gap-x-3 gap-y-1">
									<a
										href={tool.url}
										target="_blank"
										rel="noreferrer"
										class={classNames(
											classes.bodyLink,
											'text-ink font-serif text-[1.0625rem] font-semibold'
										)}
									>
										{tool.name}
									</a>
									{#if tool.githubUrl}
										<a
											href={tool.githubUrl}
											target="_blank"
											rel="noreferrer"
											aria-label={`${tool.name} on GitHub`}
											class={classNames(classes.bodyLink, 'text-ui-sm text-ink-faint font-sans')}
										>
											GitHub
										</a>
									{/if}
								</div>
								<p class="text-ink-muted font-serif text-[0.9875rem] leading-relaxed">
									{tool.description}
								</p>
							</li>
						{/each}
					</ul>
				</div>
			</div>
		</Section>

		<Section
			eyebrow="Inventions"
			heading="Patents"
			meta={`${resume.patents.length} granted US patents`}
		>
			<ul class="divide-rule divide-y">
				{#each resume.patents as patent, index (patent.patentNumber)}
					<li
						class={classNames(
							'grid gap-2 md:grid-cols-[12.5rem_1fr] md:gap-8',
							index === 0 ? 'pb-6' : 'py-6',
							index === resume.patents.length - 1 ? 'pb-0' : ''
						)}
					>
						<div class="grid content-start gap-0.5">
							<p class="text-ui-sm text-accent font-sans font-medium tracking-wide tabular-nums">
								{patent.patentNumber}
							</p>
							<p class="text-ui-sm text-ink-faint font-sans">Issued {patent.issueDate}</p>
						</div>

						<div class="grid gap-1.5">
							<h3 class="text-h3 text-ink font-serif font-semibold">
								<a href={patent.url} target="_blank" rel="noreferrer" class={classes.bodyLink}>
									{patent.title}
								</a>
							</h3>
							<p class="text-ink-muted max-w-[65ch] font-serif text-[1rem] leading-relaxed">
								{patent.summary}
							</p>
						</div>
					</li>
				{/each}
			</ul>

			<p class="text-ui text-ink-muted mt-6 font-sans print:hidden">
				See full filing details on the <a href={resolve('/patents')} class={classes.bodyLink}>
					patents page
				</a>.
			</p>
		</Section>

		<Section eyebrow="Background" heading="Education">
			{#each resume.education as edu (edu.school)}
				<div class="grid gap-4 md:grid-cols-[12.5rem_1fr] md:gap-8">
					<div class="grid content-start gap-1">
						<p class={classNames(classes.label, 'tabular-nums')}>{edu.period}</p>
						<p class="text-ui-sm text-ink-faint font-sans">{edu.location}</p>
					</div>
					<div class="grid gap-2">
						<div class="grid gap-0.5">
							<h3 class="text-h3 text-ink font-serif font-semibold">{edu.degree}</h3>
							<p class="text-ui text-accent font-sans font-medium">{edu.school}</p>
						</div>
						<p class="text-ink-muted max-w-[65ch] font-serif text-[1rem] leading-relaxed">
							{edu.summary}
						</p>
					</div>
				</div>
			{/each}
		</Section>
	</div>
</div>
