/* Sencrea catalogue and store constants.
   Prices are in LKR and include VAT. Stock is generated per product so it stays
   the same on every visit (seeded from the product id). */

export const hash = s => { let h = 2166136261; for (const c of s) h = Math.imul(h ^ c.charCodeAt(0), 16777619); return h >>> 0; };
export const rnd = seed => { let x = seed || 1; return () => ((x = Math.imul(x ^ x >>> 15, 2246822507) ^ Math.imul(x ^ x >>> 13, 3266489909), (x ^= x >>> 16) >>> 0) / 4294967296); };

export const WA = "94771234567"; // placeholder WhatsApp number for the prototype
export const PHONE = "+94 11 234 5678";
export const FREE_DELIVERY = 25000;
export const PROMOS = { SENCREA10: 10, WELCOME10: 10 };

export const CATS = { sneakers: "Sneakers", running: "Running & training", formal: "Formal & leather", boots: "Boots", heels: "Heels", sandals: "Sandals" };
export const GEN = { men: "Men", women: "Women", unisex: "Unisex" };
export const COLS = { white: "#f3f5f8", black: "#1a1a1a", red: "#c8262c", blue: "#2563eb", green: "#7ab51d", brown: "#8a4b25", pink: "#f0b6c4", orange: "#f07a2b", yellow: "#e0aa1c", grey: "#9aa0ab", multi: "conic-gradient(#f0b6c4,#bfe3d8,#f4e7a7,#f0b6c4)" };
export const PRICES = [["u25", "Under LKR 25,000", 0, 24999], ["25-40", "LKR 25,000 – 40,000", 25000, 40000], ["40-55", "LKR 40,001 – 55,000", 40001, 55000], ["55+", "Over LKR 55,000", 55001, 1e9]];
export const MEN_SIZES = [6, 6.5, 7, 7.5, 8, 8.5, 9, 9.5, 10, 10.5, 11];
export const WOMEN_SIZES = [3, 3.5, 4, 4.5, 5, 5.5, 6, 6.5, 7];

export const slug = s => s.toLowerCase().replace(/[^a-z0-9]+/g, "-").replace(/^-|-$/g, "");
export const IMG = f => f.endsWith(".webp") ? `/hero/${f}` : `/img/${f}.jpg`;
export const isCut = f => f.endsWith(".webp");

