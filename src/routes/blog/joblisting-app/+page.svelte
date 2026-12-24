<script>
	import jobListing from '#lib/images/projects/joblisting.jpg?enhanced';
	import jobListingFormBuilder from '#lib/images/projects/joblisting-form-builder.jpg?enhanced';
	import jobListingPipeline from '#lib/images/projects/joblisting-pipeline.jpg?enhanced';
	import A from '../../../components/A.svelte';
	import Seo from '../../../components/Seo.svelte';
	import BlogPostSchema from '../../../components/BlogPostSchema.svelte';
</script>

<Seo
	description="A lightweight hiring tool for small teams: custom application forms, branded career pages, and candidate tracking for $10 a month."
	ogImage="/og/blog-joblisting-app.jpg"
	ogType="article"
	title="JobListing.app | Michael Bonner"
/>

<BlogPostSchema
	title="JobListing.app"
	description="A lightweight hiring tool for small teams: custom application forms, branded career pages, and candidate tracking for $10 a month."
	url="https://michaelbonner.dev/blog/joblisting-app"
	datePublished="2026-12-23T16:00:00.000Z"
	dateModified="2026-12-23T16:00:00.000Z"
	image={jobListing.img.src}
/>

<svelte:head>
	<meta property="article:published_time" content="2026-12-23T16:00:00.000Z" />
	<meta name="publish_date" property="og:publish_date" content="2026-12-23T16:00:00.000Z" />

	<link rel="canonical" href="https://michaelbonner.dev/blog/joblisting-app" />
</svelte:head>

<div class="container mx-auto px-6 py-12 sm:px-8 lg:py-20">
	<div class="prose w-full max-w-[68ch]">
		<h1>JobListing.app</h1>
		<div class="prose-img:my-0 prose-figcaption:text-center mt-8">
			<p>
				Every time I've helped a small company hire someone, it starts the same way. They put "email
				your resume to jobs@..." on their website, and a week later three people are forwarding PDFs
				back and forth, losing track of who got a reply and who already had a phone screen. When
				they go looking for an applicant tracking system, they run into sales calls, onboarding
				fees, and per-seat pricing built for a 200-person HR department.
			</p>

			<p>
				That gap is why I built <A className="inline" href="https://joblisting.app/">
					JobListing.app
				</A>. It gives a small team a branded career page, custom application forms, and a shared
				place to review candidates for $10 a month.
			</p>

			<figure>
				<a href="https://joblisting.app/" aria-label="JobListing.app website">
					<enhanced:img
						alt="JobListing.app home page"
						class="border-rule w-full rounded-lg border"
						sizes="(max-width: 768px) 100vw, 768px"
						src={jobListing}
					/>
				</a>
			</figure>

			<h2>Forms and career pages without the boilerplate</h2>

			<p>
				You can start with a standard five-field form or drag in your own questions, file uploads,
				and screening rules. Every form includes Cloudflare Turnstile to keep spam out. From there,
				you can publish a hosted career page on your own domain or drop an embeddable widget onto
				your existing website, with JobPosting structured data and RSS feeds built in.
			</p>

			<figure>
				<enhanced:img
					alt="JobListing.app application form builder showing the field library and a two-column form layout"
					class="border-rule w-full rounded-lg border"
					loading="lazy"
					sizes="(max-width: 768px) 100vw, 768px"
					src={jobListingFormBuilder}
				/>
				<figcaption>
					Start with the standard form or drag in custom fields, uploads, and screening questions
				</figcaption>
			</figure>

			<h2>Reviewing candidates as a team</h2>

			<p>
				When applications come in, you can switch between a table view and a drag-and-drop kanban
				board to move candidates through your own pipeline stages. Your team can leave internal
				notes, rate applications, fill out interview scorecards, and schedule interviews in one
				place instead of burying feedback in email threads. Stage automations can also send emails,
				fire webhooks, or notify Slack and Microsoft Teams when someone moves forward.
			</p>

			<figure>
				<enhanced:img
					alt="JobListing.app candidate pipeline board showing applicants across New, Screen, Interview, and Offer stages"
					class="border-rule w-full rounded-lg border"
					loading="lazy"
					sizes="(max-width: 768px) 100vw, 768px"
					src={jobListingPipeline}
				/>
				<figcaption>
					Move candidates across custom pipeline stages in board or table view
				</figcaption>
			</figure>

			<h2>Simple pricing, no seat tax</h2>

			<p>
				Per-seat pricing has always bugged me in hiring software. Hiring works best when the people
				who will actually work with a candidate can read applications and leave notes, instead of
				one manager forwarding resumes around to avoid paying for extra logins. JobListing.app has
				one flat plan: $10 a month for your whole organization, with unlimited job postings, team
				members, analytics, and REST API access included.
			</p>

			<h2>How it's built</h2>

			<p>
				It's a SvelteKit app with Svelte 5 and TypeScript, backed by PostgreSQL through Drizzle ORM.
				Auth and multi-tenant organizations run on Better Auth with email/password and Google
				sign-in, uploaded files go to AWS S3 with pre-signed URLs, transactional emails go through
				AWS SES, and billing runs on Stripe. It builds with the Bun adapter and deploys as a Docker
				container on Dokploy, with GitHub Actions running tests, image builds, and per-PR preview
				environments.
			</p>

			<h2>Give it a try</h2>

			<p>
				If you're hiring and want something you can set up in an afternoon without sitting through a
				sales call, check out <A className="inline" href="https://joblisting.app/">
					joblisting.app
				</A>.
			</p>

			<p
				class="not-prose border-rule text-ui-sm text-ink-faint mt-16 flex flex-wrap gap-x-2 border-t pt-6 font-sans tracking-wide"
			>
				Published:
				<time dateTime="2026-12-23">23 December 2026</time>
			</p>
		</div>
	</div>
</div>
