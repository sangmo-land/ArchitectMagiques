import Reveal, { RevealLines } from '@/Components/site/Reveal';
import SiteLayout from '@/Layouts/SiteLayout';
import { useTranslation, type MessageKey } from '@/i18n';
import { Head, Link } from '@inertiajs/react';
import { motion } from 'motion/react';
import type { ReactNode } from 'react';

interface ErrorProps {
    status: number;
}

/**
 * Every handled error status renders through here, inside the ordinary site
 * shell — header, footer, language toggle and all. Someone who mistypes a URL
 * should land somewhere that still looks like the studio and offers a way on,
 * rather than on a framework default page.
 *
 * Statuses the catalog knows about get their own explanation; anything else
 * falls back to a generic one, so an unhandled status can never render a blank
 * page or a raw key.
 */
const KNOWN = ['404', '403', '419', '429', '500', '503'] as const;

type KnownStatus = (typeof KNOWN)[number];

export default function Error({ status }: ErrorProps) {
    const { t, path } = useTranslation();

    const key = KNOWN.includes(String(status) as KnownStatus)
        ? (String(status) as KnownStatus)
        : null;

    const title = t(
        key ? (`errors.${key}.title` as MessageKey) : 'errors.generic.title',
    );
    const body = t(
        key ? (`errors.${key}.body` as MessageKey) : 'errors.generic.body',
    );

    return (
        <>
            <Head title={title} />

            <section className="mx-auto flex min-h-[70svh] max-w-[1680px] flex-col justify-center px-6 pt-40 pb-24 md:px-10 md:pt-48 lg:px-14">
                <span className="type-label numeric text-mist flex items-center gap-4">
                    <span
                        className="bg-line-strong h-px w-8"
                        aria-hidden="true"
                    />
                    {t('errors.label', { status })}
                </span>

                {/* The status number is set at hero scale — on a page with
                    almost nothing else on it, the number is the image. */}
                <p
                    className="numeric font-display text-bronze/25 mt-10 text-[clamp(6rem,22vw,16rem)] leading-[0.82] tracking-[-0.03em]"
                    aria-hidden="true"
                >
                    {status}
                </p>

                <h1 className="type-title text-chalk mt-2 text-balance">
                    <RevealLines lines={[title]} />
                </h1>

                <Reveal delay={0.15}>
                    <p className="measure type-lead text-ash mt-8 text-pretty">
                        {body}
                    </p>
                </Reveal>

                <Reveal delay={0.25}>
                    <div className="mt-12 flex flex-wrap items-center gap-x-8 gap-y-4">
                        <Link
                            href={path('/')}
                            className="type-label group border-line-strong text-chalk hover:border-bronze hover:bg-bronze hover:text-obsidian inline-flex items-center gap-3 border px-7 py-4 transition-all duration-500"
                        >
                            {t('errors.back_home')}
                        </Link>

                        <Link
                            href={path('/projects')}
                            className="type-label group text-chalk inline-flex items-center gap-3"
                        >
                            {t('errors.view_work')}
                            <span className="inline-block transition-transform duration-500 ease-[cubic-bezier(0.16,1,0.3,1)] group-hover:translate-x-1.5">
                                →
                            </span>
                        </Link>

                        <Link
                            href={path('/contact')}
                            className="type-label text-mist hover:text-bronze underline-offset-4 transition-colors hover:underline"
                        >
                            {t('errors.get_in_touch')}
                        </Link>
                    </div>
                </Reveal>

                {/* A drawn horizon, echoing the placeholder artwork: the page is
                    empty of content but not empty of the studio's vocabulary. */}
                <motion.div
                    initial={{ scaleX: 0 }}
                    animate={{ scaleX: 1 }}
                    transition={{
                        duration: 1.4,
                        delay: 0.4,
                        ease: [0.16, 1, 0.3, 1],
                    }}
                    className="bg-line-strong mt-20 h-px origin-left"
                    aria-hidden="true"
                />
            </section>
        </>
    );
}

Error.layout = (page: ReactNode) => <SiteLayout>{page}</SiteLayout>;