// [id, brand, name, colour, price, wasPrice, images, category, gender, colourKey, badge, badgeClass, description]
const RAW = [
  // ---- Women ----
  ["nb574w", "New Balance", "574 Core W", "White / Peach", 32500, 0, ["1465453869711-7e174808ace9"], "sneakers", "women", "white", "New", "new", "The 574 in soft pastels: suede and mesh upper, ENCAP midsole and a heritage runner silhouette."],
  ["rsx", "Puma", "RS-X Reinvention W", "Peach / Rose", 31900, 0, ["1608667508764-33cf0726b13a"], "sneakers", "women", "pink", "New", "new", "Chunky retro-runner with RS cushioning and layered mesh in sunset tones."],
  ["aj1loww", "Jordan", "Air Jordan 1 Low W", "White / Gym Red", 45900, 0, ["1600181516264-3ea807ff44b9"], "sneakers", "women", "red", "New", "new", "Women's Jordan 1 Low in crisp white leather with gym red overlays and Air in the heel."],
  ["reactw", "Nike", "React Infinity Run W", "Black / Pink Blast", 36900, 0, ["1619253341026-74c609e6ce50"], "running", "women", "pink", "New", "new", "Stable, soft React foam with a rocker shape to help you keep running."],
  ["legendw", "Nike", "Legend Essential 3 W", "Black / White", 24900, 0, ["1605408499391-6368c628ef42"], "running", "women", "black", "", "", "Flat, stable gym shoe for lifting, HIIT and studio classes."],
  ["veronaw", "Nike", "Air Max Verona W", "Pastel Multi", 39900, 44900, ["1560769629-975ec94e6a86"], "sneakers", "women", "multi", "−11%", "sale", "Stacked Air Max sole with mixed-material overlays in playful pastels."],
  ["cloudcourt", "Sencrea Studio", "Cloud Court", "Cream", 15900, 0, ["1622760807800-66cf1466fc08"], "sneakers", "women", "white", "", "", "Soft cream leather court sneaker with a padded collar and memory-foam insole."],
  ["pebble", "Sencrea Studio", "Pebble Low", "White / Sand", 16900, 0, ["1603808033176-9d134e6f2c74"], "sneakers", "women", "white", "", "", "Minimal low-top with a sand-tone heel and a lightweight, flexible sole."],
  ["navypump", "Sencrea Femme", "Colombo Court Pump", "Navy suede", 16900, 0, ["1515347619252-60a4bf4fff4f"], "heels", "women", "blue", "New", "new", "Classic 9 cm court shoe in navy suede with a cushioned footbed for long office days."],
  ["starlight", "Sencrea Femme", "Starlight Stiletto", "Silver glitter", 21900, 0, ["1518049362265-d5b2a6467637"], "heels", "women", "grey", "Wedding edit", "", "Sparkling pointed stiletto made for poruwa ceremonies, receptions and late nights."],
  ["nudepump", "Sencrea Femme", "Pointed Pump 85", "Nude patent", 15900, 0, ["1535043934128-cf0b28d52f95"], "heels", "women", "pink", "Bestseller", "", "Nude patent pump with an 85 mm heel that goes with everything from sarees to suits."],
  ["officepump", "Sencrea Femme", "Office Pump", "Black", 14900, 17900, ["1596703263926-eb0762ee17e4"], "heels", "women", "black", "−17%", "sale", "Sleek black pump with a stable heel and padded insole for everyday wear."],
  ["seaside", "Sencrea Femme", "Seaside Stiletto", "Black suede", 17900, 0, ["1554062614-6da4fa67725a"], "heels", "women", "black", "", "", "Slim suede stiletto with a barely-there profile and a soft lining."],
  ["rosepump", "Sencrea Femme", "Rose Glitter Pump", "Rose gold", 22900, 0, ["1581101767113-1677fc2beaa8"], "heels", "women", "pink", "New", "new", "Rose-gold glitter pump with a pointed toe: the statement shoe of the wedding edit."],
  ["unawatuna", "Sencrea Femme", "Unawatuna Strappy Heel", "Nude", 18500, 0, ["1590099033615-be195f8d575c"], "heels", "women", "pink", "", "", "Strappy open-toe heel with an adjustable ankle buckle."],
  ["slingback", "Sencrea Femme", "Two-tone Slingback", "Beige / Black", 19900, 0, ["1604001307862-2d953b875079"], "heels", "women", "pink", "New", "new", "Timeless two-tone slingback with a black cap toe and a comfortable block heel."],
  ["ruby", "Sencrea Femme", "Ruby Strappy Sandal", "Red", 19500, 23900, ["1613987876445-fcb353cd8e27"], "heels", "women", "red", "−18%", "sale", "High-shine red strappy heel that turns any outfit into an occasion."],
  ["ella", "Sencrea Femme", "Ella Platform Sandal", "Burgundy", 13900, 0, ["1562273138-f46be4ebdf33"], "sandals", "women", "red", "New", "new", "Cross-strap platform sandal with a cork-effect sole and adjustable slingback."],
  ["mirissa", "Sencrea Atelier", "Mirissa Brogue W", "Teal suede", 24900, 0, ["1560343090-f0409e92791a"], "formal", "women", "green", "Handmade", "", "Hand-stitched women's brogue in teal suede, made in our Kandy workshop."],
  ["ankleboot", "Sencrea Atelier", "Ella Ankle Boot", "Tan leather", 27900, 0, ["1531310197839-ccf54634509e"], "boots", "women", "brown", "Handmade", "", "Low-heeled ankle boot in tan Ceylon leather with an inside zip."],
  // ---- Men & unisex ----
  ["arugam", "Sencrea Studio", "Arugam Two-strap Sandal", "Stone", 11900, 0, ["1603487742131-4160ec999306"], "sandals", "unisex", "grey", "New", "new", "Contoured cork footbed with two adjustable suede straps. Made for beach towns."],
  ["ultraboost", "adidas", "Ultraboost 22", "Solar Red", 52900, 0, ["1580902394724-b08ff9ba7e8a"], "running", "men", "red", "New", "new", "Full-length Boost cushioning and a Primeknit+ upper for energised long runs."],
  ["forum", "adidas", "Forum Mid", "White / Royal Blue", 34900, 0, ["1620794341491-76be6eeb6946"], "sneakers", "unisex", "blue", "New", "new", "The '84 basketball icon with its signature ankle strap and leather upper."],
  ["deerupt", "adidas", "Deerupt Runner", "Grey / Solar Yellow", 27900, 32900, ["1562183241-b937e95585b6"], "running", "men", "grey", "−15%", "sale", "Grid-mesh runner with a light, cushioned sole and a sock-like fit."],
  ["guide15", "Saucony", "Guide 15", "Fog / Blue", 33900, 0, ["1637437757614-6491c8e915b5"], "running", "men", "grey", "", "", "Supportive daily trainer with PWRRUN cushioning and a guided ride."],
  ["pegasus", "Nike", "Air Zoom Pegasus", "Grape / Volt", 39900, 0, ["1604671801908-6f0c6a092c05"], "running", "unisex", "multi", "New", "new", "The workhorse runner with Zoom Air units and a breathable engineered mesh upper."],
  ["zoomfly", "Nike", "Zoom Fly 5", "Black", 42900, 0, ["1491553895911-0055eca6402d"], "running", "men", "black", "", "", "Carbon-infused plate and ZoomX foam for fast tempo days and race-day speed."],
  ["freernolive", "Nike", "Free RN 5.0", "Olive", 32900, 0, ["1582588678413-dbf45f4823e9"], "running", "unisex", "green", "", "", "Ultra-flexible, barefoot-feel runner for short runs and everyday wear."],
  ["af1react", "Nike", "Air Force 1 React", "White / Black", 42900, 0, ["1579338559194-a162d19bf842"], "sneakers", "men", "white", "New", "new", "AF1 styling with soft React foam under foot and a reflective Swoosh."],
  ["af1grey", "Nike", "Air Force 1 '07", "Smoke Grey", 39900, 0, ["1588361861040-ac9b1018f6d5"], "sneakers", "men", "grey", "", "", "Tonal smoke-grey leather on the timeless AF1 silhouette."],
  ["af1util", "Nike", "Air Force 1 LV8 Utility", "Black / White", 43900, 0, ["1543508282-6319a3e2621f"], "sneakers", "men", "black", "", "", "Utility-inspired AF1 with a toggle lace, overlay Swoosh and tough leather."],
  ["af1panda", "Nike", "Air Force 1 '07", "Black / White", 38900, 0, ["1570464197285-9949814674a7"], "sneakers", "unisex", "black", "Bestseller", "", "Black leather AF1 with white Swoosh and sole: the everyday contrast classic."],
  ["af1gold", "Nike", "Air Force 1 '07 LV8", "University Gold", 44500, 0, ["1628253747716-0c4f5c90fdda"], "sneakers", "unisex", "yellow", "Limited", "", "Bold university gold leather AF1 with a contrast-stitched Swoosh."],
  ["lunarforce", "Nike", "Lunar Force 1 Duckboot", "Olive", 48900, 0, ["1529810313688-44ea1c2d81d3"], "boots", "men", "green", "New", "new", "Water-resistant AF1-inspired boot with a rubber shell and Lunarlon cushioning: built for monsoon season."],
  ["janoski", "Nike", "SB Zoom Stefan Janoski", "Wolf Grey", 27900, 0, ["1460353581641-37baddab0fa2"], "sneakers", "men", "grey", "", "", "Slim skate shoe with a Zoom Air insole and a grippy herringbone outsole."],
  ["kyrie", "Nike", "Kyrie 7", "Black / White", 42900, 47900, ["1605348532760-6753d2c43329"], "sneakers", "men", "black", "−10%", "sale", "Court shoe with a curved traction pattern and responsive Zoom Air for quick cuts."],
  ["dunkred", "Nike", "Dunk Low Retro", "University Red", 41500, 0, ["1612015670817-0127d21628d4"], "sneakers", "men", "red", "", "", "University red overlays on a white leather base: the Dunk Low at its simplest."],
  ["dunkorange", "Nike", "Dunk Low", "Orange / Teal", 41900, 46900, ["1606890658317-7d14490b76fd"], "sneakers", "unisex", "orange", "−11%", "sale", "Bright orange and teal Dunk Low with a padded low-cut collar."],
  ["dunksb", "Nike", "SB Dunk Low Pro", "Sunset Multi", 44900, 0, ["1584735175097-719d848f8449"], "sneakers", "unisex", "multi", "Limited", "", "Skate-tuned Dunk Low with a Zoom Air insole and a sunset gradient upper."],
  ["am1ultra", "Nike", "Air Max 1 Ultra", "White / Crimson", 44900, 0, ["1600185365778-7875a359b924"], "sneakers", "unisex", "white", "", "", "Lighter take on the Air Max 1 with a seamless mesh upper and crimson accents."],
  ["am90navy", "Nike", "Air Max 90", "Navy / Gold", 42500, 0, ["1620138546344-7b2c38516edf"], "sneakers", "men", "blue", "New", "new", "Navy and gold Air Max 90 with the classic waffle sole and visible Air."],
  ["aj1royal", "Jordan", "Air Jordan 1 Retro High OG", "Royal Blue", 64900, 0, ["1578116922645-3976907a7671"], "sneakers", "men", "blue", "Limited", "", "Royal blue and black on the original 1985 high-top shape."],
  ["aj1unc", "Jordan", "Air Jordan 1 High", "University Blue", 69900, 0, ["1588099768531-a72d4a198538"], "sneakers", "men", "blue", "Raffle", "", "University blue leather with exposed foam tongue details. Available by raffle only."],
  ["aj1obsidian", "Jordan", "Air Jordan 1 Mid", "Obsidian / UNC", 49900, 0, ["1586525198428-225f6f12cff5"], "sneakers", "men", "blue", "", "", "Obsidian and university blue colour blocking on the Jordan 1 Mid."],
  ["aj1smoke", "Jordan", "Air Jordan 1 Mid", "Smoke Grey", 48900, 0, ["1611510338559-2f463335092c"], "sneakers", "unisex", "grey", "Bestseller", "", "Smoke grey, black and red: an easy-to-wear Jordan 1 Mid."],
  ["chuckparch", "Converse", "Chuck 70 Hi", "Parchment", 24500, 0, ["1556048219-bb6978360b84"], "sneakers", "unisex", "white", "", "", "Vintage parchment canvas with a cushioned OrthoLite insole."],
  ["chuck70split", "Converse", "Chuck 70 Hi Split", "Red / Black", 25900, 0, ["1617606002806-94e279c22567"], "sneakers", "unisex", "red", "", "", "Split-colour canvas high-top with a glossy midsole and heavyweight canvas."],
  ["chuckheart", "Converse", "Chuck 70 Heart", "Off White", 33900, 0, ["1621665421558-831f91fd0500"], "sneakers", "unisex", "white", "Limited", "", "Off-white Chuck 70 with a red heart graphic on the side panel."],
  ["metro", "Sencrea Studio", "Metro Low", "White / Grey", 15900, 0, ["1605034313761-73ea4a0cfbf3"], "sneakers", "men", "white", "", "", "Clean leather low-top with suede grey accents and a lightweight cupsole."],
  ["glide", "Sencrea Studio", "Glide Minimal", "Triple White", 13900, 16900, ["1625860191460-10a66c7384fb"], "sneakers", "unisex", "white", "−18%", "sale", "Our lightest white sneaker: vegan leather, perforated toe and a cushioned sole."],
  ["derby", "Sencrea Atelier", "Kandy Derby", "Dark brown", 27900, 0, ["1603191659812-ee978eeeef76"], "formal", "men", "brown", "Handmade", "", "Open-laced derby in dark brown full-grain leather with a leather sole."],
  ["negombo", "Sencrea Atelier", "Negombo Leather Sneaker", "Cognac", 23900, 0, ["1617689563472-c66428e83d17"], "formal", "men", "brown", "New", "new", "Smart-casual leather sneaker in cognac with a cushioned white sole."],
  ["workboot", "Sencrea Atelier", "Ella Rock Work Boot", "Wheat nubuck", 32900, 0, ["1605812860427-4024433a70fd"], "boots", "men", "brown", "", "", "Rugged lace-up boot in oiled nubuck with a lugged rubber sole for hill-country trails."],
  // ---- Core range ----
  ["vomero", "Nike", "Nike Vomero", "White / Obsidian", 58900, 0, ["vomero-lateral.webp", "vomero-medial.webp", "vomero-sole.webp"], "running", "unisex", "white", "New", "new", "Max-cushioned daily running shoe with a ZoomX foam core for soft, springy miles on Colombo's roads."],
  ["af1", "Nike", "Air Force 1 '07", "Triple White", 38900, 0, ["1600269452121-4f2416e55c28", "1512374382149-233c42b6a83b"], "sneakers", "unisex", "white", "Bestseller", "", "The basketball original that became a street icon: crisp leather, Air cushioning and a pivot-circle outsole."],
  ["aj1low", "Jordan", "Air Jordan 1 Low", "Chicago Red / Black", 52000, 0, ["1552346154-21d32810aba3", "1556906781-9a412961c28c"], "sneakers", "men", "red", "New", "new", "Heritage colour blocking on a low-cut Jordan 1 with premium leather and Air in the heel."],
  ["am1", "Nike", "Air Max 1", "Sail / Crimson", 46500, 51900, ["1600185365483-26d7a4cc7519", "1600185365926-3a2ce3cdb9eb", "airmax1.webp"], "sneakers", "unisex", "orange", "−10%", "sale", "The shoe that put visible Air on the map, in a breathable perforated upper and crimson fade."],
  ["aj1high", "Jordan", "Air Jordan 1 High OG", "Yellow Ochre", 64900, 0, ["jordan1.webp", "1597248881519-db089d3744a5"], "sneakers", "men", "yellow", "Limited", "", "High-top Jordan 1 in buttery leather with Wings logo on the collar and classic Nike Air tongue."],
  ["nb247", "New Balance", "247 Classic", "Olive", 36500, 0, ["1539185441755-769473a23570"], "sneakers", "men", "green", "", "", "Lifestyle runner with a sock-like fit, REVlite cushioning and an easy-going olive palette."],
  ["af1shadow", "Nike", "Air Force 1 Shadow", "Pastel Multi", 41500, 0, ["1595950653106-6c9ebd614d3a"], "sneakers", "women", "multi", "New", "new", "Layered, doubled-up details and a stacked midsole give the AF1 a playful pastel twist."],
  ["aj12", "Jordan", "Air Jordan 12 Retro", "Gym Red", 68500, 0, ["1575537302964-96cd47c06b1b"], "sneakers", "men", "red", "Raffle", "", "Tumbled suede and a stitched sunburst upper on the Jordan 12. Available by raffle only."],
  ["chuck70", "Converse", "Chuck 70 Hi", "Cherry Red", 24500, 0, ["1607522370275-f14206abe5d3"], "sneakers", "unisex", "red", "", "", "Vintage canvas high-top with a cushioned insole and glossy egret midsole."],
  ["nbx90", "New Balance", "X-90 Reconstructed", "Pink / Grey", 33900, 0, ["1551107696-a4b0c5a0d9a2"], "sneakers", "women", "pink", "", "", "Deconstructed 990 DNA on a futuristic X-90 sole with soft suede overlays."],
  ["dunkhigh", "Nike", "SB Dunk High Pro", "Coral Stardust", 47500, 0, ["1584735175315-9d5df23860e6"], "sneakers", "unisex", "pink", "Limited", "", "Skate-ready Dunk High with Zoom Air in the heel and a padded, supportive collar."],
  ["oldskool", "Vans", "Old Skool", "Port Royale", 23500, 0, ["1525966222134-fcfa99b8ae77"], "sneakers", "unisex", "red", "", "", "Suede and canvas low-top with the iconic side stripe and waffle grip outsole."],
  ["courtclassic", "Puma", "Court Classic", "White / Black", 21900, 24900, ["1608231387042-66d1773070a5"], "sneakers", "unisex", "white", "−12%", "sale", "Clean perforated leather court shoe with a cushioned SoftFoam+ sockliner."],
  ["am90", "Nike", "Air Max 90", "Total Orange", 42000, 0, ["1514989940723-e8e51635b782"], "sneakers", "men", "orange", "", "", "Waffle outsole, stitched overlays and visible Air: the 90 in a loud summer colourway."],
  ["aj1mid", "Jordan", "Air Jordan 1 Mid", "Black Toe", 49900, 0, ["1597045566677-8cf032ed6634"], "sneakers", "men", "black", "", "", "Classic black-toe blocking on the everyday Jordan 1 Mid."],
  ["freern", "Nike", "Free RN Flyknit", "Team Red", 34500, 38900, ["hero-1542291026-7eec264c27ff"], "running", "men", "red", "−11%", "sale", "Flexible, barefoot-feel runner with a Flyknit upper that hugs like a sock."],
  ["superrep", "Nike", "SuperRep Go", "Volt / Black", 29900, 0, ["1606107557195-0e29a4b5b4aa", "superrep.webp"], "running", "unisex", "green", "", "", "Training shoe for circuits and HIIT with a wide forefoot and grippy outsole."],
  ["am2017", "Nike", "Air Max 2017", "Racer Blue", 44500, 0, ["1515955656352-a1fa3ffcd111"], "running", "men", "blue", "", "", "Full-length Max Air unit under a seamless Flymesh upper."],
  ["af1wheat", "Nike", "Air Force 1 '07 LV8", "Wheat", 44900, 0, ["1549298916-b41d501d3772"], "sneakers", "men", "brown", "", "", "Rugged nubuck AF1 in the cult wheat colourway for monsoon-season style."],
  ["studiocourt", "Sencrea Studio", "Studio Court", "Clean White", 14900, 0, ["1587563871167-1ee9c731aefb"], "sneakers", "women", "white", "Value", "", "Our minimal everyday sneaker: soft vegan leather, cushioned insole, made for all-day wear."],
  ["studioleather", "Sencrea Studio", "Studio Leather Low", "White / Tan", 17900, 0, ["1603808033192-082d6919d3e1"], "sneakers", "unisex", "white", "", "", "Leather low-top with a tan heel tab and a lightweight cupsole."],
  ["doublemonk", "Sencrea Atelier", "Galle Double Monk", "Chestnut leather", 29500, 0, ["1533867617858-e7b97e060509"], "formal", "men", "brown", "Handmade", "", "Hand-stitched in Kandy from full-grain Ceylon leather with a Goodyear-welted sole."],
  ["brogue", "Sencrea Atelier", "Colombo Brogue", "Cognac leather", 31500, 0, ["1614253429340-98120bd6d753"], "formal", "men", "brown", "Handmade", "", "Wingtip brogue with hand-burnished cognac leather and leather lining."],
  ["oxford", "Sencrea Atelier", "Kandy Oxford", "Tan calf", 28900, 0, ["1614252235316-8c857d38b5f4"], "formal", "men", "brown", "Handmade", "", "Sleek tan oxford with a slim profile for office days and weddings."],
  ["boot", "Sencrea Atelier", "Hill Country Boot", "Walnut leather", 34900, 0, ["hero-1520639888713-7851133b1ed0"], "boots", "men", "brown", "", "", "Lace-up leather boot with a commando sole, built for Nuwara Eliya weekends."],
  ["chucktaylor", "Converse", "Chuck Taylor All Star Hi", "Mocha", 22900, 0, ["1494496195158-c3becb4f2475"], "sneakers", "unisex", "brown", "", "", "The original canvas high-top with rubber toe cap and vulcanised sole."],
  ["stiletto", "Sencrea Femme", "Floral Stiletto", "Blue Floral", 18900, 22900, ["1543163521-1bf539c55dd2"], "heels", "women", "blue", "−17%", "sale", "Pointed-toe stiletto in a printed floral satin with a padded insole."],
];

