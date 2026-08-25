import Plate from '@/Components/site/Plate';
import Reveal, { RevealLines } from '@/Components/site/Reveal';
import SiteLayout from '@/Layouts/SiteLayout';
import { useTranslation } from '@/i18n';
import type { JournalCard } from '@/types/site';
import { Head, Link } from '@inertiajs/react';
import { motion } from 'motion/react';
import type { ReactNode } from 'react';

interface JournalIndexProps {
    posts: JournalCard[];
}

export default function JournalIndex({ posts }: JournalIndexProps) {
    const { t, path, formatDate } = useTranslation();
    const [lead, ...rest] = posts;

    return (
        <>
            <Head title={t('nav.news')} />

            <section className="blueprint relative overflow-hidden">
                {/* The page opens on a made surface rather than on flat
                    colour: a setting-out grid fading out before it
                    reaches the type, and one wide wash carrying both
                    brand colours at once. */}
                <div
                    className="glow-brand pointer-events-none absolute inset-x-0 -top-32 h-[560px] opacity-60 blur-[90px]"
                    aria-hidden="true"
                />
                <div className="relative mx-auto max-w-[1680px] px-6 pt-40 pb-16 md:px-10 md:pt-48 md:pb-20 lg:px-14">
                    <span className="type-label numeric text-gold flex items-center gap-4">
                        <span
                            className="rule-gold h-px w-10"
                            aria-hidden="true"
                        />
                        {t('journal.index.count', { count: posts.length })}
                    </span>

                    <h1 className="type-title text-chalk mt-8">
                        <RevealLines lines={[t('journal.index.title_lead')]} />
                        <span className="-mb-[0.16em] block overflow-hidden pb-[0.16em]">
                            <motion.span
                                className="text-gold block italic"
                                initial={{ y: '110%' }}
                                animate={{ y: 0 }}
                                transition={{
                                    duration: 1.1,
                                    delay: 0.09,
                                    ease: [0.16, 1, 0.3, 1],
                                }}
                            >
                                {t('journal.index.title_accent')}
                            </motion.span>
                        </span>
                    </h1>

                    <Reveal delay={0.2}>
                        <p className="measure type-lead text-ash mt-10 text-pretty">
                            {t('journal.index.intro')}
                        </p>
                    </Reveal>
                </div>
            </section>

            {posts.length === 0 ? (
                <section className="mx-auto max-w-[1680px] px-6 pb-32 md:px-10 lg:px-14">
                    <div className="border-line-strong border border-dashed px-8 py-28 text-center">
                        <p className="type-heading text-chalk">
                            {t('journal.index.empty_title')}
                        </p>
                        <p className="type-body text-ash mt-4">
                            {t('journal.index.empty_body')}
                        </p>
                    </div>
                </section>
            ) : (
                <>
                    {/* Lead article */}
                    <section className="mx-auto max-w-[1680px] px-6 pb-20 md:px-10 lg:px-14">
                        <Reveal>
                            <Link
                                href={path(`/news/${lead.slug}`)}
                                className="group grid gap-10 lg:grid-cols-12 lg:gap-16"
                            >
                                <div className="lg:col-span-7">
                                    <Plate
                                        src={lead.cover_image}
                                        alt={lead.title}
                                        seed={lead.slug}
                                        priority
                                        sizes="(min-width: 1024px) 58vw, 100vw"
                                        parallax={0.1}
                                        className="aspect-[16/10]"
                                    />
                                </div>

                                <div className="flex flex-col justify-center lg:col-span-5">
                                    <div className="flex items-center gap-3">
                                        {lead.category && (
                                            <span className="type-label text-gold">
                                                {lead.category}
                                            </span>
                                        )}
                                        <span className="type-micro text-mist">
                                            {formatDate(lead.published_at)}
                                        </span>
                                    </div>

                                    <h2 className="type-feature text-chalk group-hover:text-gold mt-5 text-balance transition-colors duration-500">
                                        {lead.title}
                                    </h2>

                                    {lead.excerpt && (
                                        <p className="type-lead text-ash mt-5 text-pretty">
                                            {lead.excerpt}
                                        </p>
                                    )}

                                    <div className="type-micro text-mist mt-8 flex items-center gap-4">
                                        {lead.author && (
                                            <span>{lead.author.name}</span>
                                        )}
                                        {lead.read_minutes && (
                                            <>
                                                <span aria-hidden="true">
                                                    ·
                                                </span>
                                                <span className="numeric">
                                                    {t('common.min_read', {
                                                        count: lead.read_minutes,
                                                    })}
                                                </span>
                                            </>
                                        )}
                                    </div>
                                </div>
                            </Link>
                        </Reveal>
                    </section>

                    {/* The rest */}
                    {rest.length > 0 && (
                        <section className="mx-auto max-w-[1680px] px-6 pb-28 md:px-10 md:pb-36 lg:px-14">
                            <div className="border-line grid gap-x-8 gap-y-16 border-t pt-16 md:grid-cols-2 lg:grid-cols-3">
                                {rest.map((post, i) => (
                                    <Reveal
                                        key={post.id}
                                        delay={(i % 3) * 0.08}
                                    >
                                        <Link
                                            href={path(`/news/${post.slug}`)}
                                            className="group block"
                                        >
                                            <Plate
                                                src={post.cover_image}
                                                alt={post.title}
                                                seed={post.slug}
                                                sizes="(min-width: 1024px) 33vw, (min-width: 768px) 50vw, 100vw"
                                                parallax={0.07}
                                                className="aspect-[4/3]"
                                            />

                                            <div className="mt-5 flex items-center gap-3">
                                                {post.category && (
                                                    <span className="type-label text-gold">
                                                        {post.category}
                                                    </span>
                                                )}
                                                <span className="type-micro text-mist">
                                                    {formatDate(
                                                        post.published_at,
                                                    )}
                                                </span>
                                            </div>

                                            <h3 className="type-subheading text-chalk group-hover:text-gold mt-3 transition-colors duration-300">
                                                {post.title}
                                            </h3>

                                            {post.excerpt && (
                                                <p className="type-body text-ash mt-3 text-pretty">
                                                    {post.excerpt}
                                                </p>
                                            )}
                                        </Link>
                                    </Reveal>
                                ))}
                            </div>
                        </section>
                    )}
                </>
            )}
        </>
    );
}

JournalIndex.layout = (page: ReactNode) => <SiteLayout>{page}</SiteLayout>;
