# Rock Entreprise and Partners — working notes

Marketing site for an architecture studio. Laravel 13 + Inertia 2 + React 19, with a
Filament v5 admin panel. See `README.md` for setup and the full content model.

## Layout

```
app/
  Filament/Resources/<Plural>/     Resource + Pages/ + Schemas/ + Tables/
  Filament/Pages/                  ManageSiteSettings (the settings singleton)
  Http/Controllers/Site/           Public-facing controllers only
  Filament/Support/Translations.php  Builds the per-locale fields in every admin form
  Http/Middleware/SetLocale.php    Applies the locale a route group was registered for
  Models/                          Project, Category, Service, TeamMember,
                                   JournalPost, Award, Testimonial, Inquiry, SiteSetting
  Models/Concerns/HasTranslations.php  Per-locale overrides for editorial fields
  Support/Locales.php              Locale ↔ URL/route-name mapping; hreflang alternates
  Support/Schema.php               The JSON-LD graph rendered into every page's head
lang/{en,fr}/                      Server-rendered strings only: SEO, flash, validation
resources/
  css/app.css                      Tailwind v4 @theme tokens + custom utilities
  js/i18n/                         UI copy: en.ts (source of truth), fr.ts, engine.ts
  js/Components/site/              Public-site components (Media, Reveal, Header, …)
  js/Layouts/SiteLayout.tsx        Public shell: header, footer, Lenis smooth scroll
  js/Pages/                        Inertia pages, one per route
```

Breeze's own components (`resources/js/Components/*.tsx` at the top level,
`AuthenticatedLayout`, `Pages/Auth/*`, `Pages/Profile/*`) are untouched scaffolding for
the account area. The public site lives in `Components/site/` and `SiteLayout`.

## Conventions that matter

- **Filament v5 API.** Forms are `Schema`, not `Form`. Layout components come from
  `Filament\Schemas\Components\*` (Section, Grid, Tabs); fields from
  `Filament\Forms\Components\*`; actions from `Filament\Actions\*`; `Set`/`Get` from
  `Filament\Schemas\Components\Utilities\*`. The `filament-v5-standards` skill has the
  full reference.
- **Slugs auto-generate on create only**, never on edit, so published URLs stay stable.
- **Every page passes an `seo` prop.** It is rendered server-side in `app.blade.php`;
  there is no SSR node process. If you add a route, give it an `seo` prop.
- **Errors render as a page of the site**, through `Pages/Error.tsx` inside `SiteLayout`
  — same header, footer and language toggle. Two entry points, and they are not
  interchangeable: `Route::fallback()` in `routes/web.php` handles URLs that matched no
  route, and `$exceptions->respond()` in `bootstrap/app.php` handles aborts raised from
  inside one. **The fallback route has to exist**: an unmatched URL never enters the
  `web` middleware group, so `HandleInertiaRequests` never runs and the page would
  render with no shared props at all — the React app dies on its first
  `useTranslation()`. 500 and 503 fall through to Laravel's own page while debug is on,
  which is the whole point of that page.
- **`robots.txt` is a route, not a file in `public/`.** Its `Sitemap:` directive must be
  an absolute URL — a relative one is silently ignored — and a static file cannot know
  the deployment domain. It also serves `Disallow: /` outside production, so staging
  copies stay out of the index. Do not re-add `public/robots.txt`; it would win.
- **Structured data is assembled in `Support\Schema` from props already on the page**
  (`seo`, `project`, `post`, `settings`), not passed as a new prop — otherwise the whole
  graph ships twice, once in the `ld+json` script and once inside `data-page`. The error
  page deliberately emits none: describing itself as an article would contradict its own
  status code.

### Bilingual site (EN / FR)

- **The site is English and French, switched by a URL, not by client state.** The
  default locale (`config('locales.default')`, from `APP_LOCALE`) is served unprefixed —
  `/projects` is English, `/fr/projects` is French. Every public route is registered
  once per locale in a `foreach` loop in `routes/web.php`, under locale-qualified names:
  `en.projects.show`, `fr.projects.show`. **Use `Locales::route()`, not `route()`**, for
  anything public — a bare `route('projects.index')` no longer resolves.
