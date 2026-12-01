// The import attribute keeps this loadable by plain Node (the Playwright runner)
// as well as by Vite.
import coordinates from './restaurantCoordinates.json' with { type: 'json' };

export type RestaurantEntry = {
	/** Restaurant name, used as the stable key throughout the UI and to look up coordinates. */
	name: string;
	/** Categories from the source list. Every restaurant has at least one. */
	tags: [string, ...string[]];
	/** Personal rating on the source list's 10-point scale. */
	rating: number;
	notes?: string;
	website?: string;
	/** Approximate cost in dollars for one person. */
	pricePerPerson: number;
	/** Neighborhoods or cities where the restaurant has a location. */
	locations: [string, ...string[]];
};

/** A restaurant with its geocoded position merged in, as consumed by the page. */
export type Restaurant = RestaurantEntry & {
	/** Filled in by `bun run geocode`. Restaurants without coordinates are hidden from the map. */
	lat?: number;
	lng?: number;
};

/**
 * The source of truth for the list. Coordinates deliberately live in
 * `restaurantCoordinates.json` so `bun run geocode` can rewrite them without
 * touching this file.
 */
const entries = [
	{
		name: 'Antica Sicilia',
		website: 'https://anticasiciliautah.com/',
		tags: ['Italian'],
		rating: 9,
		pricePerPerson: 50,
		locations: ['Millcreek']
	},
	{
		name: 'Blacksmith Ice Cream',
		website: 'https://blacksmithicecream.com/',
		tags: ['Ice Cream'],
		rating: 9,
		pricePerPerson: 5,
		locations: ['Millcreek', 'Midvale']
	},
	{
		name: 'Bricks Corner',
		website: 'https://brickscorner.com/',
		tags: ['Pizza'],
		rating: 9,
		notes: 'Detroit style',
		pricePerPerson: 20,
		locations: ['Downtown']
	},
	{
		name: "Caffe d'Bolla",
		website: 'https://shop.caffedbolla.com/',
		tags: ['Coffee'],
		rating: 10,
		notes: 'The best espresso in Utah',
		pricePerPerson: 10,
		locations: ['Downtown']
	},
	{
		name: 'Chanon Thai Cafe',
		website: 'https://chanonthaislc.com/',
		tags: ['Thai'],
		rating: 9,
		pricePerPerson: 20,
		locations: ['Downtown']
	},
	{
		name: 'Cosmica',
		website: 'https://www.cosmicasaltlake.com/',
		tags: ['Pizza', 'New American'],
		rating: 9,
		pricePerPerson: 50,
		locations: ['Downtown']
	},
	{
		name: 'Dolcetti Gelato',
		website: 'https://dolcettigelato.com/',
		tags: ['Ice Cream'],
		rating: 8,
		pricePerPerson: 10,
		locations: ['Sugarhouse']
	},
	{
		name: "Frankie's Pizza and Pasta",
		website: 'https://frankiespizzapasta.com/',
		tags: ['Pizza'],
		rating: 10,
		notes: "Best New York style in Utah, also don't skip the pasta",
		pricePerPerson: 10,
		locations: ['Murray']
	},
	{
		name: 'Fresh Donuts & Deli',
		tags: ['Donuts'],
		rating: 9,
		notes: 'Try an apple fritter',
		pricePerPerson: 3,
		locations: ['South Salt Lake']
	},
	{
		name: 'Ganesh',
		website: 'https://ganeshindian.com/midvale',
		tags: ['Indian'],
		rating: 9,
		pricePerPerson: 20,
		locations: ['Midvale']
	},
	{
		name: 'Grove Market and Deli',
		website: 'https://www.marketongrove.com/',
		tags: ['Sandwich'],
		rating: 8,
		pricePerPerson: 10,
		locations: ['South Salt Lake']
	},
	{
		name: 'Honolulu Grill',
		website: 'https://honolulugrill.net/en-US',
		tags: ['Hawaiian'],
		rating: 8,
		pricePerPerson: 15,
		locations: ['West Jordan']
	},
	{
		name: 'Jinya',
		website: 'https://www.jinyaramenbar.com/locations/',
		tags: ['Ramen'],
		rating: 8,
		pricePerPerson: 15,
		locations: ['Sugarhouse', 'Murray']
	},
	{
		name: 'Laziz Kitchen',
		website: 'https://lazizkitchen.com/',
		tags: ['Mediterranean'],
		rating: 8,
		pricePerPerson: 20,
		locations: ['Downtown', 'Midvale']
	},
	{
		name: 'Osteria Amore',
		website: 'https://www.osteriaamore.com/',
		tags: ['Italian'],
		rating: 9,
		pricePerPerson: 50,
		locations: ['Downtown']
	},
	{
		name: 'Paradise Biryani Pointe',
		website: 'https://paradisebiryaniutah.com/',
		tags: ['Indian'],
		rating: 9,
		pricePerPerson: 20,
		locations: ['Draper']
	},
	{
		name: 'Patty Shack',
		website: 'https://order.toasttab.com/online/pattyshack',
		tags: ['Burger'],
		rating: 9,
		notes: 'Nothing fancy, just solid ingredients and a tasty burger',
		pricePerPerson: 15,
		locations: ['Murray']
	},
	{
		name: 'Phở 777',
		website: 'https://www.pho777utah.com/contact-us',
		tags: ['Vietnamese'],
		rating: 8,
		pricePerPerson: 15,
		locations: ['West Valley']
	},
	{
		name: 'Pretty Bird',
		website: 'https://prettybirdchicken.com/',
		tags: ['Chicken'],
		rating: 9,
		pricePerPerson: 20,
		locations: ['Downtown', 'Sugarhouse', 'Midvale']
	},
	{
		name: 'Red Iguana',
		website: 'https://www.rediguana.com/',
		tags: ['Mexican'],
		rating: 8,
		pricePerPerson: 20,
		locations: ['Downtown']
	},
	{
		name: 'Sauce Boss Southern Kitchen',
		website: 'https://www.saucebosssouthernkitchen.com/',
		tags: ['Comfort Food'],
		rating: 9,
		pricePerPerson: 20,
		locations: ['Draper']
	},
	{
		name: 'Sawadee',
		website: 'https://www.sawadeethaiutah.com/home',
		tags: ['Thai'],
		rating: 8,
		pricePerPerson: 20,
		locations: ['Downtown']
	},
	{
		name: 'Settebello',
		website: 'https://www.settebello.net/location-hours',
		tags: ['Pizza'],
		rating: 9,
		notes: 'My favorite pizza in Utah',
		pricePerPerson: 20,
		locations: ['Downtown']
	},
	{
		name: 'Takashi',
		website: 'https://www.takashisushi.com/',
		tags: ['Sushi'],
		rating: 9,
		pricePerPerson: 50,
		locations: ['Downtown']
	},
	{
		name: "Victor's pizza co",
		website: 'https://www.victorspizzaslc.com/',
		tags: ['Pizza'],
		rating: 8,
		pricePerPerson: 20,
		locations: ['Murray']
	},
	{
		name: 'Zhu Ting Ji 竹亭记',
		website: 'https://www.zhutingji.com/',
		tags: ['Chinese'],
		rating: 8,
		notes: 'Get the dumplings',
		pricePerPerson: 20,
		locations: ['Murray']
	}
] satisfies RestaurantEntry[];

const coordinatesByName: Record<string, { lat: number; lng: number }> = coordinates;

export const restaurants: Restaurant[] = entries.map((entry) => ({
	...entry,
	...coordinatesByName[entry.name]
}));

/** Sorted, de-duplicated list of every tag present in the data. */
export const restaurantTags = [
	...new Set(restaurants.flatMap((restaurant) => restaurant.tags))
].sort();

/** Sorted, de-duplicated list of every location present in the data. */
export const locations = [
	...new Set(restaurants.flatMap((restaurant) => restaurant.locations))
].sort();

/** Sorted, de-duplicated list of the source data's per-person price points. */
export const pricesPerPerson = [
	...new Set(restaurants.map((restaurant) => restaurant.pricePerPerson))
].sort((a, b) => a - b);