const FEATURES = {
  running: ["Responsive foam midsole for daily miles", "Breathable engineered mesh upper", "Durable rubber outsole with road grip"],
  sneakers: ["Premium upper with reinforced stitching", "Cushioned insole for all-day wear", "Rubber cupsole for traction and durability"],
  formal: ["Full-grain Ceylon leather, hand-finished", "Leather lining that moulds to your foot", "Resoleable Goodyear-welted construction"],
  heels: ["Padded insole for comfort", "Slim 9 cm stiletto heel", "Non-slip rubber heel tip"],
  boots: ["Water-resistant leather or rubber upper", "Cushioned footbed for all-day wear", "Lugged rubber outsole for grip on wet roads"],
  sandals: ["Contoured, cushioned footbed", "Adjustable straps for a secure fit", "Lightweight, flexible sole"],
};

export const PRODUCTS = RAW.map((r, i) => {
  const [id, b, n, c, p, was, imgs, cat, g, col, tag, cls, desc] = r;
  const R = rnd(hash(id));
  const sizes = g === "women" ? WOMEN_SIZES : MEN_SIZES;
  const stock = {};
  sizes.forEach(s => { const v = R(); stock[s] = v < .16 ? 0 : v < .3 ? 1 + (R() * 2 | 0) : 3 + (R() * 9 | 0); });
  return {
    i, id, b, n, c, p, was, imgs, img: imgs[0], cat, g, col, tag, cls, desc, sizes, stock,
    r: Math.round((4.1 + R() * .85) * 10) / 10, rc: 12 + (R() * 230 | 0), added: RAW.length - i,
    fit: R() < .7 ? "True to size" : "Runs half a size small", features: FEATURES[cat],
    code: "SC-" + (hash(id) % 90000 + 10000), sold: 20 + (R() * 400 | 0),
  };
});
export const byId = Object.fromEntries(PRODUCTS.map(p => [p.id, p]));
export const BRANDS = [...new Set(PRODUCTS.map(p => p.b))].sort((a, b) => a.localeCompare(b, "en", { sensitivity: "base" }));
export const brandBySlug = Object.fromEntries(BRANDS.map(b => [slug(b), b]));
export const isNew = p => p.cls === "new";
export const soldOut = p => Object.values(p.stock).every(v => !v);
export const offPct = p => p.was ? Math.round((1 - p.p / p.was) * 100) : 0;