- **UI copy lives in `resources/js/i18n`, not in `lang/`.** `en.ts` is the source of
  truth and `fr.ts` is declared as `typeof en`, so a key present in one and missing from
  the other is a **typecheck failure**. That is the completeness check — there is no
  runtime "missing key" warning to notice in production. `lang/{en,fr}/` carries only
  what PHP itself must render: SEO metadata, flash messages, validation.
- **Reach for `useTranslation()` in every site component.** It gives you `t()` (typed
  dot-path keys, `{name}` interpolation, `count`-driven plurals), `path()` for
  locale-prefixed hrefs, and `formatDate`/`formatNumber` bound to the locale.
  **Never write a bare `href="/projects"`** — it strands a French reader back in
  English. Always `path('/projects')`, and `router.get(path('/projects'), …)`.
- **Plural rules are per locale and French is not English.** French keeps the singular
  for zero — "0 projet", not "0 projets". Write counted messages as `singular|plural`
  and pass `{ count }`; the engine picks the form.
- **Headline halves are separate keys** (`title_lead` / `title_accent`) because the
  second half is set in italic gold on its own animated line. Word order differs between
  languages, so never concatenate them — each locale writes both halves to suit its own
  grammar ("Selected / works" is "Œuvres / choisies", not "Choisies / œuvres").
- **`i18n` must stay a closure in `HandleInertiaRequests`.** That middleware is in the
  `web` group, so `share()` runs *before* the route's `locale:xx` middleware. Reading
  the locale eagerly reports the default for every language — a bug that passes a
  smoke test and breaks the toggle on detail pages.
- **The switcher renders `i18n.alternates`, computed server-side.** Don't rebuild those
  URLs in the browser by slicing the path: the server knows the route parameters and the
  prefix rules, and it preserves the query string so `?category=` survives a switch.
- **Anything registered per locale needs a limit that spans locales.** The contact form
  uses a named `throttle:contact` limiter keyed on IP; a plain `throttle:6,1` would give
  `/contact` and `/fr/contact` separate buckets and double the allowance.

### Translated database content

- **Editorial content carries per-locale overrides in a `translations` JSON column.**
  The existing columns stay authoritative for the default locale — nothing was
  backfilled, and every slug, index and published URL is untouched. A translation is a
  nested override: `{"fr": {"subtitle": "…", "excerpt": "…"}}`.
- **Resolution is explicit: `$project->tr('subtitle')`, never a magic accessor.**
  Controllers already build explicit payload arrays, so there is a natural seam — and
  more importantly, the admin must edit the *stored* value. A transparent override would
  translate the field out from under whoever is editing it.
- **Models declare `protected array $translatable`.** Only what a reader reads. Slugs,
  dates, coordinates, emails, image paths and proper nouns stay out: a person's name, a
  project's title, a client, a city. `Category::$slug` especially — it is the
  `?category=` filter value and translating it would break links shared across locales.
- **Fallback is per field, not per page.** A blank or missing override falls through to
  the base column, so a half-translated record renders as a mix rather than as gaps.
  `filled()` not `isset()` — the admin saves empty strings for fields nobody filled in.
- **`App\Filament\Support\Translations` builds the admin surface.** `sections()`,
  `tabs()` and `inline()` take a closure of the locale and emit one panel per
  non-default locale, so a third language means editing `config/locales.php` and nothing
  else. `Translations::column()` adds the coverage badge to a list table.
- **The shared `settings` cache is keyed per locale.** `site.settings.{locale}` — the
  tagline and opening hours are translated, so a single key would let whichever language
  was requested first win for an hour. `SiteSetting::forgetCache()` clears them all.
- **The seeder carries French next to the English it translates**, in the same row,
  rather than in a parallel file — the two cannot silently drift apart that way.
  Seeded content that exists only in English makes the French site look broken.
- **`Reveal` is the only scroll-reveal primitive.** Don't add a second animation
  vocabulary — sequence with its `delay` prop instead.
