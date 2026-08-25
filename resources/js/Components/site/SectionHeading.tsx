import Reveal from '@/Components/site/Reveal';
import { cn } from '@/lib/utils';
import { Link } from '@inertiajs/react';
import type { ReactNode } from 'react';

interface SectionHeadingProps {
    label?: string;
    title: ReactNode;
    intro?: ReactNode;
    action?: ReactNode;
    className?: string;
}

export default function SectionHeading({
    label,
    title,
    intro,
    action,
    className,
}: SectionHeadingProps) {
    return (
        <div
            className={cn(
                'flex flex-col gap-8 md:flex-row md:items-end md:justify-between',
                className,
            )}
        >
            <div className="max-w-3xl">
                {label && (
                    <Reveal>
                        <span className="type-label text-mist flex items-center gap-4">
                            <span
                                className="bg-line-strong h-px w-8"
                                aria-hidden="true"
                            />
                            {label}
                        </span>
                    </Reveal>
                )}

                <Reveal delay={0.06}>
                    <h2 className="type-heading text-chalk mt-6 text-balance">
                        {title}
                    </h2>
                </Reveal>

                {intro && (
                    <Reveal delay={0.12}>
                        <div className="measure type-lead text-ash mt-6 text-pretty">
                            {intro}
                        </div>
                    </Reveal>
                )}
            </div>

            {action && (
                <Reveal delay={0.18} className="shrink-0">
                    {action}
                </Reveal>
            )}
        </div>
    );
}

/** The site's standard "more of this" link. */
export function ArrowLink({
    href,
    children,
}: {
    href: string;
    children: ReactNode;
}) {
    return (
        <Link
            href={href}
            className="group type-label border-line-strong text-chalk hover:border-bronze inline-flex items-center gap-3 border-b pb-2 transition-colors duration-300"
        >
            {children}
            <span className="inline-block transition-transform duration-500 ease-[cubic-bezier(0.16,1,0.3,1)] group-hover:translate-x-1.5">
                →
            </span>
        </Link>
    );
}
