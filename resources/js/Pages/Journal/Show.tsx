import Media from '@/Components/site/Media';
import Plate from '@/Components/site/Plate';
import Reveal from '@/Components/site/Reveal';
import SiteLayout from '@/Layouts/SiteLayout';
import { useTranslation } from '@/i18n';
import { cn } from '@/lib/utils';
import type { JournalCard } from '@/types/site';
import { Head, Link } from '@inertiajs/react';
import { motion, useScroll, useSpring } from 'motion/react';
import type { ReactNode } from 'react';

interface JournalShowProps {
    post: {
        title: string;
        slug: string;
        excerpt: string | null;
        body: string | null;
        cover_image: string | null;
        category: string | null;
        tags: string[];
        read_minutes: number | null;
        published_at: string | null;
        author: {
            name: string;
            role: string | null;
            photo: string | null;
            bio: string | null;
        } | null;
    };
    related: JournalCard[];
}

export default function JournalShow({ post, related }: JournalShowProps) {
    const { t, path, formatDate } = useTranslation();
    const { scrollYProgress } = useScroll();
    const progress = useSpring(scrollYProgress, {
        stiffness: 120,
        damping: 30,
        restDelta: 0.001,
    });

    return (
        <>
            <Head title={post.title} />

            <motion.div
                style={{ scaleX: progress }}
                className="bg-bronze fixed inset-x-0 top-0 z-110 h-0.5 origin-left"
                aria-hidden="true"
            />

            <article>
                <header className="mx-auto max-w-3xl px-6 pt-40 pb-14 text-center md:pt-48">
                    <div className="flex items-center justify-center gap-3">
                        {post.category && (
                            <span className="type-label text-bronze">
                                {post.category}
                            </span>
                        )}
                        <span className="type-micro text-mist">
                            {formatDate(post.published_at)}
                        </span>
                    </div>

                    <h1 className="font-display text-chalk mt-7 text-[clamp(2rem,5.5vw,4.5rem)] leading-[1.02] tracking-[-0.022em] text-balance">
                        {post.title}
                    </h1>

                    {post.excerpt && (
                        <p className="measure type-lead text-ash mx-auto mt-7 text-pretty">
                            {post.excerpt}
                        </p>
                    )}

                    <div className="type-micro text-mist mt-8 flex items-center justify-center gap-4">
                        {post.author && (
                            <span>
                                {post.author.name}
                                {post.author.role
                                    ? `, ${post.author.role}`
                                    : ''}
                            </span>
                        )}
                        {post.read_minutes && (
                            <>
                                <span aria-hidden="true">·</span>
                                <span className="numeric">
                                    {t('common.min_read', {
                                        count: post.read_minutes,
                                    })}
                                </span>
                            </>
                        )}
                    </div>
                </header>

                <div className="mx-auto max-w-[1400px] px-6 md:px-10">
                    <Plate
                        src={post.cover_image}
                        alt={post.title}
                        seed={post.slug}
                        priority
                        sizes="100vw"
                        parallax={0.14}
                        interactive={false}
                        /* The article's own hero — left flat, like every other
                           page's opening image. */
                        lift={false}
                        /* 16:9 across a phone is a 219px letterbox that crops
                           the photograph to a band. A 4:3 frame matches the
                           source and shows the whole picture. */
                        className="aspect-[4/3] md:aspect-[16/9]"
                    />
                </div>

                {post.body && (
                    <div className="mx-auto max-w-2xl px-6 py-16 md:py-24">
                        <div
                            className={cn(
                                'text-ash space-y-6 text-[1.0625rem] leading-[1.85] font-light tracking-[-0.006em] text-pretty',
                                '[&_a]:text-bronze [&_a]:underline [&_a]:underline-offset-4',
                                '[&_h2]:font-display [&_h2]:text-chalk [&_h2]:mt-14 [&_h2]:mb-2 [&_h2]:text-3xl [&_h2]:leading-tight [&_h2]:tracking-[-0.018em]',
                                '[&_h3]:font-display [&_h3]:text-chalk [&_h3]:mt-10 [&_h3]:text-2xl',
                                '[&_ol]:list-decimal [&_ol]:pl-6 [&_ul]:list-disc [&_ul]:pl-6',
                                '[&_blockquote]:border-bronze [&_blockquote]:font-display [&_blockquote]:text-chalk [&_blockquote]:border-l-2 [&_blockquote]:pl-6 [&_blockquote]:text-2xl [&_blockquote]:leading-snug [&_blockquote]:italic',
                                '[&_strong]:text-chalk [&_strong]:font-medium',
                                '[&_img]:w-full',
                            )}
                            dangerouslySetInnerHTML={{ __html: post.body }}
                        />

                        {post.tags.length > 0 && (
                            <ul className="border-line mt-14 flex flex-wrap gap-2 border-t pt-8">
                                {post.tags.map((tag) => (
                                    <li
                                        key={tag}
                                        className="border-line type-micro text-mist border px-3 py-1.5"
                                    >
                                        {tag}
                                    </li>
                                ))}
                            </ul>
                        )}
                    </div>
                )}

                {post.author && (
                    <section className="mx-auto max-w-2xl px-6 pb-20">
                        <div className="border-line flex items-start gap-6 border-t pt-10">
                            {post.author.photo && (
                                <div className="bg-onyx h-20 w-20 shrink-0 overflow-hidden rounded-full">
                                    <Media
                                        src={post.author.photo}
                                        alt={post.author.name}
                                        seed={post.author.name}
                                        className="h-full w-full"
                                    />
                                </div>
                            )}
                            <div>
                                <p className="type-subheading text-chalk">
                                    {post.author.name}
                                </p>
                                {post.author.role && (
                                    <p className="type-label text-bronze mt-2">
                                        {post.author.role}
                                    </p>
                                )}
                                {post.author.bio && (
                                    <p className="type-body text-ash mt-3 text-pretty">
                                        {post.author.bio}
                                    </p>
                                )}
                            </div>
                        </div>
                    </section>
                )}
            </article>

            {related.length > 0 && (
                <section className="border-line border-t">
                    <div className="mx-auto max-w-[1680px] px-6 py-20 md:px-10 md:py-28 lg:px-14">
                        <h2 className="type-label text-mist">
                            {t('journal.show.keep_reading')}
                        </h2>

                        <div className="mt-10 grid gap-10 md:grid-cols-3">
                            {related.map((item, i) => (
                                <Reveal key={item.id} delay={i * 0.08}>
                                    <Link
                                        href={path(`/news/${item.slug}`)}
                                        className="group block"
                                    >
                                        <Plate
                                            src={item.cover_image}
                                            alt={item.title}
                                            seed={item.slug}
                                            sizes="(min-width: 768px) 33vw, 100vw"
                                            parallax={0.07}
                                            className="aspect-[4/3]"
                                        />

                                        <div className="mt-4 flex items-center gap-3">
                                            {item.category && (
                                                <span className="type-label text-bronze">
                                                    {item.category}
                                                </span>
                                            )}
                                            <span className="type-micro text-mist">
                                                {formatDate(item.published_at)}
                                            </span>
                                        </div>

                                        <h3 className="type-subheading text-chalk group-hover:text-bronze mt-3 transition-colors duration-300">
                                            {item.title}
                                        </h3>
                                    </Link>
                                </Reveal>
                            ))}
                        </div>

                        <div className="mt-14 text-center">
                            <Link
                                href={path('/news')}
                                className="type-label text-mist hover:text-bronze transition-colors"
                            >
                                {t('journal.show.all_entries')}
                            </Link>
                        </div>
                    </div>
                </section>
            )}
        </>
    );
}

JournalShow.layout = (page: ReactNode) => <SiteLayout>{page}</SiteLayout>;