- **Content images go through `<Plate>`**, which owns the whole photographic
  treatment: clip reveal on entry, parallax drift inside the frame, hover scale and
  saturation, grain. `<Media>` underneath it handles the fallback artwork and loading
  strategy. Never place a bare `<img>`. The seeded photography is Unsplash stock
  standing in for the studio's work.
- **Tailwind v4 is CSS-first.** There is no `tailwind.config.js`; add design tokens to
  the `@theme` block in `resources/css/app.css`.
- **Use the semantic type tiers**, not ad-hoc sizes. `type-hero`, `type-title`,
  `type-heading`, `type-feature`, `type-subheading`, `type-statement`, `type-lead`,
  `type-body`, `type-label`, `type-micro`. They set Newsreader's optical-size axis
  per tier; a raw `text-4xl` gets the wrong optical cut for its size.
  **`type-feature` names a piece of work** — project plates, project cards, journal
  leads, service blocks all use it, so titles carry the same weight site-wide.
- **`type-body` (16px/28) is the floor for anything anyone reads.** `type-micro`
  (13px) is metadata *only* — dates, counts, captions, credit roles, fine print. Bios,
  excerpts, descriptions, fact-sheet values and list items are all `type-body`. The
  site drifted badly on this once: Studio bios and project fact sheets were set at
  12px while Services used 16px, which is why Services read as the better page.
  `npx playwright` + a computed-style dump across routes is the quickest way to catch
  a regression here.
- **The studio is in Yaoundé, Cameroon.** Content, locations, climate references and
  FCFA budget bands should stay consistent with that. The contact form's project types
  and budget bands are declared **once**, as key constants on the `Inquiry` model
  (`Inquiry::PROJECT_TYPES`, `Inquiry::BUDGET_RANGES`); the form, the validator and the
  admin all read from there, and the labels come from `lang/{locale}/site.php`. Enquiries
  store the **key** (`new_build`), never the display text, so a French submission and an
  English one are the same record. They used to be spelled out in both
  `ContactController` and `StoreInquiryRequest`; don't reintroduce that split.
- **The site is dark, and the dark is blue.** Surfaces are
  `obsidian` (page) / `onyx` (alternating sections, image wells) / `steel` (form
  wells) / `void` (footer, scrim base); rules are `line` and `line-strong`; text is
  `chalk`/`platinum`/`ash`/`mist`. Every one of them is a step of midnight blue,
  never neutral grey and never pure black. That is the whole colour decision, not a
  tint: **the ground is gold's complement**, so the brand reads as warm because
  everything around it is cold, and the photography — skies, glass, concrete, water,
  all cool — stops clashing with the page and starts belonging to it. There is no
  `paper`/`bone`/`sand`/`ink`/`graphite`/`pitch` any more.
- **There are two colours and they divide by job.**
  `gold` (`#e0a63c`, lifted straight off the painted mark) is the accent that
  *carries meaning* — labels, categories, roles, links, hover and active states, the
  italic half of a headline, the one filled button on a screen. `azure` is the
  complement made usable, and it takes everything **technical and neutral**: indices,
  specification lists, survey data, award years, the site clock. That split is what
  keeps gold worth something — if every accent is gold, none of them reads as one.
  On a dark ground gold passes as text anywhere (8.6:1), so it is no longer split
  into an ornament cut and a text cut the way it had to be on paper. `-soft` is the
  lifted cut for hovers and for type over photography; `-deep` is the pressed edge
  and the fill that sits under `chalk`. `azure-soft` is the text-safe blue (7.7:1);
  bare `azure` is for graphics and rules only (3.7:1). There is no `royal` or `clay`.
- **Where the two meet, they blend rather than butt.** `rule-brand` runs azure into
  gold through a mixed middle, and `glow-brand` lights a block from both sides at
  once. A hard seam between two complements reads as a flag.
- **A flat fill is what made the page look like a template.** Sections carry
  `blueprint` (a fine azure setting-out grid, masked so it is gone before it reaches
  the type) and a `glow-gold`/`glow-azure`/`glow-brand` div — absolutely positioned,
  `pointer-events-none`, and deliberately larger than the box it belongs to. A dark
  page with no light source in it is a rectangle of paint.
