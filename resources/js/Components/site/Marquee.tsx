import { cn } from '@/lib/utils';

interface MarqueeProps {
    items: string[];
    className?: string;
}

/**
 * Infinite ticker. The track holds two identical copies and translates by
 * exactly -50%, so the loop is seamless without measuring anything in JS.
 * Masked at both edges so items fade rather than clip.
 */
export default function Marquee({ items, className }: MarqueeProps) {
    if (items.length === 0) return null;

    const track = [...items, ...items];

    return (
        <div
            className={cn('relative flex overflow-hidden', className)}
            aria-hidden="true"
            style={{
                maskImage:
                    'linear-gradient(to right, transparent, black 12%, black 88%, transparent)',
                WebkitMaskImage:
                    'linear-gradient(to right, transparent, black 12%, black 88%, transparent)',
            }}
        >
            <div className="animate-marquee flex shrink-0 items-center whitespace-nowrap">
                {track.map((item, i) => (
                    <span key={i} className="flex items-center">
                        <span className="font-display text-chalk px-8 text-[clamp(1.5rem,3.4vw,3rem)] leading-none tracking-[-0.015em]">
                            {item}
                        </span>
                        <span
                            className="bg-bronze h-1.5 w-1.5 shrink-0 rotate-45"
                            aria-hidden="true"
                        />
                    </span>
                ))}
            </div>
        </div>
    );
}
