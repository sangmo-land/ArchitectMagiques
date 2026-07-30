import { useTranslation } from '@/i18n';
import { cn } from '@/lib/utils';

interface LogoMarkProps {
    className?: string;
    /** Colour of the aperture. Defaults to the clay accent. */
    accent?: string;
}

/**
 * The studio mark: a plot square, a gable line, and a lit aperture.
 *
 * It is drawn from the same three elements as the generated placeholder
 * artwork — frame, massing, one point of warmth — so the identity and the
 * imagery come from one vocabulary. Strokes use currentColor so the mark
 * inverts with the header over photography.
 */
export function LogoMark({
    className,
    accent = 'var(--color-clay)',
}: LogoMarkProps) {
    return (
        <svg
            viewBox="0 0 32 32"
            className={cn('h-7 w-7 shrink-0 md:h-8 md:w-8', className)}
            aria-hidden="true"
            focusable="false"
        >
            {/* Plot */}
            <rect
                x="1"
                y="1"
                width="30"
                height="30"
                fill="none"
                stroke="currentColor"
                strokeWidth="1.4"
                vectorEffect="non-scaling-stroke"
            />
            {/* Gable */}
            <path
                d="M1 21.5 L16 7 L31 21.5"
                fill="none"
                stroke="currentColor"
                strokeWidth="1.4"
                strokeLinejoin="miter"
                vectorEffect="non-scaling-stroke"
            />
            {/* Aperture */}
            <rect x="13.4" y="22.4" width="5.2" height="8.6" fill={accent} />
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
            <LogoMark
                className={inverted ? 'text-paper' : 'text-ink'}
                accent={inverted ? 'var(--color-paper)' : 'var(--color-clay)'}
            />

            <span className="flex flex-col leading-none">
                <span
                    className={cn(
                        'font-display text-[1.0625rem] leading-none tracking-[0.01em] transition-colors duration-500 md:text-[1.1875rem]',
                        inverted ? 'text-paper' : 'text-ink',
                    )}
                >
                    Architect Magiques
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