- **Every photograph is graded, and that is not optional.** The library is stock: a
  dozen cameras, white balances and times of day, which dropped straight onto the
  page read as a mood board rather than as one firm's work. `Plate` puts
  `photo-grade` on the `<img>` (saturation back, contrast up, exposure down) and a
  `photo-tint` overlay above it (azure into the shadows on `soft-light`, highlights
  left warm). `photo-grade-lift` releases it under the pointer. Never bypass `Plate`
  to place an image, and never add a partial `filter` — a filter declaration resets
  the whole chain, and the picture jumps.
- **Translucent bars use the `lens` utility**, never an ad-hoc
  `bg-obsidian/80 backdrop-blur`. The panel is deliberately *under* 60% opaque so page
  content passes through — a 30px blur does the concealing, so text dissolves into a
  wash instead of staying readable. Raising the opacity to "fix" legibility kills the
  effect; increase the blur instead. There is a `@supports not (backdrop-filter)`
  fallback to an opaque panel.
- **Anything `sticky` below the header must offset by `var(--header-h)`**, which
  `Header` measures and publishes. `top-0` puts it behind the fixed header — with a
  lens you can see straight through and it looks broken. The value is **not a
  constant per breakpoint**: the logo steps down once `condensed` fires, so the
  bar goes from ~113px to ~67px on desktop and ~97px to ~57px on mobile as you
  scroll. The `ResizeObserver` catches every frame of that, so sticky elements
  ride it down — but it means nothing may hardcode the height. The `66px`
  literals in `Projects/Index` and `Services` are pre-JS fallbacks and match the
  *condensed* height on purpose, since that is the state a sticky offset is
  wanted in.
- **The header overflows between about 1024px and 1200px, and worse in French.**
  Pre-existing, not caused by the logo: at `lg` the centred nav and the full
  actions column (city clock, Admin, locale, Enquire) appear together with only
  ~1070px of content width, and "Nous écrire" runs the Enquire button off the
  edge. This is why `Logo`'s resting sizes dip at `lg` and climb back at `xl`
  rather than scaling smoothly — the band has no room to give. Fixing it
  properly means dropping something at `lg` (the clock is the obvious
  candidate), which is a content decision nobody has taken yet.
- **The studio mark lives in `Components/site/Logo.tsx`** as inline SVG, traced
  from the painted logo, and it carries **all six** of that drawing's parts: the
  gold cover blade down the left edge, the brushed binding beside it, the tower
  of floor slabs, the fanned page edges under the tower, the gold swoosh, and
  the handshake roundel at the lower right. The slabs and the page edges are
  *generated* (`buildSlabs(floors, fill)`, `buildPageFan(lines)`) rather than
  drawn, so the silhouette is fixed by `t0`/`span` and only the count inside it
  varies. Three things the geometry will not survive losing. The slabs **rise to
  the right** — every outer end sits above the end nested in the binding, which
  is the whole reason the stack reads as a fan and not as a bar chart. The
  swoosh **must keep climbing to the right**, since drawn as a symmetric dip it
  closes into a bowl with the blade and the mark reads as a letter U. And the
  roundel's two forearms are **offset, one low and one high**: laid end to end
  at the same height they merge into a single bar however much finger detail is
  cut into them, and the clasp stops reading as two hands. It does **not** take
  `currentColor` — a monochrome cut of a two-colour logo is a different logo —
  so it inverts via `inverted`. Size it by height (`h-8 w-auto`) and let the
  viewBox set the width; the drawing is about **1.4 times as wide as it is
  tall**, so a height costs 40% more bar than the old square cut did, which is
  why every step in `REST_MARK` is shorter than the header once used.
- **The painted mark's slabs are brushed silver; on the site they are
  `platinum`.** Silver is a light, not a colour — it needs something to reflect,
  and on a dark ground `platinum` is what the metal is doing in the original. This is why the
  mark's metal is not traceable to either site colour, which is the point: `gold`
  keeps its job as the accent that carries meaning, and the slabs stay metal.