/* Sri Lanka delivery */
export const DISTRICTS = ["Colombo", "Gampaha", "Kalutara", "Kandy", "Matale", "Nuwara Eliya", "Galle", "Matara", "Hambantota", "Jaffna", "Kilinochchi", "Mannar", "Vavuniya", "Mullaitivu", "Batticaloa", "Ampara", "Trincomalee", "Kurunegala", "Puttalam", "Anuradhapura", "Polonnaruwa", "Badulla", "Monaragala", "Ratnapura", "Kegalle"];
const FAR = new Set(["Jaffna", "Kilinochchi", "Mannar", "Vavuniya", "Mullaitivu", "Batticaloa", "Ampara", "Trincomalee"]);
export const delInfo = d => d === "Colombo" ? { fee: 350, min: 1, max: 1 } : (d === "Gampaha" || d === "Kalutara") ? { fee: 400, min: 1, max: 2 } : FAR.has(d) ? { fee: 500, min: 3, max: 4 } : { fee: 450, min: 2, max: 3 };

export const STORES = [
  { id: "colombo", city: "Colombo 07", tag: "Flagship", addr: "Ward Place, Colombo 07", hours: "Daily 10:00 – 21:00", phone: "+94 11 234 5678", q: "Ward+Place+Colombo+07", img: "1556906781-9a412961c28c" },
  { id: "kandy", city: "Kandy", tag: "Atelier", addr: "Kandy City Centre, Level 2", hours: "Daily 10:00 – 20:00", phone: "+94 81 234 5678", q: "Kandy+City+Centre", img: "1533867617858-e7b97e060509" },
  { id: "galle", city: "Galle Fort", tag: "Store", addr: "Pedlar Street, Galle Fort", hours: "Daily 09:30 – 20:30", phone: "+94 91 234 5678", q: "Pedlar+Street+Galle+Fort", img: "1614253429340-98120bd6d753" },
];

