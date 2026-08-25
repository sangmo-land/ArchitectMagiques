import { useTranslation } from '@/i18n';
import { cn, media, seedFrom } from '@/lib/utils';
import { useState } from 'react';

interface MediaProps {
    src?: string | null;
    alt?: string | null;
    /** Generates stable placeholder artwork when there is no photograph. */
    seed?: string;
    className?: string;
    imgClassName?: string;
    /** Renders eagerly for above-the-fold imagery. */
    priority?: boolean;
    sizes?: string;
}

/**
 * Every content image on the public site goes through here, so the fallback
 * behaviour and loading strategy are decided in one place.
 */
export default function Media({
    src,
    alt,
    seed = 'architect-magiques',
    className,
    imgClassName,
    priority = false,
    sizes,
}: MediaProps) {
    const { t } = useTranslation();
    const [failed, setFailed] = useState(false);
    const url = media(src);

    if (url && !failed) {
        return (
            <div className={cn('bg-onyx overflow-hidden', className)}>
                <img
                    src={url}
                    alt={alt ?? ''}
                    sizes={sizes}
                    loading={priority ? 'eager' : 'lazy'}
                    decoding="async"
                    fetchPriority={priority ? 'high' : 'auto'}
                    // A record can outlive its file; fall back rather than
                    // showing a broken frame.
                    onError={() => setFailed(true)}
                    className={cn('h-full w-full object-cover', imgClassName)}
                />
            </div>
        );
    }

    return (
        <div
            className={cn('bg-onyx overflow-hidden', className)}
            role="img"
            aria-label={alt ?? t('common.placeholder_alt')}
        >
            <PlaceholderArtwork seed={seed} />
        </div>
    );
}

/**
 * The stand-in for a record whose photograph is missing: a skyline at dusk,
 * drawn from the record's own slug so it is stable rather than reshuffling on
 * every render.
 *
 * It used to be a pale drafting sheet — a light sky, grey massing and a warm
 * window — which was right on a near-white page and is a hole burned in a dark
 * one. Inverted, the same drawing becomes a much better fit for the brand than
 * it was: silhouettes against a dusk sky with the windows lit in gold is a
 * building under load, which is what the studio does, and the lit windows are
 * the same gold as the swoosh in the mark.
 *
 * Drawn with positioned elements rather than a scaled SVG viewBox, so the
 * drafting grid stays a fixed 44px in a thumbnail and in a full-bleed hero.
 */
function PlaceholderArtwork({ seed }: { seed: string }) {
    const a = seedFrom(seed);
    const b = seedFrom(`${seed}::b`);
    const c = seedFrom(`${seed}::c`);

    /* Four steps of night, all warmer and lighter than the page itself so the
       massing separates from the sky *and* from the surface behind it. They
       are spread widely rather than clustered: adjacent blocks that differ by
       two or three points merge into one silhouette, which is a smear where a
       skyline was intended. */
    const tints = ['#3a4d6b', '#202c48', '#2c3c5c', '#18223a'];

    const masses = [
        {
            left: 4 + a * 12,
            width: 22 + b * 12,
            height: 54 + c * 28,
            tint: tints[Math.floor(a * 4) % 4],
        },
        {
            left: 28 + b * 14,
            width: 26 + c * 12,
            height: 68 + a * 22,
            tint: tints[Math.floor(b * 4) % 4],
        },
        {
            left: 56 + c * 10,
            width: 20 + a * 14,
            height: 46 + b * 32,
            tint: tints[Math.floor(c * 4) % 4],
        },
        ...(a > 0.5
            ? [
                  {
                      left: 76 + b * 8,
                      width: 16 + c * 10,
                      height: 36 + a * 26,
                      tint: tints[Math.floor(b * 3) % 4],
                  },
              ]
            : []),
    ];

    /* Lit windows. Each one is placed *inside* a mass rather than anywhere in
       the frame — three per block, indexed off the same seeds — because a lit
       rectangle floating in the sky beside a building does not read as an
       abstraction, it reads as a bug. Dimmer toward the back of each run, so
       the scatter has depth instead of being one stencil repeated. */
    const windows = masses.flatMap((m, mi) =>
        Array.from({ length: 3 }, (_, k) => {
            const j = mi * 3 + k;
            const w = 1.4 + b * 1.2;
            const h = 2.6 + c * 2.4;
            // Inset far enough that a window never breaks the block's edge.
            const inset = 0.18;

            return {
                left:
                    m.left +
                    m.width * inset +
                    ((a * 90 + j * 31) % (m.width * (1 - 2 * inset) - w)),
                bottom:
                    12 + ((c * 50 + j * 19) % Math.max(m.height - h - 6, 8)),
                width: w,
                height: h,
                opacity: 0.5 + ((j * 7) % 5) * 0.12,
            };
        }),
    );

    return (
        <div
            className="relative h-full w-full overflow-hidden"
            style={{
                background:
                    'linear-gradient(175deg, #1d2a40 0%, #141c2b 58%, #0a0e17 100%)',
            }}
        >
            <div
                className="absolute inset-0"
                style={{
                    backgroundImage:
                        'linear-gradient(to right, rgba(91,143,199,0.09) 1px, transparent 1px), linear-gradient(to bottom, rgba(91,143,199,0.09) 1px, transparent 1px)',
                    backgroundSize: '44px 44px',
                }}
            />

            {masses.map((m, i) => (
                <div
                    key={i}
                    className="absolute bottom-[10%]"
                    style={{
                        left: `${m.left}%`,
                        width: `${m.width}%`,
                        height: `${m.height}%`,
                        backgroundColor: m.tint,
                    }}
                />
            ))}

            {windows.map((w, i) => (
                <div
                    key={i}
                    className="bg-gold absolute"
                    style={{
                        left: `${w.left}%`,
                        bottom: `${w.bottom}%`,
                        width: `${w.width}%`,
                        height: `${w.height}%`,
                        opacity: w.opacity,
                    }}
                />
            ))}

            {/* The ground line the massing stands on. */}
            <div className="bg-chalk/10 absolute inset-x-0 bottom-[10%] h-px" />
        </div>
    );
}
