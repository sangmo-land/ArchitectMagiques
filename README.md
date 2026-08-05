# Rock Entreprise and Partners

The website for Rock Entreprise and Partners — an architecture and interiors studio based in
Yaoundé, Cameroon. A Laravel application serving a React front end through Inertia,
with a Filament admin panel for content.

The seeded content is written around Cameroon: projects in Yaoundé, Douala, Kribi,
Limbe and Dschang; an equatorial climate brief (rain, shade, cross-ventilation);
laterite and Western Highlands timber; and budget bands in FCFA.

## Stack

| Layer      | Technology                                    |
| ---------- | --------------------------------------------- |
| Backend    | Laravel 13, PHP 8.3                           |
| Admin      | Filament v5 (Livewire 4)                      |
| Front end  | React 19 + Inertia 2 + TypeScript             |
| Styling    | Tailwind CSS v4 (CSS-first `@theme` tokens)   |
| Motion     | Motion 12, Lenis smooth scroll                |
| Auth       | Laravel Breeze (Inertia/React stack)          |
| Database   | SQLite by default                             |
| Build      | Vite 8                                        |

## Getting started

```bash
composer install
npm install

php artisan key:generate
php artisan migrate --seed
php artisan storage:link
```

Run the app with two terminals:

```bash
php artisan serve     # http://127.0.0.1:8000
npm run dev           # Vite dev server with HMR
```

For a production-style check, build the assets instead of running the dev server:

```bash
npm run build
php artisan serve
```

### Admin access

The seeder creates a studio administrator:

- URL: `/admin`
- Email: `admin@rockentreprisepartners.test`
- Password: `password`

**Change this before deploying.** Panel access is gated on `users.is_admin`; Breeze
registration creates ordinary accounts that cannot reach `/admin`.

## Content model

Everything on the public site is editable in `/admin`:

| Resource          | Purpose                                                      |
| ----------------- | ------------------------------------------------------------ |
| **Projects**      | Portfolio entries — fact sheet, narrative, gallery, credits   |
| **Categories**    | Portfolio filters (Residential, Cultural, …)                  |
| **Services**      | Capability list with deliverables                             |
| **Team**          | Studio members, shown on the Studio page                      |
| **Journal**       | Essays, awards and press                                      |
| **Awards**        | Recognition, optionally linked to a project                   |
| **Testimonials**  | Client quotes, optionally linked to a project                 |
| **Enquiries**     | Read-only inbox of contact-form submissions                   |
| **Site settings** | Studio details, contact, socials, key figures, default SEO    |

### Imagery

Uploads go to `storage/app/public` and are served through the storage symlink. Where a
record has no photograph — or its file has gone missing — `<Media>` draws a
deterministic architectural placeholder rather than showing a broken frame.

