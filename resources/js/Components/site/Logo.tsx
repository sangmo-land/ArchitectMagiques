import { cn } from '@/lib/utils';

/* The lockup.
 *
 * The mark is the painted artwork itself — public/images/mark.webp, cut out of
 * the supplied master with its background removed and nothing else done to it.
 * It is not traced, recoloured or simplified: brushed silver and gold are what
 * the identity *is*, and a flat two-colour redraw of a rendered metal logo is a
 * different logo. That is the whole reason the page is dark. Placed on paper
 * the silver has nothing to reflect and goes grey; placed on obsidian it does
 * what it does in the original.
 *
 * The words are set rather than cropped out of the artwork, and that is the one
 * deliberate departure. The master's own wordmark is a chrome bevel — a raster
 * effect that needs about 40px of height before the bevel resolves, and the
 * header gives it 14. Below that it is a grey smudge with a shadow. So the name
 * is Archivo caps carrying `metal-text`, which is the same bevel expressed as a
 * gradient and stays crisp at any size. It also fixes the master's wordmark,
 * which reads AND PARTNER; the studio is Rock Entreprise **and Partners**.
 *
 * The rules either side of the second line are the master's too, kept because
 * they are the most recognisable thing about the lockup after the tower.
 */

/** Intrinsic size of the shipped cut-out, for the aspect ratio and against CLS. */
export const MARK = { src: '/images/mark.webp', width: 560, height: 380 };

interface LogoMarkProps {
    className?: string;
    /**
     * Header use. The mark is the largest thing above the fold and Inertia
     * keeps it mounted across visits, so it is fetched eagerly and at high
     * priority exactly once, then never again.
     */
    priority?: boolean;
    /**
     * Sitting on a hero photograph rather than on the page. The artwork is
     * already light-on-dark so nothing inverts; it takes a shadow instead, so
     * the silver does not dissolve into a pale sky behind it.
     */
    inverted?: boolean;
}

/**
 * The studio mark on its own, without the words. Size it by height
 * (`h-8 w-auto`) and let the width follow — the drawing is about 1.47 times as
 * wide as it is tall.
 */
export function LogoMark({
    className,
    priority = false,
    inverted = false,
}: LogoMarkProps) {
    return (
        <img
            src={MARK.src}
            width={MARK.width}
            height={MARK.height}
            alt=""
            aria-hidden="true"
            draggable={false}
            decoding="async"
            loading={priority ? 'eager' : 'lazy'}
            fetchPriority={priority ? 'high' : 'auto'}
            className={cn(
                'h-7 w-auto shrink-0 object-contain select-none md:h-8',
                inverted && 'drop-shadow-[0_2px_12px_rgba(5,7,14,0.8)]',
                className,
            )}
        />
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
   is free to be large again. The artwork is about 1.47:1, so every step of
   height costs half as much again in width — which is why none of them are
   generous. */
const REST_MARK = 'h-8 sm:h-11 md:h-13 lg:h-9 xl:h-11 2xl:h-13';
const REST_NAME =
    'text-[0.66rem] sm:text-[0.86rem] md:text-[1rem] lg:text-[0.86rem] xl:text-[1rem]';
const REST_LINE =
    'mt-1.5 text-[0.45rem] sm:mt-2 sm:text-[0.5375rem] md:mt-2.5 md:text-[0.625rem] lg:mt-2 lg:text-[0.5375rem] xl:mt-2.5 xl:text-[0.625rem]';

/* Tracking is part of the width budget, not just the look. At the base
   breakpoint the lockup is fighting the locale toggle and the menu button for
   342px of a 390px screen, and 0.16em across fifteen caps is nearly 20px of
   pure air. It tightens to 0.12em there and opens back up from `sm`, where
   there is room for it again. */
const REST_TRACK =
    'tracking-[0.12em] sm:tracking-[0.16em] md:tracking-[0.18em]';

interface LogoProps {
    className?: string;
    /** Sitting over a hero photograph rather than on the page. */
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
                    ? 'gap-2 sm:gap-2.5 md:gap-3'
                    : 'gap-2 sm:gap-3.5 md:gap-4 lg:gap-3 xl:gap-4',
                className,
            )}
        >
            <LogoMark
                priority
                inverted={inverted}
                className={cn(
                    'transition-[height] duration-500',
                    EASE,
                    condensed ? 'h-6 md:h-7' : REST_MARK,
                )}
            />

            <span className="flex flex-col leading-none">
                {/* Set in caps the name holds one line even at 375px, which a
                    serif lockup could not — so nothing here stacks, and the
                    gold line below survives on mobile rather than being
                    hidden away at the width where the logo is doing the most
                    work.

                    `metal-text` paints it in the master's chrome; `animate-sheen`
                    walks the highlight across it once, as the page settles. Over
                    a photograph the gradient is dropped for flat chalk — clipping
                    a gradient to text and then asking it to hold against an
                    unknown image is a legibility bet, and there is nothing to
                    gain by taking it where the artwork is already carrying the
                    metal. */}
                <span
                    className={cn(
                        'leading-none font-medium whitespace-nowrap uppercase transition-[font-size] duration-500',
                        EASE,
                        condensed
                            ? 'text-[0.64rem] tracking-[0.12em] sm:text-[0.74rem] sm:tracking-[0.16em] md:text-[0.86rem] md:tracking-[0.18em]'
                            : cn(REST_NAME, REST_TRACK),
                        inverted
                            ? 'text-chalk [text-shadow:0_1px_10px_rgba(5,7,14,0.85)]'
                            : 'metal-text animate-sheen',
                    )}
                >
                    Rock Entreprise
                </span>

                {/* The master's second line, retyped so it reads PARTNERS, and
                    kept between its two rules. Gold is safe as text here in a
                    way the old page's gold never was — 5.4:1 on obsidian. */}
                <span
                    className={cn(
                        'flex items-center gap-1 leading-none font-medium tracking-[0.2em] whitespace-nowrap uppercase transition-[color,font-size,margin] duration-500 sm:gap-1.5 sm:tracking-[0.28em]',
                        EASE,
                        condensed
                            ? 'mt-1.5 text-[0.4625rem] sm:text-[0.5rem] md:text-[0.5375rem]'
                            : REST_LINE,
                        inverted
                            ? 'text-gold-soft [text-shadow:0_1px_10px_rgba(5,7,14,0.85)]'
                            : 'text-gold',
                    )}
                >
                    <span
                        aria-hidden="true"
                        className={cn(
                            'rule-gold h-px transition-[width] duration-500',
                            EASE,
                            condensed ? 'w-2.5 md:w-3' : 'w-3 md:w-4',
                            inverted && 'opacity-90',
                        )}
                    />
                    and Partners
                    <span
                        aria-hidden="true"
                        className={cn(
                            'rule-gold h-px transition-[width] duration-500',
                            EASE,
                            condensed ? 'w-2.5 md:w-3' : 'w-3 md:w-4',
                            inverted && 'opacity-90',
                        )}
                    />
                </span>
            </span>
        </span>
    );
}
