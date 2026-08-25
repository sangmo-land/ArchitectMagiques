import Media from '@/Components/site/Media';
import { cn } from '@/lib/utils';
import {
    motion,
    useReducedMotion,
    useScroll,
    useTransform,
    type MotionValue,
} from 'motion/react';
import { useRef } from 'react';

interface PlateProps {
    src?: string | null;
    alt?: string | null;
    seed?: string;
    className?: string;
    sizes?: string;
    priority?: boolean;
    /**
     * How far the image drifts inside its frame across the full scroll pass,
     * as a fraction of frame height. 0 disables the parallax.
     */
    parallax?: number;
    /** Unmask the frame as it enters the viewport. */
    reveal?: boolean;
    /** Lifts scale and saturation when the parent group is hovered. */
    interactive?: boolean;
    /**
     * Casts the plate off the page. Off for hero imagery, which is full-bleed
     * and has no paper beside it for a shadow to fall on.
     */
    lift?: boolean;
    /**
     * Horizontal drift, for frames that travel sideways rather than down —
     * the image lags its frame so the wall gains depth as it moves.
     */
    driftX?: MotionValue<string>;
}

/**
 * The site's photographic frame. Every content image goes through here so the
 * treatment is consistent: the plate stands off the page on a soft cast,
 * unmasks on entry, the photograph drifts slowly inside it as you scroll, and
 * a fine grain sits over the top so large images read as printed rather than
 * pasted in.
 *
 * The image is deliberately over-sized relative to the frame — the parallax
 * translates it, and the extra height is what stops an edge appearing.
 */
export default function Plate({
    src,
    alt,
    seed,
    className,
    sizes,
    priority = false,
    parallax = 0.1,
    reveal = true,
    interactive = true,
    lift = true,
    driftX,
}: PlateProps) {
    const ref = useRef<HTMLDivElement>(null);
    const reduced = useReducedMotion();

    const { scrollYProgress } = useScroll({
        target: ref,
        offset: ['start end', 'end start'],
    });

    const drift = parallax * 100;
    const y = useTransform(
        scrollYProgress,
        [0, 1],
        [`${-drift / 2}%`, `${drift / 2}%`],
    );

    const overscan = 1 + Math.max(parallax, 0);
    const active = !reduced && parallax > 0;

    return (
        <div
            ref={ref}
            className={cn(
                'grain bg-onyx relative overflow-hidden',
                lift && [
                    'plate-depth plate-motion duration-[620ms]',
                    // The rise is the half of the effect the eye actually
                    // reads; the shadow only explains it.
                    interactive && 'group-hover:plate-depth-lift',
                    interactive && !reduced && 'group-hover:-translate-y-1.5',
                ],
                className,
            )}
        >
            <motion.div
                className="absolute inset-0"
                initial={
                    reveal && !reduced
                        ? { clipPath: 'inset(0 0 100% 0)' }
                        : false
                }
                whileInView={
                    reveal && !reduced
                        ? { clipPath: 'inset(0 0 0% 0)' }
                        : undefined
                }
                viewport={{ once: true, margin: '-8% 0px -8% 0px' }}
                transition={{ duration: 1.15, ease: [0.16, 1, 0.3, 1] }}
            >
                <motion.div
                    className="absolute"
                    style={{
                        // Horizontal drift needs slack on the sides, vertical
                        // parallax needs it top and bottom. Either way the
                        // image is over-sized so no edge can appear.
                        ...(driftX && !reduced
                            ? { x: driftX, width: '114%', left: '-7%' }
                            : { width: '100%', left: 0 }),
                        ...(active
                            ? {
                                  y,
                                  height: `${overscan * 100}%`,
                                  top: `${-((overscan - 1) * 100) / 2}%`,
                              }
                            : { height: '100%', top: 0 }),
                    }}
                >
                    <Media
                        src={src}
                        alt={alt}
                        seed={seed}
                        sizes={sizes}
                        priority={priority}
                        className="h-full w-full"
                        imgClassName={cn(
                            'photo-grade plate-motion h-full w-full duration-[900ms]',
                            interactive &&
                                'group-hover:photo-grade-lift group-hover:scale-[1.04]',
                        )}
                    />
                </motion.div>
            </motion.div>

            {/* The grade's second half. Azure into the shadows, highlights
                left warm, on soft-light so it colours the photograph rather
                than veiling it — this is what ties a bright blue-sky exterior
                to a grey concrete interior two plates along. Sits under
                `grain`'s own layer (z-50) and over the image. */}
            <div
                className="photo-tint pointer-events-none absolute inset-0 z-20"
                aria-hidden="true"
            />
        </div>
    );
}