**The seeded photography is placeholder stock, not the studio's work.** 87 images were
pulled from [Unsplash](https://unsplash.com), whose licence permits free commercial use
without attribution. They exist so the design can be reviewed with real content.
Replace them with the studio's own photography before launch — upload through Filament
and the paths update themselves.

## Design system

Tokens live at the top of `resources/css/app.css` as Tailwind v4 `@theme` variables.

The direction follows how established practices actually present work — a light,
near-monochrome page where the photography is the only source of colour, ruled by
hairlines and carried by white space.

- **Type** — Newsreader (variable serif with an optical-size axis, driven explicitly
  per tier so headings stay legible from 13px metadata up to a 12rem hero) over
  Archivo for everything functional. A Didone was tried here and rejected: the
  thick/thin contrast looked elegant but strained at reading sizes.
  Semantic tiers — `type-hero`, `type-title`, `type-heading`,
  `type-feature`, `type-subheading`, `type-statement`, `type-lead`, `type-body`,
  `type-label`, `type-micro` — rather than ad-hoc font sizes.
  `type-feature` is the Services-page register, and is what names a piece of work
  anywhere on the site: project plates, project cards, journal leads, service blocks.
  `type-body` (16px/28) is the floor for anything anyone reads; `type-micro` (13px) is
  metadata only — dates, counts, captions, fine print.
- **Surfaces** — `paper` → `bone` → `sand`, ruled with `line` / `line-strong`.
  `pitch` is the one inverted block, used for the footer.
- **Text** — `ink`, `graphite`, `ash`, `mist`.
- **Accents** — the studio mark's two colours, split by job. `royal` for anything
  that carries meaning (labels, links, states, headline halves); `gold` for ornament
  only (the mark, the lit aperture in generated artwork, quote marks), because gold
  on paper is too low-contrast to read. `gold-deep` is the text-safe gold; the
  `-soft` cuts are for the footer and for the mark over photography.
- **Photography** — every content image goes through `<Plate>`, which unmasks the
  frame on entry, drifts the image slowly inside it as you scroll, lifts scale and
  saturation on hover, and lays a fine grain over the top. Never place a bare `<img>`.
- **Motion** — one shared easing curve; `Reveal` is the single scroll-reveal primitive.
- **Reduced motion** — honoured globally; parallax, clip reveals and Lenis smooth
  scrolling all switch off for users who opt out.

### Header

`Components/site/Header.tsx` lays out three zones — identity, navigation, action —
rather than pushing everything to the edges. It carries an inline SVG mark
(`Components/site/Logo.tsx`), a live clock in the studio's own timezone, nav links
whose labels slide on hover, and an Enquire button whose fill wipes up from the base.

It has two chrome states: inverted white over a hero photograph, and a glass **lens**
once scrolled. The lens panel sits under 60% opacity with a 30px backdrop blur, so
page content genuinely passes through and dissolves rather than hiding behind an
almost-opaque bar — raising opacity to improve legibility defeats it; raise the blur.
The portfolio's sticky filter bar uses the same utility and offsets itself by
`var(--header-h)`, which the header measures and publishes.

Pages that open on a full-bleed image pass `heroImage` to `SiteLayout`.

### Services

Services are stages of work, so `Pages/Services.tsx` is built as a process document
rather than alternating image/text blocks: a process ribbon showing the whole sequence,
a sticky index marking where you are in it, and each stage's deliverables set as a
numbered schedule the way a drawing package lists its contents.

The active stage is resolved from a **trigger line** — the last stage whose heading has
crossed 35% of the viewport — not an IntersectionObserver band. Bands misreport here,
because a tall stage keeps intersecting long after the next one has been reached.
Jumps go through the Lenis instance so they don't fight the momentum loop.

### Selected work

The homepage gallery (`Components/site/FeaturedWork.tsx`) is a horizontal wall rather
than stacked rows, and ships in two modes:

- **`ScrollWall`** — desktop, motion allowed. The section is `100svh + travel` tall with
  a sticky child, so vertical scrolling drives the wall sideways at a 1:1 ratio. The
  images drift against their frames as it moves, and the counter and progress rule
  track the same value. A light spring keeps it from feeling bolted to the wheel.
- **`DragTrack`** — touch, narrow screens, or `prefers-reduced-motion`. A plain
  scroller you can drag, step with arrows, or flick natively. No scroll hijacking.

Plates vary in width, proportion and vertical offset on a five-step rhythm. Those
offsets are padding, not transforms — a transform lifts the plate out of flow and its
caption gets clipped by the track.

## Languages

The site is published in **English and French**, with a toggle in the header (compact
`EN | FR`), in the mobile menu and at the foot of every page.

Language is a property of the URL, not of client-side state. The default locale is
served unprefixed and the other sits under its own prefix:

| Page      | English     | French         |
| --------- | ----------- | -------------- |
| Home      | `/`         | `/fr`          |
| Projects  | `/projects` | `/fr/projects` |

So a French page can be linked, shared, bookmarked and indexed on its own. Each page
declares `hreflang` alternates plus `x-default`, and `/sitemap.xml` lists every URL in
both languages with `xhtml:link` alternates.

Switch the default with `APP_LOCALE` in `.env` — that locale becomes the unprefixed one,
so it changes the URL structure. Redirect the old URLs if the site is already indexed.

**Where the strings live:**

- `resources/js/i18n/en.ts` — every piece of interface copy. The source of truth.
- `resources/js/i18n/fr.ts` — the French catalog, typed as `typeof en`.
- `resources/js/i18n/engine.ts` — lookup, plural selection, interpolation, locale paths.
- `lang/{en,fr}/` — only what PHP renders itself: SEO metadata, flash messages,
  validation, and the contact form's option labels.

Because `fr.ts` is declared as `typeof en`, **a missing or misspelled key is a compile
error**. `npm run typecheck` is the completeness check for the whole catalog — there is
no runtime fallback warning to miss.

To add a string: add the key to `en.ts`, run `npm run typecheck`, and it will tell you
exactly what French still owes. In a component:

```tsx
const { t, path, formatDate } = useTranslation();

t('nav.projects')                                  // "Projects" / "Projets"
t('projects.index.count', { count: projects.length }) // plural, per locale
path('/projects')                                  // "/projects" or "/fr/projects"
```

### Translating content

Editorial content is translated too — project write-ups, service descriptions, team
biographies, journal articles, award results, image captions and the studio's own
manifesto. All of the seeded content ships in both languages.

Each content table has a nullable `translations` JSON column holding per-locale
overrides. The ordinary columns remain the default language; a translation only
overrides what it fills in:

```json
{ "fr": { "subtitle": "Une halle de marché devient une halle d’art contemporain" } }
```

**Fallback is per field, not per page.** Leave a French field blank and that one field
shows English while the rest of the record stays French — so a half-translated project
still reads properly instead of showing gaps.

In the admin, every content resource gains a **Français** panel carrying the same
fields as the default-language form, and the list tables show a coverage badge
(*Complete* / *64%* / *Not started*) so you can see what still needs doing.

Some fields deliberately have no translation panel: slugs (they are the URL and the
`?category=` filter value), dates, coordinates, email addresses, image paths, and proper
nouns — a person's name, a project's title, a client, a city.

Models declare what is translatable:

```php
protected array $translatable = ['subtitle', 'excerpt', 'description'];
```

and controllers resolve it explicitly with `$project->tr('subtitle')`. The resolution is
deliberately not a magic accessor: the admin has to keep editing the *stored* value.

## Tests

```bash
php artisan test        # 120 tests
npm run typecheck       # tsc --noEmit — also the i18n completeness check
npm run lint
```

`AdminPanelTest` renders every admin screen, which is the cheapest way to catch a
mis-typed Filament schema. `PublicSiteTest` covers the public pages, publish/draft
visibility, the sitemap, and contact-form validation including the honeypot.
`LocaleTest` covers both URL trees, the `hreflang` and sitemap alternates, the switcher
props (including that they keep route parameters and the `?category=` filter),
translated validation and flash messages, the cross-locale contact rate limit, and the
content layer — per-field fallback, blank-override fallback, repeater rows, and that the
per-locale settings cache does not leak between languages. `SiteEdgesTest` covers the
error pages (both entry points, and that the fallback route gives them their shared
props), the structured-data graph, the journal feeds, and `robots.txt`.

## SEO

Meta, Open Graph and Twitter tags are rendered **server-side** in
`resources/views/app.blade.php` from an `seo` prop, so crawlers and link unfurlers see
real metadata without needing an SSR node process. Each page also emits `hreflang`
alternates for both locales and `x-default`, plus `og:locale` and `og:locale:alternate`.

**JSON-LD structured data** ([Schema.php](app/Support/Schema.php)) describes the studio
as an `ArchitecturalService` with its address, contact details and social profiles on
every page; journal posts as `Article`; projects as `CreativeWork`; and detail pages
carry a `BreadcrumbList`. All of it follows the active locale. It is assembled from the
props already on the page rather than passed as a new one, so the graph is not shipped
to the browser twice.

`/sitemap.xml` lists published content in both languages with `xhtml:link` alternates.
`/robots.txt` is generated rather than static — its `Sitemap:` directive has to be an
absolute URL, which a file in `public/` cannot know — and it serves `Disallow: /`
outside production so staging copies stay out of search results.

## Journal feed

The journal publishes RSS, one feed per language:

- `/journal/feed.xml`
- `/fr/journal/feed.xml`

Both are announced from the document head of every page with their own `hreflang` and
title, so a reader subscribing from the French site gets French posts. Feeds carry the
20 most recent published entries.

## Error pages

404, 403, 419, 429, 500 and 503 render as ordinary pages of the site — same header,
footer, typography and language toggle — through [Error.tsx](resources/js/Pages/Error.tsx).
Each status has its own explanation in both languages rather than a shared "something
went wrong", because someone who mistyped a URL and someone who hit a rate limit need
different information.

The language is taken from the URL, so `/fr/nimporte-quoi` returns a French 404, and the
toggle keeps working there — it is arguably the page where a visitor is most likely to
want it.

While `APP_DEBUG` is on, 500 and 503 still show Laravel's own error page. That is the
one you actually need when something is broken.

## Before deploying

- Change the seeded admin password
- Set `APP_ENV=production`, `APP_DEBUG=false`, and a real `APP_URL`
- Point `DB_*` at your production database if you are not staying on SQLite
- Configure a mail driver if you want enquiry notifications emailed out
- Run `php artisan config:cache route:cache view:cache` and `npm run build`
