import { useTranslation } from '@/i18n';
import { cn } from '@/lib/utils';

/* The mark is drawn once, here, and mirrored in public/favicon.svg — the two
   have to stay in step, so the path data below is the copy of record.

   Geometry: a gold gable (the A of Architectes, read as a roof) with a
   four-pane window in its counter, locked to two royal peaks (the M). The
   gable overlaps the first peak, exactly as in the painted sign. */
const GABLE = 'M13 3 L24.5 30 L18.5 30 L13 16.4 L7.5 30 L1.5 30 Z';
const PEAK_LEFT = 'M27.5 5.5 L36 30 L31.6 30 L27.5 17.5 L23.4 30 L19 30 Z';
const PEAK_RIGHT = 'M39.5 12 L46.5 30 L42.6 30 L39.5 20 L36.4 30 L32.5 30 Z';

/** Four panes with the surface showing through as mullions. */
const PANES = [
    [11.2, 22.2],
    [13.3, 22.2],
    [11.2, 24.3],
    [13.3, 24.3],
] as const;

interface LogoMarkProps {
    className?: string;
    /**
     * Lighter cuts of both brand colours, for the mark sitting on a hero
     * photograph or on the footer's pitch. The hairline that separates the
     * gable from the peaks flips with them: it has to read as *not* the
     * surface behind, whichever surface that is.
     */
    inverted?: boolean;
}

/**
 * The studio mark. Unlike the rest of the site it does not take currentColor
 * — gold and royal *are* the identity, and a monochrome cut of a two-colour
 * logo is a different logo. It scales from its viewBox, so size it by height
 * (`h-8 w-auto`) and let the width follow.
 */
export function LogoMark({ className, inverted = false }: LogoMarkProps) {
    const gold = inverted ? 'var(--color-gold-soft)' : 'var(--color-gold)';
    const royal = inverted ? 'var(--color-royal-soft)' : 'var(--color-royal)';
    const seam = inverted ? 'var(--color-pitch)' : 'var(--color-paper)';

    return (
        <svg
            viewBox="0 0 48 32"
            className={cn('h-7 w-auto shrink-0 md:h-8', className)}
            aria-hidden="true"
            focusable="false"
        >
            {/* Peaks first: the gable is painted over them. */}
            <path d={PEAK_LEFT} fill={royal} />
            <path d={PEAK_RIGHT} fill={royal} />

            <path
                d={GABLE}
                fill={gold}
                stroke={seam}
                strokeWidth="1"
                strokeLinejoin="miter"
            />

            {PANES.map(([x, y]) => (
                <rect
                    key={`${x}-${y}`}
                    x={x}
                    y={y}
                    width="1.7"
                    height="1.7"
                    fill={gold}
                />
            ))}
        </svg>
    );
}

interface LogoProps {
    className?: string;
    /** Light treatment for use over a hero photograph. */
    inverted?: boolean;
}

export default function Logo({ className, inverted = false }: LogoProps) {
    const { t } = useTranslation();

    return (
        <span className={cn('flex items-center gap-3', className)}>
            <LogoMark inverted={inverted} />

            <span className="flex flex-col leading-none">
                {/* The painted wordmark is gold; on paper it would sit at
                    2:1, so the name is set in ink and the gold stays in the
                    mark beside it. */}
                <span
                    className={cn(
                        'font-display text-[1.0625rem] leading-[1.12] tracking-[0.01em] transition-colors duration-500 sm:leading-none md:text-[1.1875rem]',
                        inverted ? 'text-paper' : 'text-ink',
                    )}
                >
                    {/* The name is one line too long for a 375px header, and
                        letting it wrap on its own gives three ragged lines and
                        a header half again as tall. It breaks after
                        "Entreprise" until there is room for the full line. */}
                    <span className="block whitespace-nowrap sm:inline">
                        Rock Entreprise
                    </span>{' '}
                    <span className="block whitespace-nowrap sm:inline">
                        and Partners
                    </span>
                </span>
                <span
                    className={cn(
                        'mt-1 hidden text-[0.5625rem] leading-none font-medium tracking-[0.22em] uppercase transition-colors duration-500 sm:block',
                        inverted ? 'text-paper/60' : 'text-mist',
                    )}
                >
                    {t('logo.descriptor')}
                </span>
            </span>
        </span>
    );
}
