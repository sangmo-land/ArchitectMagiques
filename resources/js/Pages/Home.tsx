import FeaturedWork from '@/Components/site/FeaturedWork';
import Marquee from '@/Components/site/Marquee';
import Media from '@/Components/site/Media';
import Plate from '@/Components/site/Plate';
import Reveal, { RevealLines } from '@/Components/site/Reveal';
import SectionHeading, { ArrowLink } from '@/Components/site/SectionHeading';
import SiteLayout from '@/Layouts/SiteLayout';
import { useTranslation } from '@/i18n';
import { useMediaQuery } from '@/lib/useMediaQuery';
import { pad } from '@/lib/utils';
import type {
    AwardEntry,
    JournalCard,
    ProjectCard as ProjectCardType,
    Service,
    SharedProps,
    Stat,
    TestimonialEntry,
} from '@/types/site';
import { Head, Link, usePage } from '@inertiajs/react';
import { motion, useScroll, useTransform } from 'motion/react';
import { useRef, type ReactNode } from 'react';

interface HomeProps {
    featured: ProjectCardType[];
    recent: ProjectCardType[];
    services: Service[];
    awards: AwardEntry[];
    testimonials: TestimonialEntry[];
    journal: JournalCard[];
    studio: {
        manifesto: string | null;
        stats: Stat[];
        founded_year: string | null;
    };
}