- **The tab icon is the navbar mark, not a variant of it.** `public/favicon.svg`
  carries the same blade, swoosh, page fan and roundel in the same graphite and
  gold, on a paper tile — the header and the tab are one logo. Two differences,
  both forced by the size. The drawing is 1.4:1, so fitting it to a square tile
  by width leaves it about two-thirds of the tile's height — that is the
  `translate(2 8.81) scale(0.594)` wrapper, not a crop. And the counts: `Logo.tsx`
  stacks nine slabs and six page lines, and below about 40px their gaps fall
  under a pixel and the tower greys out, so the tab takes `buildSlabs(6, 0.86)`
  and `buildPageFan(4)`. At 16px the mark is a smudge whatever is done to it —
  that is the price of a logo with a roundel in it, and it was paid knowingly.
  `favicon.ico` (32px) and `apple-touch-icon.png` (180px) are rasterised *from*
  that SVG, and the `.ico` matters: browsers probe `/favicon.ico` whatever the
  `<link>` tags say, and Laravel ships a 0-byte placeholder there. There is a
  **fifth** copy in `resources/views/filament/brand.blade.php` for the admin
  panel's brand slot (the six-floor cut again, since it draws at 1.75rem), which
  takes its colours from `--mark-metal`/`--mark-gold` in the admin theme. Change
  the mark and all of them move together — `Logo.tsx` holds the copy of record.
- **Tab icon URLs must carry `Icons::url()`'s `?v=` stamp.** Browsers keep
  favicons in a cache of their own, keyed on URL, that survives a hard refresh
  and often survives clearing the normal cache. Ship a redrawn mark under the
  same three filenames and nobody who has already visited will ever see it —
  which is exactly what happened the first time. `App\Support\Icons` stamps the
  URLs with `favicon.svg`'s mtime, so regenerating the icons moves the stamp on
  its own and there is no constant to remember to bump.
- **The wordmark is Archivo caps, not the editorial serif.** The painted lockup
  is wide-tracked geometric caps over a second gold line ("and Partners" between
  two rules), so `Logo` sets it in `font-sans` and leaves Newsreader to the
  prose. That gold line is `gold-deep`: it is the only gold that passes as text.
- **Text over photography uses `text-chalk` and needs a `scrim`.** Muted tones like
  `text-mist` disappear entirely, and `text-gold` drops under 3:1 the moment the
  photograph behind it is a sunlit wall — over an image, gold goes to `gold-soft` or
  the distinction is carried by position instead. `scrim` runs bottom-to-top, so a
  headline sitting high in the frame needs its own wash as well; the home hero
  carries a second one from the left edge. Pages that open on a full-bleed image
  pass `heroImage` to `SiteLayout` so the header inverts too.
- **`whileInView` reveals don't work inside the horizontal gallery** — plates start
  outside the viewport and stay masked. Pass `reveal={false}` there.
- **Admin access is gated on `users.is_admin`** via `User::canAccessPanel()`. Breeze
  registration must never grant panel access.
- **SEO length limits are guidance, never validation.** `App\Filament\Support\Seo`
  declares the meta title and description everywhere they appear. 60 and 160
  characters are where a search result truncates — they describe how a result
  *looks*, not what may be stored, and the shipped copy is over both in both
  languages. As `maxLength()` rules they made a field on a tab nobody had opened
  veto the whole form: editing the studio's email on the Contact tab failed
  validation on the Français tab, so the contact details could not be changed at
  all. The only hard caps left are the columns' own. **Never put a rule on a
  settings field that the stored content cannot already satisfy** — that form is
  one form across every tab.
- **Test admin forms over content, not over a blank row.** `AdminContentTest`'s
  original settings test filled an empty record, where every meta field was null
  and every rule passed, which is exactly why it missed the above. The companion
  test seeds over-long copy first and then changes one unrelated field.

## Checks before calling something done

```bash
php artisan test        # AdminPanelTest renders every admin screen
npm run typecheck
npm run build
```

`AdminPanelTest` is the fastest way to catch a bad Filament schema — a mis-typed
component only fails when the page is opened, and that test opens all of them.
