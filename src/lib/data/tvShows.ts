// The import attribute keeps this loadable by plain Node (the Playwright runner)
// as well as by Vite.
import details from './tvShowDetails.json' with { type: 'json' };

export type TvShowEntry = {
	/** Show title, as displayed. */
	name: string;
	/**
	 * URL-safe name and the stable key throughout: the details JSON, the poster's
	 * file name in `src/lib/images/tv-shows/`, and the grid's keyed each.
	 */
	slug: string;
	/** The show's id on TVMaze, which `bun run tv-shows` reads everything else from. */
	tvmazeId: number;
	/** Hand-picked categories. Every show has at least one. */
	categories: [string, ...string[]];
	/**
	 * Where the show first aired, when it differs from TVMaze's current network
	 * (Futurama reads "Hulu" there, which is not where anyone first saw it).
	 */
	network?: string;
	/** A line of my own, shown under the title on the card and matched by search. */
	notes?: string;
	/** One of my personal favorites: badged, and first in the default sort. */
	favorite?: true;
};

/** What `bun run tv-shows` writes to `tvShowDetails.json` for each show. */
export type TvShowDetails = {
	network: string;
	/** ISO date of the first episode. */
	premiered: string;
	/** ISO date of the last episode, or null while the show is still running. */
	ended: string | null;
	status: 'Ended' | 'Running' | 'To Be Determined' | 'In Development';
	/** Typical episode length in minutes. */
	runtime: number;
	/** Regular episodes aired so far. Specials are not counted. */
	episodes: number;
	seasons: number;
	/** TVMaze's audience rating, out of 10. */
	rating: number | null;
	genres: string[];
	officialSite: string | null;
	tvmazeUrl: string;
	imdbId: string | null;
};

export type TvShow = TvShowEntry & TvShowDetails;

/**
 * The source of truth for the list. Everything that can be looked up lives in
 * `tvShowDetails.json`, so `bun run tv-shows` can refresh episode counts and
 * ratings without touching this file.
 */
