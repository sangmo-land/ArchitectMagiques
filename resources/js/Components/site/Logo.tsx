import { cn } from '@/lib/utils';

/* The mark is drawn once, here, and mirrored in public/favicon.svg and
   resources/views/filament/brand.blade.php — the three have to stay in step,
   so the geometry below is the copy of record.

   Traced from the painted logo. Six parts, left to right:

     · a gold blade down the left edge — the book's outer cover;
     · a brushed binding beside it, mitred at the top to match;
     · the tower of floor slabs, fanning open like pages and *rising to the
       right*: every slab's outer end sits above the end nested in the binding,
       which is what makes the stack read as a fan rather than a filing
       cabinet, and it is the one thing that cannot be flattened without the
       mark turning into a bar chart;
     · the fanned page edges below the tower, a block of hairlines the swoosh
       crosses — showing above it on the left, hanging below it on the right;
     · the gold swoosh leaving the foot of the blade and climbing across the
       base, with a brushed prow under its left tip;
     · the handshake roundel, set against the tower's lower right.

   The painted original renders every silver part in brushed metal. Silver is a
   light, not a colour, and on paper it has nothing to reflect — so the metal is
   set in graphite here and in paper over dark, which is what the brushing is
   actually doing in the original. The gold stays gold. */

const round = (n: number) => Math.round(n * 100) / 100;

/**
 * The slab stack, generated rather than drawn, so the small cuts can use fewer
 * and thicker floors without becoming a different building: `t0` and `span` fix
 * the silhouette, and only the number of floors inside it changes.
 *
 * @param floors how many slabs to stack
 * @param fill   how much of each floor's pitch is slab rather than gap
 */
export function buildSlabs(floors: number, fill = 0.76): string[] {
    const t0 = 7.4;
    const span = 45.2;

    return Array.from({ length: floors }, (_, i) => {
        const u = i / (floors - 1);

        const a = 19.6 + 2.1 * u; // inner end, nested in the binding
        // The tower's open edge leans out as it descends. Near-linear on
        // purpose: a sharper curve makes the top slab visibly shorter than the
        // one under it and notches the corner.
        const b = 60.6 + 8.0 * Math.pow(u, 0.85);
        const t = t0 + span * u;
        const d = -(4.2 - 0.6 * u); // outer end rides *above* the inner one
        const h = (span / (floors - 1)) * fill;

        // The control point sits far out and near the starting height, so each
        // slab runs almost flat out of the binding and lifts as it reaches the
        // open edge — a page turning, not a ramp.
        const cx = a + 0.62 * (b - a);
        const cy = t + 0.12 * d;

        return (
            `M${round(a)} ${round(t)}` +
            `Q${round(cx)} ${round(cy)} ${round(b)} ${round(t + d)}` +
            `L${round(b)} ${round(t + d + h)}` +
            `Q${round(cx)} ${round(cy + h)} ${round(a)} ${round(t + h)}` +
            'Z'
        );
    });
}

/**
 * The page edges under the tower: hairlines on the same rising curve as the
 * slabs, packed tight. The swoosh is painted over them, so the left of the
 * block shows above it and the right hangs below — which is why the block is
 * drawn full width rather than clipped to the gap between the two.
 */
export function buildPageFan(lines = 6): string[] {
    const thickness = 0.66;

    return Array.from({ length: lines }, (_, k) => {
        const yl = 58.4 + k * 1.55;
        const yr = 54.4 + k * 1.46;
        const a = 22.4 + 0.35 * k;
        const b = 66 - 0.55 * k;
        const cx = a + 0.62 * (b - a);
        const cy = yl - 0.9;

        return (
            `M${round(a)} ${round(yl)}` +
            `Q${round(cx)} ${round(cy)} ${round(b)} ${round(yr)}` +
            `L${round(b)} ${round(yr + thickness)}` +
            `Q${round(cx)} ${round(cy + thickness)} ${round(a)} ${round(yl + thickness)}` +
            'Z'
        );
    });
}

/** The gold cover blade down the left edge, mitred at the top. Its foot runs
    under the swoosh, which is painted over it, so the two read as one stroke. */
export const SPINE = 'M8.4 15.4 L15.2 11.6 L15.2 60.6 L7.2 65.6 Z';

/** The brushed binding the slabs are nested into, mitred to echo the blade. */
export const BINDING = 'M15.7 12.6 L20 8.6 L21.9 58.6 L16.3 61.2 Z';

/** The swoosh leaves the foot of the blade low on the left and climbs across
    the tower's base to a point beside the roundel. The climb is the whole
    shape: drawn as a symmetric dip it closes into a bowl with the blade, and
    the mark stops being a building and starts being a letter U. */
export const SWOOSH =
    'M2.6 61.4 C5.4 69.6 14.2 73.2 26 71.6 C42.6 69.2 60.4 62.4 74 53.6 ' +
    'L71.4 51.2 C57.6 59.4 41.4 64.6 25.8 65.6 C16 66.2 8.4 63.4 4.6 59.2 Z';