export const SIZE_M = [[6, 39, 7, 24.5], [6.5, 40, 7.5, 25], [7, 40.5, 8, 25.5], [7.5, 41, 8.5, 26], [8, 42, 9, 26.5], [8.5, 42.5, 9.5, 27], [9, 43, 10, 27.5], [9.5, 44, 10.5, 28], [10, 44.5, 11, 28.5], [10.5, 45, 11.5, 29], [11, 46, 12, 29.5]];
export const SIZE_W = [[3, 36, 5.5, 22.5], [3.5, 36.5, 6, 23], [4, 37, 6.5, 23.5], [4.5, 37.5, 7, 24], [5, 38, 7.5, 24.5], [5.5, 38.5, 8, 25], [6, 39, 8.5, 25.5], [6.5, 40, 9, 26], [7, 40.5, 9.5, 26.5]];

export const FAQ = [
  ["Orders & delivery", [
    ["How long does delivery take?", "Colombo orders arrive the next working day. Gampaha and Kalutara take 1–2 working days, most other districts 2–3, and the Northern and Eastern Provinces 3–4."],
    ["How much is delivery?", "Delivery is free on orders over LKR 25,000. Below that it costs LKR 350–500 depending on your district. Store pickup is always free."],
    ["Can I pay cash on delivery?", "Yes. Cash on delivery is available in every district. Please have the exact amount ready if you can."],
    ["How do I track my order?", "Use the Track order page with your order number and mobile number. We also send SMS updates when your order is packed and dispatched."],
  ]],
  ["Sizes & fit", [
    ["How do I find my size?", "Measure your foot from heel to longest toe in the evening, then match the length in our size guide. If you are between sizes, go half a size up."],
    ["Do Converse run large?", "Yes, Converse usually run about half a size large. Most customers size down by half a size."],
    ["Can I try shoes in store?", "Yes. Reserve online and try them at our Colombo 07, Kandy or Galle Fort store before you pay."],
  ]],
  ["Returns & exchanges", [
    ["What is your exchange policy?", "Free size exchanges within 14 days of delivery. Shoes must be unworn and in the original box with tags."],
    ["How do refunds work?", "Card payments are refunded to the same card within 7 working days. Cash on delivery orders are refunded by bank transfer."],
    ["Can I return sale items?", "Sale and raffle items can be exchanged for another size, but not refunded."],
  ]],
  ["Payments & authenticity", [
    ["Which payment methods do you accept?", "Visa, Mastercard, Amex, cash on delivery, and 3 interest-free instalments with KOKO or Mintpay."],
    ["Are your shoes authentic?", "Yes. Every pair is sourced from authorised distributors and checked by our team before it ships."],
    ["Is it safe to pay by card?", "Card payments are processed by a PCI-DSS certified payment provider. We never store your card details."],
  ]],
];

export const TESTIMONIALS = [
  ["Ishara W.", "Colombo", "Ordered on Monday, wore them on Tuesday. The size guide was spot on.", "Air Force 1 '07"],
  ["Kavindu S.", "Kandy", "Visited the Kandy store for the brogues. The fitting advice was excellent.", "Colombo Brogue"],
  ["Tharushi F.", "Galle", "KOKO instalments made it easy. Box arrived perfectly packed.", "Nike Vomero"],
];