export const entries = [
	{
		name: 'South Park',
		slug: 'south-park',
		tvmazeId: 112,
		categories: ['Animated', 'Comedy', 'Satire']
	},
	{
		name: 'Seinfeld',
		slug: 'seinfeld',
		tvmazeId: 530,
		categories: ['Comedy', 'Sitcom']
	},
	{
		name: 'Futurama',
		slug: 'futurama',
		tvmazeId: 538,
		categories: ['Animated', 'Comedy', 'Sci-fi'],
		network: 'FOX'
	},
	{
		name: 'Curb Your Enthusiasm',
		slug: 'curb-your-enthusiasm',
		tvmazeId: 551,
		categories: ['Comedy', 'Improv']
	},
	{
		name: 'Arrested Development',
		slug: 'arrested-development',
		tvmazeId: 321,
		categories: ['Comedy', 'Sitcom'],
		network: 'FOX'
	},
	{
		name: 'The Office',
		slug: 'the-office',
		tvmazeId: 526,
		categories: ['Comedy', 'Mockumentary']
	},
	{
		name: "It's Always Sunny in Philadelphia",
		slug: 'its-always-sunny-in-philadelphia',
		tvmazeId: 347,
		categories: ['Comedy', 'Sitcom'],
		network: 'FX'
	},
	{
		name: 'Flight of the Conchords',
		slug: 'flight-of-the-conchords',
		tvmazeId: 994,
		categories: ['Comedy', 'Musical']
	},
	{
		name: 'Parks and Recreation',
		slug: 'parks-and-recreation',
		tvmazeId: 174,
		categories: ['Comedy', 'Mockumentary']
	},
	{
		name: 'Workaholics',
		slug: 'workaholics',
		tvmazeId: 370,
		categories: ['Comedy', 'Sitcom']
	},
	{
		name: "Bob's Burgers",
		slug: 'bobs-burgers',
		tvmazeId: 107,
		categories: ['Animated', 'Comedy']
	},
	{
		name: 'Rick and Morty',
		slug: 'rick-and-morty',
		tvmazeId: 216,
		categories: ['Animated', 'Comedy', 'Sci-fi']
	},
	{
		name: 'Detroiters',
		slug: 'detroiters',
		favorite: true,
		tvmazeId: 6713,
		categories: ['Comedy', 'Sitcom']
	},
	{
		name: 'I Think You Should Leave',
		slug: 'i-think-you-should-leave',
		tvmazeId: 41904,
		categories: ['Comedy', 'Sketch']
	},
	{
		name: 'Better Call Saul',
		slug: 'better-call-saul',
		favorite: true,
		tvmazeId: 618,
		categories: ['Drama', 'Crime']
	},
	{
		name: 'Breaking Bad',
		slug: 'breaking-bad',
		tvmazeId: 169,
		categories: ['Drama', 'Crime']
	},
	{
		name: 'Game of Thrones',
		slug: 'game-of-thrones',
		tvmazeId: 82,
		categories: ['Drama', 'Fantasy']
	},
	{
		name: 'An Idiot Abroad',
		slug: 'an-idiot-abroad',
		tvmazeId: 709,
		categories: ['Comedy', 'Travel'],
		network: 'Sky One'
	},
	{
		name: 'A Knight of the Seven Kingdoms',
		slug: 'a-knight-of-the-seven-kingdoms',
		tvmazeId: 53063,
		categories: ['Drama', 'Fantasy']
	},
	{
		name: 'Lost',
		slug: 'lost',
		tvmazeId: 123,
		categories: ['Drama', 'Mystery', 'Sci-fi']
	},
	{
		name: 'Nathan For You',
		slug: 'nathan-for-you',
		tvmazeId: 3136,
		categories: ['Comedy', 'Reality']
	},
	{
		name: 'The Real Housewives of Salt Lake City',
		slug: 'the-real-housewives-of-salt-lake-city',
		tvmazeId: 49980,
		categories: ['Reality']
	},
	{
		name: 'Severance',
		slug: 'severance',
		favorite: true,
		tvmazeId: 44933,
		categories: ['Drama', 'Mystery', 'Sci-fi']
	},
	{
		name: 'Silo',
		slug: 'silo',
		tvmazeId: 38052,
		categories: ['Drama', 'Mystery', 'Sci-fi']
	}
] satisfies TvShowEntry[];

const detailsBySlug: Record<string, TvShowDetails> = details as Record<string, TvShowDetails>;

/**
 * A show added to `entries` but not fetched yet is left out rather than thrown on,
 * because `bun run tv-shows` imports this module to learn what to fetch.
 * `e2e/tv-shows.test.ts` fails if any show is missing its details.
 */
export const tvShows: TvShow[] = entries.flatMap((entry: TvShowEntry) => {
	const fetched = detailsBySlug[entry.slug];
	if (!fetched) return [];
	// The hand-entered network wins over TVMaze's, which tracks where a show is now.
	return [{ ...fetched, ...entry, network: entry.network ?? fetched.network }];
});

/** Sorted, de-duplicated list of every category present in the data. */
export const tvShowCategories = [...new Set(tvShows.flatMap((show) => show.categories))].sort();

/** Sorted, de-duplicated list of every network present in the data. */
export const tvShowNetworks = [...new Set(tvShows.map((show) => show.network))].sort();

/** Year the show premiered. */
export const startYear = (show: TvShow) => Number(show.premiered.slice(0, 4));

/** "1997–present", "2008–2013", or "2010" for a show that only ran one year. */
export const yearsLabel = (show: TvShow) => {
	const start = startYear(show);
	if (!show.ended) return `${start}–present`;
	const end = Number(show.ended.slice(0, 4));
	return end === start ? String(start) : `${start}–${end}`;
};

/** Hours it would take to watch every episode back to back. */
export const hoursToWatch = (show: TvShow) => (show.episodes * show.runtime) / 60;
