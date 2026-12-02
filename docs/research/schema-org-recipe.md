# schema.org/Recipe in practice, and reading it from Rust

Research for [#65](https://github.com/Falo04/RecipeApp/issues/65) (map: [#64](https://github.com/Falo04/RecipeApp/issues/64), recipe import from other websites).
Gathered 2026-12-02.

## Method

- Fetched real recipe pages with `curl` (desktop Chrome User-Agent, `Accept-Language: de-DE`, gzip) and pulled every `<script type="application/ld+json">` block out with a small Python script (`re` + `json`). Also counted `itemtype="https://schema.org/Recipe"` to detect microdata.
- Pages sampled (all HTTP 200):
  - Chefkoch: `rezepte/745721177147257/Lasagne.html`, `.../1474311252424975/Rotkohl-selbst-gemacht.html`, `.../1010591206190843/Lothars-beste-Nuernberger-Elisenlebkuchen.html`, `.../126921054397500/Feuerzangenbowle.html`
  - Lecker: `easter-eggnog-74424.html`, `apfel-crumble-15969.html`, `baked-feta-pasta-81430.html`, `champignon-rahmsosse-82242.html`, `bratreis-mit-thunfisch-68691.html`
  - Kitchen Stories: `caponata-pasta-mit-knusprigem-parmesan-topping-a-c/174109`, `ente-in-orangensosse-a-a/188037`, `florentiner-a-c/197508`, `festive-chocolate-slice-and-bake-cookies-394c-a-b/210323`
  - BBC Good Food: `recipes/easy-pancakes`, `recipes/best-spaghetti-bolognese-recipe`, `recipes/classic-lasagne-0`, `recipes/ultimate-chocolate-cake`
- Could NOT fetch: AllRecipes and Serious Eats (HTTP 402 "access issue" page from People Inc.), Sally's Baking Addiction and Budget Bytes (HTTP 403, bot protection). WebFetch was also refused for allrecipes.com.
- Rust crates: metadata from the crates.io API, repo activity from the GitHub API, and the published crate sources (downloaded `.crate` files) read directly. The crates were not compiled or run; behaviour below is from reading the source.
- Spec: [schema.org/Recipe](https://schema.org/Recipe) and Google's [Recipe structured data](https://developers.google.com/search/docs/appearance/structured-data/recipe) guide.

## What the spec allows (why the shapes vary)

From schema.org/Recipe:

- `recipeYield`: `QuantitativeValue` or `Text`.
- `recipeIngredient`: `ItemList`, `PropertyValue` or `Text` ("can be represented as free text or more structured values"). Supersedes `ingredients`.
- `recipeInstructions`: `CreativeWork`, `ItemList` or `Text` ("a single item ... or an ordered list with HowToStep and/or HowToSection items").

From Google's guide (what publishers actually optimise for):

- Required for rich results: only `image` and `name`. `recipeIngredient`, `recipeInstructions`, `recipeYield`, times are "recommended".
- `recipeIngredient` is documented as `Text`, one string per ingredient (example: `"3/4 cup sugar"`, `"1 (15 ounce) package double crust ready-to-use pie crust"`).
- `recipeInstructions`: "HowToStep, HowToSection, or Text. We recommend using HowToStep." HowToSection groups steps.
- `recipeYield`: "Text or Integer ... Specify the number of servings produced from this recipe with just a number. If you wish to use a different unit ... you may include additional yields", example `["6", "24 cookies"]`.

Because Google is what sites target, real data follows Google's subset: ingredients as plain strings, instructions as HowToStep (sometimes in HowToSection).

## Per-site results

No sampled site uses microdata; all four use JSON-LD only.

| | Chefkoch | Lecker | Kitchen Stories | BBC Good Food |
|---|---|---|---|---|
| Where the Recipe sits | single block, `{"@context", "@graph": [Recipe, VideoObject, WebPage, ...]}`; Recipe is `@graph[0]` | 9-10 separate blocks; Recipe is its own top-level object (`@context` on it) | single Yoast-style `@graph` block; Recipe is `@graph[6]` after NewsArticle, WebPage, etc. (WordPress + WP Recipe Maker, `#wprm-recipe-...` step URLs) | 4 blocks (VideoObject, Recipe, ...); Recipe top-level |
| `@type` | `"Recipe"` (string) | `"Recipe"` | `"Recipe"` | `"Recipe"` |
| `name` | yes (SEO-flavoured: "Lasagne Rezept - wie beim Italiener", "Rotkohl selbst gemacht von MelD1976") | yes, suffixed " Rezept" | yes, clean | yes, clean |
| `description` | yes (SEO text, "Mit ► Portionsrechner ► Kochbuch ► Video-Tipps!") | yes (sometimes generic: "Unser beliebtes Rezept für ... und mehr als 45.000 weitere kostenlose Rezepte") | **missing on all 4** | yes |
| `recipeYield` | `["4", "4 Portionen"]` | `"4 Portionen"`, `"4 Personen"`, `"4 Gläser"` | `["4", "4 Portionen"]`, `["40", "40 Stück"]` | `6` (integer), `"Makes 12"`, `"Cuts into 14 slices"` |
| `recipeIngredient` | list of strings | list of strings | list of strings | list of strings |
| `recipeInstructions` | `[HowToSection{name:"Zubereitung", itemListElement:[HowToStep{position,text,url}]}]` | `[HowToStep{name:"Schritt 1", text, url}]` | `[HowToStep{text, name (= text copy), url}]` | `[HowToStep{text}]` |
| prep/cook/totalTime | ISO 8601 strings; `cookTime` sometimes missing | `prepTime` mostly missing | all three present | all three present |
| `image` | object | list of ImageObject | list of strings | list of ImageObject |
| other | `inLanguage`, `nutrition`, `aggregateRating` | `nutrition`, `aggregateRating`, `author` list | `recipeCategory`/`recipeCuisine` as lists | no `aggregateRating` |

Observed per-site quirks:

- Chefkoch: one sampled step had no `position` and was a note ("Anmerkung: Das Rezept reicht für circa 40 Stück ..."). Ingredient groups (sauce / bechamel) are flattened into one list, so "Salz und Pfeffer" appears twice. Chefkoch's yield can be meaningless: the Lebkuchen recipe (makes ~40) says `["1", "1 Portionen"]`.
- Lecker: instruction text contains soft hyphens (U+00AD, e.g. "in die ­Gläser"), which must be stripped.
- Kitchen Stories: the old `/de/rezepte/...` and `/en/recipes/...` URLs now 404/410; the site is now WordPress, German only in the sample. HTML entities (`&amp;`) appear in the JSON-LD (`"articleSection": ["Cookies &amp; Kekse"]`, breadcrumb names), not in the recipe fields of these 4 pages, but WP Recipe Maker content is HTML-escaped at source, so the recipe strings should be decoded defensively.
- BBC: ingredient strings drop commas and sometimes the unit, because they are built from BBC's own structured data (embedded page JSON has `quantityText: "2"`, `ingredientText: "olive oil"`, `note: "plus extra for the dish"`). Result: `"2 olive oil plus extra for the dish"`, `"1 beef stock"` (visible page: stock cube). Non-breaking spaces (U+00A0) appear in BBC strings.
- No HTML tags (`<p>`, `<br>`, `<a>`) were found inside any sampled JSON-LD string.

## Real `recipeIngredient` lines, by pattern

All quoted verbatim from the pages above.

- Plain amount + unit + name: `"500 g Hackfleisch, gemischtes"`, `"2 EL Olivenöl"`, `"1 TL Salz"`, `"180 ml Essig (Obst-)"`, `"1 kg Rotkohl"`, `"300 ml Gemüsebrühe (instant)"`, `"1 tbsp olive oil"`, `"1 tsp dried oregano"`
- No space between number and unit (BBC style): `"100g plain flour"`, `"300ml milk"`, `"125ml red wine"`, `"750g lean beef mince"`
- Decimal with a dot, even on German sites (machine-generated): `"0.5 Liter Milch"` (Chefkoch), `"0.5 TL Chiliflocken"`, `"1.5 TL Koriandersamen"`, `"0.125 TL Salz"`, `"0.25 TL Backnatron"` (Kitchen Stories)
- ASCII fractions: `"1/2 Zitrone"`, `"1/2 Bund glatte Petersilie"` (Lecker)
- Unicode fractions: `"¼ tsp bicarbonate of soda"` (BBC); also inside the name: `"small pack basil leaves picked, ¾ finely chopped ..."`
- Ranges: `"4-5 EL Sojasoße"`, `"2-3 sprigs rosemary leaves picked and finely chopped"`; ranges inside notes: `"etwas Rotwein (und Brühe oder Balsamico, ca. 50 - 100 ml)"`
- Parenthesised amounts / pack sizes: `"2 Dosen (à 180 g) Thunfisch in Öl"`, `"1 Stück (ca. 20 g) Ingwer"`, `"1 Dose Tomaten, geschälte (800 g)"`, `"200g dark chocolate (about 60% cocoa solids), chopped"`
- Multipliers: `"2 x 400g tins plum tomatoes"`
- Count only, no unit: `"1 Zwiebel(n)"`, `"6 Ei(er), Größe M"`, `"2 large eggs"`, `"6 Orangen"`, `"0.5 Zwiebel"`
- Count + non-metric German unit word: `"1 Bund Petersilie (oder TK)"`, `"1 Pck. Vanillezucker"`, `"1 Prise(n) Salz"`, `"1 gute Prise Zimt (optional)"`, `"1 Msp. Muskatnuss, frisch geriebene"`, `"1 Stange/n Zimt"`, `"8 Stiele  Thymian"`, `"2 Zweige Thymian"`, `"2 Stangen Staudensellerie"`
- English count words: `"4 rashers smoked streaky bacon finely chopped"`, `"2 celery sticks finely chopped"`, `"125g ball mozzarella torn into thin strips"`, `"90g pack prosciutto"`
- No amount at all: `"Salz"`, `"Pfeffer"`, `"Salz und Pfeffer"`, `"Crushed Ice"`, `"Fett für die Form"`, `"etwas Rotwein (...)"`, `"n. B. Oblaten (70 oder 90 mm Durchmesser)"`, `"frische Kräuter zum Garnieren"`, `"nutmeg"`, `"lemon wedges to serve (optional)"`, `"small pack basil ..."`
- Amount present but unit lost by the publisher: `"2 olive oil plus extra for the dish"`, `"1 beef stock"` (BBC)
- Chefkoch name inversion and plural markers: `"Käse, geriebener (z. B. Gouda, ...)"`, `"Lasagneplatte(n)"`, `"Knoblauchzehe(n)"`
- Whitespace noise: double spaces (`"3 medium  eggs"`, `"8 Stiele  Thymian"`), U+00A0 on BBC.

Unit spellings seen, mapped to the app's units:

| App unit | Seen as |
|---|---|
| Gram | `g` (with or without space) |
| Kilogram | `kg` |
| Milliliter | `ml` |
| Liter | `Liter` (Chefkoch), `l` likely |
| Tablespoon | `EL`, `tbsp` |
| Teaspoon | `TL`, `tsp` |
| Cup | not seen in the sample (US sites were blocked); Google's own example uses `cup`/`cups` |
| Piece | `Stück`, bare counts (`2 large eggs`, `1 Zwiebel(n)`) |
| (no match) | `Bund`, `Pck.`, `Prise(n)`, `Msp.`, `Dose(n)`, `Stange/n`, `Stiele`, `Zweige`, `Zehe(n)`, `rashers`, `sprigs`, `sticks`, `pack`, `tins`, `pinch` |

## Rust crates

| Crate | Version (date) | Status | What it does | Fit |
|---|---|---|---|---|
| [`recipe-scraper`](https://crates.io/crates/recipe-scraper) | 0.1.1 (2024-12-27) | 2 releases, repo last pushed 2024-12-27, 0 stars, ~2.7k downloads | serde types over JSON-LD (`@graph`, single, list), `scraper` 0.21 to find the script tags; no HTTP, no microdata, no entity decoding | Poor. `Recipe.description` is a required `String`, so Kitchen Stories (no `description`) would not deserialize; the graph entry then falls into the `Nonsense { @id }` variant and the recipe is silently dropped. Does not check `@type` (duck-typed untagged enums). |
| [`rust-recipe`](https://crates.io/crates/rust-recipe) | 0.2.0 (2024-01-02) | repo last pushed 2024-06-10, 5 open issues, ~4k downloads | port of go-recipe; JSON-LD scraping with optional `ureq`/`reqwest` fetch | Unmaintained. |
| [`cooklang-import`](https://crates.io/crates/cooklang-import) | 0.13.5 (2026-11-29) | active (cooklang org, frequent 0.x releases, 62 stars, ~27k downloads) | JSON-LD, microdata and HTML-class extractors, plus LLM converters to Cooklang. With `default-features = false` only the network-free extractors remain (deps: `scraper` 0.27, `serde_json`, `html-escape`, `serde_yaml`, `log`). Public `cooklang_import::extract::extract(html, url) -> Option<(Recipe, RecipeComponents)>` | Most robust parser found: handles `@type` string or array, `@graph`, HowToSection, double HTML-entity decoding, tag stripping, duration objects, skips SEO-only Recipe blocks. But its `Recipe` is `{name, description, image, ingredients: Vec<String>, instructions: String, metadata: HashMap<String,String>}`: instructions are flattened into one string and yield/times go into a string map. It is an application crate for Cooklang conversion with frequent breaking 0.x bumps. Good reference implementation, awkward dependency. |
| [`schemaorg-validate`](https://crates.io/crates/schemaorg-validate) | 0.3.0 (2026-05-29) | new, ~500 downloads | generic schema.org validator (JSON-LD, microdata, RDFa) | Not a recipe extractor. |
| [`microdata`](https://crates.io/crates/microdata) | 0.1.1 (2025-05-31) | 0 stars, ~1.4k downloads | microdata parser | Not needed (no sampled site uses microdata). |
| [`json-ld`](https://crates.io/crates/json-ld) | 0.23.0 (2026-11-17) | maintained | full JSON-LD 1.1 processor (expansion/compaction, RDF) | Overkill: real recipe JSON-LD is consumed as plain JSON; no site needs context expansion. |
| [`ingredient`](https://crates.io/crates/ingredient) | 0.3.0 (2023-04-18) | crates.io release stale, repo still pushed 2026-12-02 | nom-based ingredient-line parser (`1¼ cups / 155.5 grams flour, sifted` -> amounts + name + modifier) | English/US-oriented; no German units. Useful as reference, not as a drop-in. |
| [`scraper`](https://crates.io/crates/scraper) | 0.29.0 (2026-10-21) | maintained, ~39M downloads | HTML parsing + CSS selectors (html5ever) | Building block. |
| [`serde_json`](https://crates.io/crates/serde_json) | 1.0.154 (2026-10-11) | maintained | JSON | Already in the backend's lockfile (transitively). |
| [`html-escape`](https://crates.io/crates/html-escape) | 0.3.1 (2026-11-08) | maintained | entity decoding | Building block. |
| [`reqwest`](https://crates.io/crates/reqwest) | 0.13.5 (2026-09-08) | maintained | HTTP client | Already in the backend's lockfile (0.12.28 and 0.13.5, transitively). |

The backend already depends directly on `regex` ~1 (webserver/Cargo.toml).

## Recommendation

Parse it ourselves with `reqwest` + `scraper` + `serde_json::Value` (+ `html-escape`), not with a recipe crate:

1. Fetch with `reqwest` (gzip on, browser-like User-Agent and Accept headers, timeout, body size cap). Expect some sites to refuse (AllRecipes/Serious Eats 402, Cloudflare 403): treat that as a normal "could not import" outcome.
2. Select every `script[type="application/ld+json"]`, `serde_json::from_str` each one into `Value`, ignore blocks that fail to parse.
3. Walk each value: a top-level array, an object with `@graph`, or a single object. Pick the first node whose `@type` is `"Recipe"` or an array containing `"Recipe"` (case-insensitive), and that has `recipeIngredient` or `recipeInstructions`.
4. Read fields leniently from the `Value` (not with strict serde structs, which is exactly where `recipe-scraper` breaks):
   - `name`: string. `description`: optional.
   - `recipeYield`: number, string, or array of those; take the first value whose leading integer parses; keep the raw text as fallback. Do not trust it blindly (Chefkoch "1 Portionen").
   - `recipeIngredient` (fallback `ingredients`): string or array of strings.
   - `recipeInstructions`: string, array of strings, array of `HowToStep` (`text`, fallback `name`; Kitchen Stories repeats the text in `name`, so never concatenate both), or `HowToSection` with `itemListElement` (flatten, optionally keep the section name).
   - Every string: decode HTML entities (twice is cheap and safe; cooklang-import does it), strip tags, remove U+00AD, turn U+00A0 into a space, collapse whitespace.
5. Microdata support can wait; none of the target sites need it.
6. Use `cooklang-import`'s `src/url_to_text/html/extractors/json_ld.rs` as a reference for edge cases rather than as a dependency.

For the rule-based ingredient parser, the sample says it must handle at least:

- amount forms: integer, dot decimal (and comma decimal for German input), `1/2`, unicode fractions `¼ ½ ¾` (also `1½`), ranges `4-5` (take the lower or keep text), multiplier `2 x 400g`, and no amount;
- number glued to unit: `100g`, `300ml`;
- German and English unit tokens (`g kg ml l Liter EL TL tbsp tsp cup(s) Stück`), case-insensitive, with optional trailing dot;
- unknown unit words (`Bund`, `Prise`, `Pck.`, `Dose`, `sprigs`, `pack` ...) -> no unit match, so they must stay in the name (or map to Piece with the word kept), never be dropped;
- parentheses kept with the name (`(à 180 g)`, `(ca. 20 g)`, `(optional)`), never parsed as the main amount;
- lines with no leading number -> amount empty, whole line is the name.

Since the form is prefilled and the user reviews it, the parser can be conservative: when unsure, put the whole line in the name.