/** The brushed prow under the swoosh's left tip — its top edge *is* the
    swoosh's underside, so the two meet without a seam. */
export const PROW =
    'M2.6 61.4 C5.4 69.6 14.2 73.2 26 71.6 C16.4 74.6 5.6 71.6 1 63.2 Z';

/* The handshake roundel. The painted original fills the disc with the same
   near-black as the surface behind it, so nothing there says whether the middle
   is ink or a knockout; on paper a filled disc would be a heavy blot in a mark
   that is otherwise all line, so it is left open. */
export const RING = { cx: 84.7, cy: 53.2, r: 13.9, width: 2.6 };

/** The broken inner ring, gapped left and right so it reads as two sweeps
    rather than a second rim. */
export const ARC_TOP = 'M73.99 49.3 A11.4 11.4 0 0 1 95.41 49.3';
export const ARC_BOTTOM = 'M95.41 57.1 A11.4 11.4 0 0 1 73.99 57.1';

/* The clasp. Two forearms, and the offset between them is doing all the work:
   drawn end to end at the same height the pair reads as a single bar however
   much finger detail is cut into it, so the left arm sits low, the right arm
   sits high, and the rounded clasp bridges the step where they overlap. */
export const ARM_LOW = 'M75.9 54.7 L85.3 53.1 L86.2 58.3 L76.8 59.9 Z';
export const ARM_HIGH = 'M92.7 46.6 L93.7 51.8 L84.3 53.4 L83.3 48.2 Z';
export const CLASP_TILT = 'rotate(-12 85.3 53.1)';
export const CLASP = { x: 80.4, y: 48.9, width: 9.8, height: 8.4, r: 3.5 };

/** The finger separations, cut across the clasp in metal. */
export const FINGERS = [
    'M83.1 50.1 L83.1 56.1',
    'M85.4 50.1 L85.4 56.1',
    'M87.7 50.1 L87.7 56.1',
];

/** The bead on the roundel's left rim, where the swoosh tucks in behind it. */
export const BEAD = { cx: 71.6, cy: 50.6, r: 1.3 };

/** Cropped to the drawing, not to round numbers, so the mark optically centres
    against whatever it is set beside. */
export const VIEW_BOX = '0 2 101 74';

const SLABS = buildSlabs(9);
const PAGE_FAN = buildPageFan(6);

interface LogoMarkProps {
    className?: string;
    /**
     * Lighter cuts of both brand colours, for the mark sitting on a hero
     * photograph or on the footer's pitch. The metal carries the surface's own
     * colour rather than a fixed grey: it has to read as *not* the surface
     * behind, whichever surface that is.
     */
    inverted?: boolean;
}

/**
 * The studio mark. Unlike the rest of the site it does not take currentColor
 * — gold and the metal of the tower *are* the identity, and a monochrome cut
 * of a two-colour logo is a different logo. It scales from its viewBox, so
 * size it by height (`h-8 w-auto`) and let the width follow; the drawing is
 * about 1.4 times as wide as it is tall.
 */
export function LogoMark({ className, inverted = false }: LogoMarkProps) {
    const gold = inverted ? 'var(--color-gold-soft)' : 'var(--color-gold)';
    const metal = inverted ? 'var(--color-paper)' : 'var(--color-graphite)';

    return (
        <svg
            viewBox={VIEW_BOX}
            className={cn('h-7 w-auto shrink-0 md:h-8', className)}
            aria-hidden="true"
            focusable="false"
        >
            <path d={BINDING} fill={metal} />

            {SLABS.map((d) => (
                <path key={d} d={d} fill={metal} />
            ))}

            {PAGE_FAN.map((d) => (
                <path key={d} d={d} fill={metal} />
            ))}

            <path d={SPINE} fill={gold} />

            {/* Painted over the tower's base: the swoosh passes in front of it,
                and the prow rides under the swoosh's own underside. */}
            <path d={PROW} fill={metal} />
            <path d={SWOOSH} fill={gold} />

            {/* Last, so the rim covers the swoosh's tip where it tucks behind. */}
            <g>
                <circle
                    cx={RING.cx}
                    cy={RING.cy}
                    r={RING.r}
                    fill="none"
                    stroke={metal}
                    strokeWidth={RING.width}
                />
                <path
                    d={ARC_TOP}
                    fill="none"
                    stroke={metal}
                    strokeWidth={1.2}
                    strokeLinecap="round"
                />
                <path
                    d={ARC_BOTTOM}
                    fill="none"
                    stroke={metal}
                    strokeWidth={1.2}
                    strokeLinecap="round"
                />
                <circle cx={BEAD.cx} cy={BEAD.cy} r={BEAD.r} fill={gold} />
                <path d={ARM_LOW} fill={gold} />
                <path d={ARM_HIGH} fill={gold} />
                <rect
                    x={CLASP.x}
                    y={CLASP.y}
                    width={CLASP.width}
                    height={CLASP.height}
                    rx={CLASP.r}
                    transform={CLASP_TILT}
                    fill={gold}
                />
                {FINGERS.map((d) => (
                    <path
                        key={d}
                        d={d}
                        transform={CLASP_TILT}
                        fill="none"
                        stroke={metal}
                        strokeWidth={0.9}
                        strokeLinecap="round"
                    />
                ))}
            </g>
        </svg>
    );
}