export default function Home({
    featured,
    recent,
    services,
    awards,
    testimonials,
    journal,
    studio,
}: HomeProps) {
    const { settings } = usePage<SharedProps>().props;
    const { t, path, formatDate } = useTranslation();
    const heroRef = useRef<HTMLElement>(null);

    const { scrollYProgress } = useScroll({
        target: heroRef,
        offset: ['start start', 'end start'],
    });

    // Parallax needs the image to overscan its frame, and that overscan is
    // pure crop: on a portrait phone a landscape photograph is already cut to
    // a narrow slice, and 20% more zoom on top of it costs both the
    // composition and the sharpness. Wide screens keep the drift.
    const parallax = useMediaQuery('(min-width: 768px)');

    const heroY = useTransform(
        scrollYProgress,
        [0, 1],
        ['0%', parallax ? '22%' : '0%'],
    );
    const heroFade = useTransform(scrollYProgress, [0, 0.75], [1, 0]);

    const lead = featured[0] ?? recent[0] ?? null;
    const gallery = featured.length > 0 ? featured : recent;
    const typologies = Array.from(
        new Set(
            [...featured, ...recent]
                .map((p) => p.typology)
                .filter((t): t is string => Boolean(t)),
        ),
    );

    return (
        <>
            <Head title={t('home.seo_title')} />

            {/* ===============================================================
                Hero
            =============================================================== */}
            <section
                ref={heroRef}
                className="grain relative h-[82svh] min-h-[560px] overflow-hidden md:h-[100svh] md:min-h-[620px]"
            >
                <motion.div
                    style={{ y: heroY }}
                    className="absolute inset-0 md:-top-[10%] md:h-[120%]"
                >
                    <Media
                        src={lead?.hero_image ?? lead?.cover_image}
                        alt={
                            lead
                                ? `${lead.title} — ${settings.studio_name}`
                                : t('common.placeholder_alt')
                        }
                        seed={lead?.slug ?? 'hero'}
                        priority
                        sizes="100vw"
                        className="h-full w-full"
                        // The phone gets its own cut of the drift: it opens at
                        // the widest the frame allows and settles in by 7%,
                        // where the desktop's takes 12% it cannot afford.
                        imgClassName="animate-ken-burns-fit md:animate-ken-burns"
                    />
                </motion.div>

                <div className="scrim pointer-events-none absolute inset-0" />

                <motion.div
                    style={{ opacity: heroFade }}
                    className="relative z-10 mx-auto flex h-full max-w-[1680px] flex-col justify-end px-6 pb-14 md:px-10 md:pb-20 lg:px-14"
                >
                    <h1 className="type-hero text-chalk">
                        <RevealLines
                            lines={[
                                t('home.hero_line_one'),
                                t('home.hero_line_two'),
                            ]}
                            delay={0.15}
                        />
                        <span className="-mb-[0.16em] block overflow-hidden pb-[0.16em]">
                            <motion.span
                                className="text-chalk/80 block italic"
                                initial={{ y: '110%' }}
                                animate={{ y: 0 }}
                                transition={{
                                    duration: 1.1,
                                    delay: 0.33,
                                    ease: [0.16, 1, 0.3, 1],
                                }}
                            >
                                {t('home.hero_accent')}
                            </motion.span>
                        </span>
                    </h1>

                    <motion.div
                        initial={{ opacity: 0, y: 24 }}
                        animate={{ opacity: 1, y: 0 }}
                        transition={{
                            duration: 0.9,
                            delay: 0.62,
                            ease: [0.16, 1, 0.3, 1],
                        }}
                        className="border-chalk/20 mt-12 flex flex-col gap-8 border-t pt-8 md:flex-row md:items-end md:justify-between"
                    >
                        <p className="measure-tight type-lead text-chalk/80 text-pretty">
                            {settings.tagline ?? t('home.tagline_fallback')}
                        </p>

                        {/* The hero's single call to action. It carries the
                            whole invitation on its own, so it is sized and
                            weighted to be the one thing the eye lands on after
                            the headline. */}
                        <Link
                            href={path('/projects')}
                            className="group type-label text-chalk border-chalk/40 hover:border-bronze relative inline-flex shrink-0 items-center gap-4 overflow-hidden border px-9 py-5 whitespace-nowrap transition-colors duration-500"
                        >
                            {/* Fill wipes up from the base rather than
                                cross-fading — the same mechanism the header's
                                enquire button uses, so the site has one
                                vocabulary for a button that fills. Bronze, not
                                chalk: on a dark page a white fill is the
                                loudest thing on the screen, and this button is
                                already sitting on a photograph. */}
                            <span
                                className="bg-bronze absolute inset-0 origin-bottom scale-y-0 transition-transform duration-500 ease-[cubic-bezier(0.16,1,0.3,1)] group-hover:scale-y-100"
                                aria-hidden="true"
                            />

                            {/* The lozenge is the swoosh reduced to a dot. It
                                inverts with the wipe rather than holding, since
                                bronze on bronze is nothing — and inverting is
                                what keeps a fixed point in the middle of a
                                button where everything else has changed. */}
                            <span
                                className="bg-bronze group-hover:bg-obsidian relative h-1.5 w-1.5 shrink-0 transition-[background-color,transform] duration-500 ease-[cubic-bezier(0.16,1,0.3,1)] group-hover:scale-150"
                                aria-hidden="true"
                            />

                            <span className="group-hover:text-obsidian relative transition-colors duration-500">
                                {t('home.projects')}
                            </span>

                            <span
                                className="group-hover:text-obsidian relative inline-block transition-[transform,color] duration-500 ease-[cubic-bezier(0.16,1,0.3,1)] group-hover:translate-x-1.5"
                                aria-hidden="true"
                            >
                                →
                            </span>
                        </Link>
                    </motion.div>
                </motion.div>

                {lead && (
                    <div className="absolute top-1/2 right-4 z-10 hidden -translate-y-1/2 rotate-90 lg:block">
                        <span className="type-label numeric text-chalk/55">
                            {lead.title}
                            {lead.year ? ` · ${lead.year}` : ''}
                        </span>
                    </div>
                )}
            </section>

            {/* ===============================================================
                Manifesto
            =============================================================== */}
            <section className="mx-auto max-w-[1680px] px-6 py-24 md:px-10 md:py-36 lg:px-14">
                <div className="grid gap-12 lg:grid-cols-12">
                    <div className="lg:col-span-3">
                        <Reveal>
                            <span className="type-label text-mist flex items-center gap-4">
                                <span
                                    className="bg-line-strong h-px w-8"
                                    aria-hidden="true"
                                />
                                {studio.founded_year
                                    ? t('home.since', {
                                          year: studio.founded_year,
                                      })
                                    : t('home.the_studio')}
                            </span>
                        </Reveal>
                    </div>

                    <div className="lg:col-span-9">
                        <Reveal>
                            <p className="type-statement text-chalk text-balance">
                                {studio.manifesto ??
                                    t('home.manifesto_fallback')}
                            </p>
                        </Reveal>

                        <Reveal delay={0.1}>
                            <div className="mt-10">
                                <ArrowLink href={path('/about')}>
                                    {t('home.about_studio')}
                                </ArrowLink>
                            </div>
                        </Reveal>
                    </div>
                </div>

                {studio.stats.length > 0 && (
                    <div className="border-line bg-line mt-24 grid gap-px border-y sm:grid-cols-2 lg:grid-cols-4">
                        {studio.stats.map((stat, i) => (
                            <Reveal
                                key={i}
                                delay={i * 0.07}
                                className="bg-obsidian px-2 py-12"
                            >
                                <span className="numeric font-display text-chalk block text-[clamp(2.75rem,5vw,4.5rem)] leading-none tracking-[-0.02em]">
                                    {stat.value}
                                </span>
                                <span className="type-label text-mist mt-5 block">
                                    {stat.label}
                                </span>
                            </Reveal>
                        ))}
                    </div>
                )}
            </section>

            {/* ===============================================================
                Selected work — a horizontal wall, drag or step through
            =============================================================== */}
            {gallery.length > 0 && (
                <section className="border-line bg-onyx border-t py-24 md:py-32">
                    <div className="mx-auto max-w-[1680px] px-6 md:px-10 lg:px-14">
                        <SectionHeading
                            label={t('home.selected_work')}
                            title={
                                <>
                                    {t('home.work_title_lead')}{' '}
                                    <span className="italic">
                                        {t('home.work_title_accent')}
                                    </span>
                                </>
                            }
                            action={
                                <ArrowLink href={path('/projects')}>
                                    {t('home.all_projects')}
                                </ArrowLink>
                            }
                        />
                    </div>

                    <div className="mt-16 md:mt-20">
                        <FeaturedWork projects={gallery} />
                    </div>
                </section>
            )}

            {/* ===============================================================
                Typology marquee
            =============================================================== */}
            {typologies.length > 2 && (
                <section className="border-line border-y py-12">
                    <Marquee items={typologies} />
                </section>
            )}

            {/* ===============================================================
                Services
            =============================================================== */}
            {services.length > 0 && (
                <section className="mx-auto max-w-[1680px] px-6 py-24 md:px-10 md:py-36 lg:px-14">
                    <SectionHeading
                        label={t('home.what_we_do')}
                        title={t('home.services_title')}
                        intro={t('home.services_intro')}
                        action={
                            <ArrowLink href={path('/services')}>
                                {t('home.all_services')}
                            </ArrowLink>
                        }
                    />

                    <ul className="border-line mt-16 border-t">
                        {services.map((service, i) => (
                            <Reveal as="li" key={service.id} delay={i * 0.05}>
                                <Link
                                    href={path('/services')}
                                    className="group border-line hover:bg-onyx grid items-baseline gap-4 border-b py-8 transition-colors duration-500 md:grid-cols-12 md:gap-8 md:py-10"
                                >
                                    <span className="type-label numeric text-bronze md:col-span-1">
                                        {service.number ?? pad(i + 1)}
                                    </span>

                                    <h3 className="type-subheading text-chalk md:col-span-4">
                                        {service.title}
                                    </h3>

                                    <p className="type-body text-ash text-pretty md:col-span-6">
                                        {service.summary}
                                    </p>

                                    <span className="text-mist group-hover:text-chalk hidden justify-self-end transition-all duration-500 ease-[cubic-bezier(0.16,1,0.3,1)] group-hover:translate-x-1.5 md:col-span-1 md:block">
                                        →
                                    </span>
                                </Link>
                            </Reveal>
                        ))}
                    </ul>
                </section>
            )}

            {/* ===============================================================
                Testimonial + awards
            =============================================================== */}
            {(testimonials.length > 0 || awards.length > 0) && (
                <section className="border-line bg-onyx border-y py-24 md:py-36">
                    <div className="mx-auto max-w-[1680px] px-6 md:px-10 lg:px-14">
                        <div className="grid gap-20 lg:grid-cols-12">
                            {testimonials.length > 0 && (
                                <div className="lg:col-span-7">
                                    <Reveal>
                                        <span className="type-label text-mist">
                                            {t('home.in_their_words')}
                                        </span>
                                    </Reveal>
                                    <Reveal delay={0.08}>
                                        <blockquote className="mt-8">
                                            <p className="type-statement text-chalk text-balance">
                                                “{testimonials[0].quote}”
                                            </p>
                                            <footer className="type-micro text-mist mt-8">
                                                <span className="text-chalk">
                                                    {testimonials[0].author}
                                                </span>
                                                {testimonials[0].author_role &&
                                                    `, ${testimonials[0].author_role}`}
                                                {testimonials[0]
                                                    .author_company &&
                                                    ` · ${testimonials[0].author_company}`}
                                            </footer>
                                        </blockquote>
                                    </Reveal>
                                </div>
                            )}

                            {awards.length > 0 && (
                                <div className="lg:col-span-5">
                                    <Reveal>
                                        <span className="type-label text-mist">
                                            {t('home.recognition')}
                                        </span>
                                    </Reveal>

                                    <ul className="border-line mt-8 border-t">
                                        {awards.map((award, i) => (
                                            <Reveal
                                                as="li"
                                                key={i}
                                                delay={i * 0.04}
                                            >
                                                <div className="border-line flex items-baseline justify-between gap-6 border-b py-4">
                                                    <div>
                                                        <p className="type-body text-chalk">
                                                            {award.title}
                                                        </p>
                                                        {award.organisation && (
                                                            <p className="type-micro text-mist mt-1">
                                                                {
                                                                    award.organisation
                                                                }
                                                                {award.result
                                                                    ? ` · ${award.result}`
                                                                    : ''}
                                                            </p>
                                                        )}
                                                    </div>
                                                    <span className="type-label numeric text-mist shrink-0">
                                                        {award.year}
                                                    </span>
                                                </div>
                                            </Reveal>
                                        ))}
                                    </ul>
                                </div>
                            )}
                        </div>
                    </div>
                </section>
            )}

            {/* ===============================================================
                Journal
            =============================================================== */}
            {journal.length > 0 && (
                <section className="mx-auto max-w-[1680px] px-6 py-24 md:px-10 md:py-36 lg:px-14">
                    <SectionHeading
                        label={t('home.journal_label')}
                        title={t('home.journal_title')}
                        action={
                            <ArrowLink href={path('/news')}>
                                {t('home.read_journal')}
                            </ArrowLink>
                        }
                    />

                    <div className="mt-16 grid gap-10 md:grid-cols-3">
                        {journal.map((post, i) => (
                            <Reveal key={post.id} delay={i * 0.08}>
                                <Link
                                    href={path(`/news/${post.slug}`)}
                                    className="group block"
                                >
                                    <Plate
                                        src={post.cover_image}
                                        alt={post.title}
                                        seed={post.slug}
                                        sizes="(min-width: 768px) 33vw, 100vw"
                                        parallax={0.07}
                                        className="aspect-[4/3]"
                                    />

                                    <div className="mt-5 flex items-center gap-3">
                                        {post.category && (
                                            <span className="type-label text-bronze">
                                                {post.category}
                                            </span>
                                        )}
                                        <span className="type-micro text-mist">
                                            {formatDate(post.published_at)}
                                        </span>
                                    </div>

                                    <h3 className="type-subheading text-chalk mt-3">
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
    );
}

Home.layout = (page: ReactNode) => <SiteLayout heroImage>{page}</SiteLayout>;
