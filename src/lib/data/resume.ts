export type ResumeLink = {
	label: string;
	display: string;
	href: string;
};

export type ExperienceHighlight = {
	lead?: string;
	text: string;
};

export type ExperienceItem = {
	role: string;
	company: string;
	location?: string;
	period: string;
	summary: string;
	highlights?: ExperienceHighlight[];
};

export type ProductItem = {
	name: string;
	description: string;
	url: string;
	displayUrl: string;
};

export type OpenSourceItem = {
	name: string;
	description: string;
	url: string;
	githubUrl?: string;
};

export type PatentItem = {
	patentNumber: string;
	title: string;
	issueDate: string;
	summary: string;
	url: string;
};

export type SkillGroup = {
	label: string;
	items: string[];
};

export type EducationItem = {
	degree: string;
	school: string;
	location: string;
	period: string;
	summary: string;
};

export type ResumeData = {
	name: string;
	headline: string;
	location: string;
	email: string;
	pdfPath: string;
	pdfFilename: string;
	links: ResumeLink[];
	summary: string[];
	experience: ExperienceItem[];
	products: ProductItem[];
	openSource: OpenSourceItem[];
	patents: PatentItem[];
	skills: SkillGroup[];
	education: EducationItem[];
};

export const resume: ResumeData = {
	name: 'Michael Bonner',
	headline: 'Full-Stack TypeScript Developer · React, Next.js, SvelteKit, React Native',
	location: 'Salt Lake City, UT',
	email: 'michaelbonner@michaelbonner.dev',
	pdfPath: '/michael-bonner-resume.pdf',
	pdfFilename: 'Michael-Bonner-Resume.pdf',
	links: [
		{
			label: 'Website',
			display: 'michaelbonner.dev',
			href: 'https://michaelbonner.dev'
		},
		{
			label: 'Portfolio',
			display: 'bootpackdigital.com/work',
			href: 'https://bootpackdigital.com/work'
		},
		{
			label: 'GitHub',
			display: 'github.com/michaelbonner',
			href: 'https://github.com/michaelbonner'
		},
		{
			label: 'LinkedIn',
			display: 'linkedin.com/in/michaelbonner',
			href: 'https://www.linkedin.com/in/michaelbonner'
		}
	],
	summary: [
		"I'm a full-stack developer and the founder of Bootpack Digital, a web and app studio in Salt Lake City. I've built for the web since 2006, including five years leading a development team before starting Bootpack in 2019.",
		'I work directly with clients from planning through launch and ongoing maintenance. Most of my work is in TypeScript with Next.js, SvelteKit, Astro, React Native (Expo), Tailwind CSS, and Postgres, hosted on AWS and Cloudflare. I also build AI agents for my own workflow that review pull requests, update dependencies, and write up client meetings so routine maintenance stays lean.',
		"Available for contract and freelance projects, whether that's shipping one feature or building and maintaining a whole product."
	],
	experience: [
		{
			role: 'Founder',
			company: 'Bootpack Digital',
			location: 'Salt Lake City, UT',
			period: 'Nov 2019 – Present',
			summary:
				'Work directly with clients and a local team of contractors to design, build, and maintain scalable web and mobile applications.',
			highlights: [
				{
					lead: 'National Energy Foundation (Energy Safe Kids & PAS):',
					text: 'Built a central CMS for Energy Safe Kids running 30+ partner sites (cutting new partner launch time from about four weeks to about an hour) and the Programs Administration System (PAS) powering internal program administration.'
				},
				{
					lead: 'Wasatch (Fabrication, Covers, & Swift Manager):',
					text: "Built Wasatch Fabrication's database, API, marketing site, admin portal, customer dashboard, and Stripe payment flow in under six weeks; rebuilt Wasatch Covers' ecommerce storefront (cutting load times from 10+ seconds to near-instant); and built Swift Manager."
				},
				{
					lead: 'CrewView (with Blackthorn Software):',
					text: 'Development partner on a construction project management platform for ingesting and linking multi-source project data, resulting in two granted US patents.'
				},
				{
					lead: "Primary Children's Hospital (Here Kids Win):",
					text: 'Built an interactive patient-stories site with the Faktory design team, visited by hundreds of thousands of people.'
				},
				{
					lead: 'J.E. Cosgriff School & ThermWise:',
					text: "Rebuilt J.E. Cosgriff School's website from scratch in about four weeks, and served as development partner on ThermWise with Dominion Energy and Faktory."
				}
			]
		},
		{
			role: 'Director of Development',
			company: 'Red Olive',
			period: 'Mar 2014 – Nov 2019',
			summary:
				'Led architecture, development, and technical consulting for custom client web and mobile applications.',
			highlights: [
				{
					lead: 'Challenger School:',
					text: 'Website and parent portal built with Laravel, OctoberCMS, and Angular.'
				},
				{
					lead: 'Legit Local:',
					text: 'Web and mobile application built with React, React Native, and Laravel.'
				},
				{
					lead: 'Dental Select:',
					text: 'WordPress platform with custom plan management and enrollment workflows.'
				},
				{
					lead: 'Swire Coca-Cola:',
					text: 'Ionic mobile sales application.'
				},
				{
					lead: 'Additional builds:',
					text: 'Quiznado (Angular, Ionic, Laravel), Hell Bent Steel (WooCommerce), and Super Healthy Kids (WooCommerce).'
				}
			]
		},
		{
			role: 'Software Engineer (Freelance)',
			company: 'Fictive Web',
			location: 'West Jordan, UT',
			period: '2008 – Present',
			summary:
				'Build custom websites for small businesses and schools, pairing clean frontends with easy-to-use backends.',
			highlights: [
				{
					lead: 'Selected sites:',
					text: 'TheMuveGroup.com, CulpCo.com, MyCraftBurger.com, Cosgriff.org, TreasureTower.net, and AlianzaAcademy.org.'
				}
			]
		},
		{
			role: 'Webmaster',
			company: 'National Energy Foundation',
			period: 'Aug 2011 – Mar 2014',
			summary:
				'Built internal web applications and public-facing websites for the National Energy Foundation.',
			highlights: [
				{
					text: 'Delivered NEF1.org, ThinkEnergy.org, and IgnitingCreativeEnergy.org alongside internal portals for time tracking, program administration, and online ordering.'
				}
			]
		},
		{
			role: 'Sales Manager / Web Developer',
			company: "Boater's Outlet",
			period: 'Mar 2003 – Aug 2011',
			summary:
				'Managed marketing materials, online advertising, SEO, and ecommerce storefronts for BoatersOutlet.com and BoatCoversOutlet.com.'
		}
	],
	products: [
		{
			name: 'EasyCustomerFeedback',
			description: 'Feedback boards, widgets, and integrations.',
			url: 'https://easycustomerfeedback.com/',
			displayUrl: 'easycustomerfeedback.com'
		},
		{
			name: 'Book a Meeting Time',
			description: 'Booking links with Google and Apple calendar sync.',
			url: 'https://bookameetingtime.com/',
			displayUrl: 'bookameetingtime.com'
		},
		{
			name: 'JobListing.app',
			description: 'Branded job listings, application forms, and a candidate dashboard.',
			url: 'https://joblisting.app/',
			displayUrl: 'joblisting.app'
		},
		{
			name: 'What To Do In Salt Lake',
			description: 'Local Salt Lake City events site with iOS and Android apps.',
			url: 'https://whattodoinsaltlake.com/',
			displayUrl: 'whattodoinsaltlake.com'
		}
	],
	openSource: [
		{
			name: 'PageSpeed Testing Tool',
			description: 'Batch PageSpeed score tracker for testing every page on a site at once.',
			url: 'https://pagespeed.bootpack.dev/',
			githubUrl: 'https://github.com/michaelbonner/pagespeed'
		},
		{
			name: 'Screenshot Maker',
			description: 'Serverless-ready website screenshot generator.',
			url: 'https://screenshot-maker.bootpack.dev/',
			githubUrl: 'https://github.com/michaelbonner/screenshot-maker'
		},
		{
			name: 'Redirects Wizard',
			description: 'Bulk redirects builder for site migrations.',
			url: 'https://redirectswizard.com/'
		},
		{
			name: 'GitHub Repository Collaborators Viewer',
			description: 'Viewer showing who has access to which GitHub repositories.',
			url: 'https://github-repositories-viewer.bootpack.dev/',
			githubUrl: 'https://github.com/michaelbonner/github-repositories-viewer'
		}
	],
	patents: [
		{
			patentNumber: 'US 12,488,299 B2',
			title: 'Data packet queue in network computing systems',
			issueDate: 'December 2025',
			summary:
				'Systems and methods for ingesting, partitioning, and querying data across independent sources for construction project management (CrewView).',
			url: 'https://patents.google.com/patent/US12488299B2'
		},
		{
			patentNumber: 'US 12,530,642 B2',
			title: 'Linking data entries in database systems',
			issueDate: 'January 2026',
			summary:
				'Polymorphous data schemas and project linkage integrity controls for multi-source database management systems (CrewView).',
			url: 'https://patents.google.com/patent/US12530642B2'
		}
	],
	skills: [
		{
			label: 'Languages & Frameworks',
			items: [
				'TypeScript',
				'JavaScript',
				'React',
				'Next.js',
				'SvelteKit',
				'Astro',
				'React Native (Expo)',
				'Node.js',
				'PHP',
				'Laravel',
				'HTML',
				'CSS',
				'Tailwind CSS'
			]
		},
		{
			label: 'Data & Infrastructure',
			items: ['PostgreSQL', 'MySQL', 'AWS', 'Cloudflare', 'Docker', 'Stripe']
		},
		{
			label: 'Platforms & Workflow',
			items: [
				'WordPress',
				'WooCommerce',
				'Sanity CMS',
				'REST APIs',
				'GraphQL',
				'AI Agents & Developer Tooling'
			]
		}
	],
	education: [
		{
			degree: 'Bachelor of Science in Information Technology',
			school: 'University of Phoenix, Utah Campus',
			location: 'Murray, UT',
			period: 'Aug 2012 – Dec 2014',
			summary:
				'Coursework in networking, systems administration, database management, information security, and software development fundamentals.'
		}
	]
};