/* The lockup is deliberately large on arrival and small once you are reading.
   Width, not height, is what limits the logo: the header is a `1fr auto 1fr`
   grid whose middle column is the centred nav, and past about 1100px of lockup
   the nav visibly drifts off centre. Tying the size to the bar's existing
   `condensed` state sidesteps that — the mark is only big while you are at the
   top of the page, where the nav has room to spare — and it costs no new
   machinery, since the header is already animating its padding on the same
   signal. The transition is the symmetric curve, not the expo one: this is a
   two-way state that can reverse mid-flight when someone scrolls back up. */
const EASE = 'ease-[cubic-bezier(0.65,0,0.35,1)]';

/* The resting sizes dip at `lg` and climb back at `xl`. That is not a typo:
   `lg` is where the centred nav appears, and between 1024 and 1280 the bar is
   carrying the nav and the full actions column at once, with roughly 1070px of
   content width to do it in. Below `lg` the nav is hidden entirely, so the mark
   is free to be large again.

   Every step is shorter than it was before the roundel joined the mark. The
   drawing went from square to about 1.4:1, so a height that used to cost 64px
   of bar now costs 88px — and the band the header is tightest in has nothing
   like that to spare. The heights came down roughly a fifth so the lockup stays
   the width it already was. */
const REST_MARK = 'h-10 md:h-13 lg:h-9 xl:h-11 2xl:h-13';
const REST_NAME = 'text-[0.82rem] sm:text-[0.9rem] md:text-[1rem] lg:text-[0.86rem] xl:text-[1rem]';
const REST_LINE =
    'mt-2 text-[0.525rem] sm:text-[0.5625rem] md:mt-2.5 md:text-[0.625rem] lg:mt-2 lg:text-[0.5375rem] xl:mt-2.5 xl:text-[0.625rem]';

interface LogoProps {
    className?: string;
    /** Light treatment for use over a hero photograph. */
    inverted?: boolean;
    /** Scrolled state: the whole lockup steps down to navbar scale. */
    condensed?: boolean;
}

export default function Logo({
    className,
    inverted = false,
    condensed = false,
}: LogoProps) {
    return (
        <span
            className={cn(
                'flex items-center transition-[gap] duration-500',
                EASE,
                condensed
                    ? 'gap-2.5 md:gap-3'
                    : 'gap-3.5 md:gap-4 lg:gap-3 xl:gap-4',
                className,
            )}
        >
            <LogoMark
                inverted={inverted}
                className={cn(
                    'transition-[height] duration-500',
                    EASE,
                    condensed ? 'h-6 md:h-7' : REST_MARK,
                )}
            />

            {/* The painted wordmark is wide-tracked geometric caps over a
                second gold line, not the site's editorial serif — so the
                lockup is set in Archivo and leaves Newsreader to the prose. */}
            <span className="flex flex-col leading-none">
                {/* Set in caps the name holds one line even at 375px, which
                    the old serif lockup could not — so nothing here stacks,
                    and the gold line below survives on mobile rather than
                    being hidden away at the width where the logo is doing the
                    most work. */}
                <span
                    className={cn(
                        'leading-none font-medium tracking-[0.16em] whitespace-nowrap uppercase transition-[color,font-size] duration-500 md:tracking-[0.18em]',
                        EASE,
                        condensed
                            ? 'text-[0.7rem] sm:text-[0.78rem] md:text-[0.86rem]'
                            : REST_NAME,
                        inverted ? 'text-paper' : 'text-ink',
                    )}
                >
                    Rock Entreprise
                </span>

                {/* Gold as text is only safe in the deep cut — the mark's own
                    gold tops out near 3:1 on paper. The rules either side are
                    ornament, so they can take it. */}
                <span
                    className={cn(
                        'flex items-center gap-1.5 leading-none font-medium tracking-[0.28em] whitespace-nowrap uppercase transition-[color,font-size,margin] duration-500',
                        EASE,
                        condensed
                            ? 'mt-1.5 text-[0.4625rem] sm:text-[0.5rem] md:text-[0.5375rem]'
                            : REST_LINE,
                        inverted ? 'text-gold-soft' : 'text-gold-deep',
                    )}
                >
                    <span
                        aria-hidden="true"
                        className={cn(
                            'h-px transition-[background-color,width] duration-500',
                            EASE,
                            condensed ? 'w-2.5 md:w-3' : 'w-3 md:w-4',
                            inverted ? 'bg-gold-soft/60' : 'bg-gold/60',
                        )}
                    />
                    and Partners
                    <span
                        aria-hidden="true"
                        className={cn(
                            'h-px transition-[background-color,width] duration-500',
                            EASE,
                            condensed ? 'w-2.5 md:w-3' : 'w-3 md:w-4',
                            inverted ? 'bg-gold-soft/60' : 'bg-gold/60',
                        )}
                    />
                </span>
            </span>
        </span>
    );
}
