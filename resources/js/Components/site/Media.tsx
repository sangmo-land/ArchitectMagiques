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
            <div className={cn('bg-bone overflow-hidden', className)}>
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
            className={cn('bg-bone overflow-hidden', className)}
            role="img"
            aria-label={alt ?? t('common.placeholder_alt')}
        >
            <PlaceholderArtwork seed={seed} />
        </div>
    );
}

/**
 * Drawn with positioned elements rather than a scaled SVG viewBox, so the
 * drafting grid stays a fixed 44px in a thumbnail and in a full-bleed hero.
 */
function PlaceholderArtwork({ seed }: { seed: string }) {
    const a = seedFrom(seed);
    const b = seedFrom(`${seed}::b`);
    const c = seedFrom(`${seed}::c`);

    const tints = ['#c9c6bf', '#b3afa7', '#d8d5ce', '#a3a099'];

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

    return (
        <div
            className="relative h-full w-full overflow-hidden"
            style={{
                background:
                    'linear-gradient(175deg, #f3f2ef 0%, #e8e6e1 62%, #dedbd4 100%)',
            }}
        >
            <div
                className="absolute inset-0"
                style={{
                    backgroundImage:
                        'linear-gradient(to right, rgba(18,18,20,0.05) 1px, transparent 1px), linear-gradient(to bottom, rgba(18,18,20,0.05) 1px, transparent 1px)',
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

            {/* A single lit aperture — the one point of warmth, and the same
                gold as the window in the studio mark */}
            <div
                className="bg-gold absolute"
                style={{
                    left: `${34 + b * 34}%`,
                    bottom: `${16 + c * 16}%`,
                    width: `${3 + a * 2.5}%`,
                    height: `${7 + c * 6}%`,
                    opacity: 0.9,
                }}
            />

            <div className="bg-ink/15 absolute inset-x-0 bottom-[10%] h-px" />
        </div>
    );
}
