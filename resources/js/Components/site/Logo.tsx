import { cn } from '@/lib/utils';

/* The mark is drawn once, here, and mirrored in public/favicon.svg — the two
   have to stay in step, so the geometry below is the copy of record.

   Traced from the painted logo: a tower of floor slabs fanning open like pages
   from a binding, a gold spine down its left edge, and a gold swoosh leaving
   the foot of that spine and climbing across the base. The painted original
   renders the slabs in brushed silver; silver is a light, not a colour, and on
   paper it has nothing to reflect — so the slabs are set in graphite here and
   in paper over dark, which is what the metal is actually doing in the
   original. The gold stays gold.

   The handshake roundel and the fanned page edges under the swoosh are
   deliberately not here. Both are finer than a 32px tab can hold, and a mark
   that only works above 100px is not a mark. */

const round = (n: number) => Math.round(n * 100) / 100;

/**
 * The slab stack, generated rather than drawn, so the tab cut can use fewer and
 * thicker floors without becoming a different building: `t0` and `span` fix the
 * silhouette, and only the number of floors inside it changes.
 *
 * @param floors how many slabs to stack
 * @param fill   how much of each floor's pitch is slab rather than gap
 */
export function buildSlabs(floors: number, fill = 0.66): string[] {
    const t0 = 2.9;
    const span = 16.6;

    return Array.from({ length: floors }, (_, i) => {
        const u = i / (floors - 1);

        const a = 7.6 + 2.2 * u; // left end, stacked against the spine
        // The fan opens quickly and then eases, so the outer edge is a curve
        // rather than a wedge — and so the lowest floor does not overshoot the
        // swoosh that crosses in front of it and hang there orphaned.
        const b = 21.2 + 5.4 * Math.sin((u * Math.PI) / 2);
        const t = t0 + span * u;
        const d = 2.3 - 1.1 * u; // how far the right end drops below the left
        const h = (span / (floors - 1)) * fill;

        // The control point sits far right and near the starting height, so
        // each band runs flat out of the spine and plunges only as it reaches
        // the outer edge.
        const cx = a + 0.66 * (b - a);
        const cy = t + 0.06 * d;

        return (
            `M${round(a)} ${round(t)}` +
            `Q${round(cx)} ${round(cy)} ${round(b)} ${round(t + d)}` +
            `L${round(b)} ${round(t + d + h)}` +
            `Q${round(cx)} ${round(cy + h)} ${round(a)} ${round(t + h)}` +
            'Z'
        );
    });
}

/** A blade down the left edge, mitred at the top. Its foot runs under the
    swoosh, which is painted over it, so the two read as one stroke. */
export const SPINE = 'M4.2 5.4 L6.9 3.9 L6.9 24.6 L4.2 25.6 Z';

/** The swoosh leaves the foot of the spine low on the left and climbs across
    the tower's base to a point on the right. The climb is the whole shape:
    drawn as a symmetric dip it closes into a bowl with the spine, and the mark
    stops being a building and starts being a letter U. */
export const SWOOSH =
    'M4 25.5 C7.4 29.5 13.2 29.9 19 27.6 C23.6 25.8 27.2 22.9 29.8 19.6 ' +
    'L28.6 19.2 C26 22.2 22.7 24.7 18.5 26.3 C13.2 28.3 8 27.7 5.5 24.4 Z';

/** Cropped to the drawing, not to round numbers, so the mark optically centres
    against whatever it is set beside. */
export const VIEW_BOX = '3 3 28 28';

const SLABS = buildSlabs(8);

interface LogoMarkProps {
    className?: string;
    /**
     * Lighter cuts of both brand colours, for the mark sitting on a hero
     * photograph or on the footer's pitch. The slabs carry the surface's own
     * colour rather than a fixed grey: they have to read as *not* the surface
     * behind, whichever surface that is.
     */
    inverted?: boolean;
}

/**
 * The studio mark. Unlike the rest of the site it does not take currentColor
 * — gold and the metal of the tower *are* the identity, and a monochrome cut
 * of a two-colour logo is a different logo. It scales from its viewBox, so
 * size it by height (`h-8 w-auto`) and let the width follow.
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
            <path d={SPINE} fill={gold} />

            {SLABS.map((d) => (
                <path key={d} d={d} fill={metal} />
            ))}

            {/* Painted last: the swoosh passes in front of the tower's base. */}
            <path d={SWOOSH} fill={gold} />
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
   content width to do it in. Measured there, the big lockup needs about 275px
   and only ~224px is going spare — enough to push the nav off centre and wrap
   a label onto two lines. Below `lg` the nav is hidden entirely, so the mark is
   free to be large again. */
const REST_MARK = 'h-12 md:h-16 lg:h-10 xl:h-14 2xl:h-16';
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
                    condensed ? 'h-7 md:h-8' : REST_MARK,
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
