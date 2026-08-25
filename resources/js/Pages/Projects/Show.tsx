import Lightbox from '@/Components/site/Lightbox';
import Media from '@/Components/site/Media';
import Plate from '@/Components/site/Plate';
import Reveal, { RevealLines } from '@/Components/site/Reveal';
import SiteLayout from '@/Layouts/SiteLayout';
import { useTranslation } from '@/i18n';
import { useMediaQuery } from '@/lib/useMediaQuery';
import { cn } from '@/lib/utils';
import type { Project, ProjectImage } from '@/types/site';
import { Head, Link } from '@inertiajs/react';
import { motion, useScroll, useTransform } from 'motion/react';
import { useRef, useState, type ReactNode } from 'react';

interface ProjectShowProps {
    project: Project;
    prev: { title: string; slug: string; cover_image: string | null } | null;
    next: { title: string; slug: string; cover_image: string | null } | null;
}

const LAYOUT_SPAN: Record<ProjectImage['layout'], string> = {
    full: 'col-span-12',
    half: 'col-span-12 md:col-span-6',
    third: 'col-span-12 md:col-span-5',
    tall: 'col-span-12 md:col-span-7',
};

const LAYOUT_ASPECT: Record<ProjectImage['layout'], string> = {
    full: 'aspect-[16/9]',
    half: 'aspect-[4/3]',
    third: 'aspect-[3/4]',
    tall: 'aspect-[4/5]',
};

export default function ProjectShow({ project, prev, next }: ProjectShowProps) {
    const { t, path, formatNumber } = useTranslation();
    const heroRef = useRef<HTMLDivElement>(null);
    const { scrollYProgress } = useScroll({
        target: heroRef,
        offset: ['start start', 'end start'],
    });
    // Which gallery image the viewer is showing, or null when it is closed.
    const [viewing, setViewing] = useState<number | null>(null);

    // See Home: the parallax overscan is pure crop, and a portrait phone has
    // none to spare on a landscape photograph.
    const parallax = useMediaQuery('(min-width: 768px)');

    const heroY = useTransform(
        scrollYProgress,
        [0, 1],
        ['0%', parallax ? '25%' : '0%'],
    );

    // Fact-sheet labels are ours to translate; the values are the studio's
    // content and appear as entered. `facts` rows are author-supplied
    // label/value pairs, so they pass through untouched.
    const factRows = [
        project.client && {
            label: t('projects.show.fact_client'),
            value: project.client,
        },
        project.category && {
            label: t('projects.show.fact_type'),
            value: project.category.name,
        },
        project.typology && {
            label: t('projects.show.fact_typology'),
            value: project.typology,
        },
        (project.city || project.country) && {
            label: t('projects.show.fact_location'),
            value: [project.location, project.city, project.country]
                .filter(Boolean)
                .join(', '),
        },
        project.year && {
            label: t('projects.show.fact_year'),
            value: String(project.year),
        },
        project.area_sqm && {
            label: t('projects.show.fact_area'),
            value: `${formatNumber(project.area_sqm)} m²`,
        },
        project.status_label && {
            label: t('projects.show.fact_status'),
            value: project.status_label,
        },
        ...(project.facts ?? []),
    ].filter(Boolean) as Array<{ label: string; value: string }>;

    return (
        <>
            <Head title={project.title} />

            {/* Hero */}
            <div
                ref={heroRef}
                className="grain relative h-[74svh] min-h-[500px] overflow-hidden md:h-[88svh] md:min-h-[560px]"
            >
                <motion.div
                    style={{ y: heroY }}
                    className="absolute inset-0 md:-top-[10%] md:h-[120%]"
                >
                    <Media
                        src={project.hero_image}
                        alt={project.title}
                        seed={project.slug}
                        priority
                        sizes="100vw"
                        className="h-full w-full"
                        imgClassName="animate-ken-burns-fit md:animate-ken-burns"
                    />
                </motion.div>

                <div className="scrim pointer-events-none absolute inset-0" />

                <div className="relative z-10 mx-auto flex h-full max-w-[1680px] flex-col justify-end px-6 pb-14 md:px-10 md:pb-20 lg:px-14">
                    {project.category && (
                        <motion.span
                            initial={{ opacity: 0 }}
                            animate={{ opacity: 1 }}
                            transition={{ duration: 0.8, delay: 0.1 }}
                            className="type-label text-chalk/80"
                        >
                            {project.category.name}
                        </motion.span>
                    )}

                    <h1 className="type-title text-chalk mt-6">
                        <RevealLines lines={[project.title]} delay={0.12} />
                    </h1>

                    {project.subtitle && (
                        <motion.p
                            initial={{ opacity: 0, y: 18 }}
                            animate={{ opacity: 1, y: 0 }}
                            transition={{
                                duration: 0.9,
                                delay: 0.42,
                                ease: [0.16, 1, 0.3, 1],
                            }}
                            className="measure-tight type-lead text-chalk/80 mt-7 text-pretty"
                        >
                            {project.subtitle}
                        </motion.p>
                    )}
                </div>
            </div>

            {/* Fact sheet + narrative */}
            <section className="mx-auto max-w-[1680px] px-6 py-20 md:px-10 md:py-32 lg:px-14">
                <div className="grid gap-16 lg:grid-cols-12 lg:gap-20">
                    <aside className="lg:col-span-4">
                        <Reveal>
                            <dl className="border-line-strong border-t">
                                {factRows.map((fact, i) => (
                                    <div
                                        key={i}
                                        className="border-line grid grid-cols-3 gap-4 border-b py-4"
                                    >
                                        <dt className="type-label text-mist col-span-1 pt-1">
                                            {fact.label}
                                        </dt>
                                        <dd className="numeric type-body text-chalk col-span-2">
                                            {fact.value}
                                        </dd>
                                    </div>
                                ))}
                            </dl>
                        </Reveal>

                        {project.credits.length > 0 && (
                            <Reveal delay={0.1}>
                                <h2 className="type-label text-mist mt-14">
                                    {t('projects.show.credits')}
                                </h2>
                                <dl className="border-line-strong mt-5 border-t">
                                    {project.credits.map((credit, i) => (
                                        <div
                                            key={i}
                                            className="border-line grid grid-cols-3 gap-4 border-b py-3.5"
                                        >
                                            <dt className="type-micro text-mist col-span-1">
                                                {credit.role}
                                            </dt>
                                            <dd className="type-body text-chalk col-span-2">
                                                {credit.name}
                                            </dd>
                                        </div>
                                    ))}
                                </dl>
                            </Reveal>
                        )}

                        {project.awards.length > 0 && (
                            <Reveal delay={0.16}>
                                <h2 className="type-label text-mist mt-14">
                                    {t('projects.show.recognition')}
                                </h2>
                                <ul className="border-line-strong mt-5 space-y-4 border-t pt-5">
                                    {project.awards.map((award, i) => (
                                        <li
                                            key={i}
                                            className="type-body text-chalk"
                                        >
                                            {award.title}
                                            <span className="numeric type-micro text-mist mt-1 block">
                                                {[
                                                    award.organisation,
                                                    award.result,
                                                    award.year,
                                                ]
                                                    .filter(Boolean)
                                                    .join(' · ')}
                                            </span>
                                        </li>
                                    ))}
                                </ul>
                            </Reveal>
                        )}
                    </aside>

                    <div className="lg:col-span-8">
                        {project.excerpt && (
                            <Reveal>
                                <p className="type-statement text-chalk text-balance">
                                    {project.excerpt}
                                </p>
                            </Reveal>
                        )}

                        {project.description && (
                            <Reveal delay={0.08}>
                                <Prose
                                    html={project.description}
                                    className="mt-10"
                                />
                            </Reveal>
                        )}

                        {project.brief && (
                            <Reveal delay={0.1}>
                                <h2 className="type-label text-bronze mt-16">
                                    {t('projects.show.brief')}
                                </h2>
                                <Prose html={project.brief} className="mt-5" />
                            </Reveal>
                        )}

                        {project.approach && (
                            <Reveal delay={0.1}>
                                <h2 className="type-label text-bronze mt-16">
                                    {t('projects.show.approach')}
                                </h2>
                                <Prose
                                    html={project.approach}
                                    className="mt-5"
                                />
                            </Reveal>
                        )}
                    </div>
                </div>
            </section>

            {/* Gallery */}
            {project.images.length > 0 && (
                <section className="mx-auto max-w-[1680px] px-6 pb-20 md:px-10 md:pb-32 lg:px-14">
                    <div className="grid grid-cols-12 gap-4 md:gap-6">
                        {project.images.map((image, i) => (
                            <Reveal
                                key={image.id}
                                delay={(i % 3) * 0.06}
                                className={
                                    LAYOUT_SPAN[image.layout] ??
                                    LAYOUT_SPAN.full
                                }
                            >
                                <figure className="group">
                                    {/* A button, not a click handler on the
                                        plate: opening the viewer is an action,
                                        and it has to be reachable by keyboard
                                        like any other. */}
                                    <button
                                        type="button"
                                        onClick={() => setViewing(i)}
                                        aria-label={t(
                                            'projects.show.open_image',
                                            {
                                                number: i + 1,
                                                total: project.images.length,
                                            },
                                        )}
                                        className="focus-visible:outline-bronze block w-full cursor-zoom-in focus-visible:outline-2 focus-visible:outline-offset-4"
                                    >
                                        <Plate
                                            src={image.path}
                                            alt={
                                                image.alt ??
                                                t('projects.show.gallery_alt', {
                                                    title: project.title,
                                                    number: i + 1,
                                                })
                                            }
                                            seed={`${project.slug}-${image.id}`}
                                            sizes="(min-width: 768px) 60vw, 100vw"
                                            parallax={
                                                image.layout === 'full'
                                                    ? 0.14
                                                    : 0.09
                                            }
                                            className={cn(
                                                LAYOUT_ASPECT[image.layout] ??
                                                    LAYOUT_ASPECT.full,
                                            )}
                                        />
                                    </button>
                                    {image.caption && (
                                        <figcaption className="type-micro text-mist mt-3">
                                            {image.caption}
                                        </figcaption>
                                    )}
                                </figure>
                            </Reveal>
                        ))}
                    </div>
                </section>
            )}

            {/* Client voice */}
            {project.testimonials.length > 0 && (
                <section className="grain border-line bg-onyx border-y py-24 md:py-32">
                    <div className="mx-auto max-w-4xl px-6 text-center md:px-10">
                        <Reveal>
                            <blockquote>
                                <p className="type-statement text-chalk text-balance">
                                    {/* Ornament, not meaning — so gold. */}
                                    <span className="text-bronze">“</span>
                                    {project.testimonials[0].quote}
                                    <span className="text-bronze">”</span>
                                </p>
                                <footer className="type-micro text-mist mt-8">
                                    <span className="text-chalk">
                                        {project.testimonials[0].author}
                                    </span>
                                    {project.testimonials[0].author_role &&
                                        `, ${project.testimonials[0].author_role}`}
                                </footer>
                            </blockquote>
                        </Reveal>
                    </div>
                </section>
            )}

            {/* Prev / next */}
            <nav
                className="mx-auto max-w-[1680px] px-6 py-20 md:px-10 md:py-28 lg:px-14"
                aria-label={t('projects.show.nav_label')}
            >
                <div className="border-line bg-line grid gap-px border-y md:grid-cols-2">
                    <ProjectNavLink project={prev} direction="prev" />
                    <ProjectNavLink project={next} direction="next" />
                </div>

                <div className="mt-12 text-center">
                    <Link
                        href={path('/projects')}
                        className="type-label text-mist hover:text-bronze transition-colors"
                    >
                        {t('projects.show.all_projects')}
                    </Link>
                </div>
            </nav>

            <Lightbox
                images={project.images}
                index={viewing}
                onIndexChange={setViewing}
                onClose={() => setViewing(null)}
                title={project.title}
            />
        </>
    );
}

function ProjectNavLink({
    project,
    direction,
}: {
    project: { title: string; slug: string; cover_image: string | null } | null;
    direction: 'prev' | 'next';
}) {
    const { t, path } = useTranslation();

    if (!project) {
        return <div className="bg-obsidian" aria-hidden="true" />;
    }

    const isNext = direction === 'next';

    return (
        <Link
            href={path(`/projects/${project.slug}`)}
            className={cn(
                'group bg-obsidian hover:bg-onyx flex items-center gap-6 p-8 transition-colors duration-500 md:p-10',
                isNext && 'md:flex-row-reverse md:text-right',
            )}
        >
            <div className="bg-onyx h-20 w-28 shrink-0 overflow-hidden">
                <Media
                    src={project.cover_image}
                    alt={project.title}
                    seed={project.slug}
                    className="h-full w-full"
                    // A little more travel than a full plate's 1.04: at 80px
                    // tall, four per cent is three pixels and reads as nothing.
                    imgClassName="plate-motion duration-[900ms] group-hover:scale-[1.06]"
                />
            </div>

            <div className="min-w-0">
                <span className="type-label text-mist block">
                    {isNext
                        ? t('projects.show.next_project')
                        : t('projects.show.previous_project')}
                </span>
                <span className="type-subheading text-chalk group-hover:text-bronze mt-3 block truncate transition-colors duration-300">
                    {project.title}
                </span>
            </div>
        </Link>
    );
}

/**
 * Renders rich text authored by studio staff in the admin panel.
 */
function Prose({ html, className }: { html: string; className?: string }) {
    return (
        <div
            className={cn(
                'measure type-body text-ash space-y-5 text-pretty',
                '[&_a]:text-bronze [&_a]:underline [&_a]:underline-offset-4',
                '[&_h2]:font-display [&_h2]:text-chalk [&_h2]:mt-10 [&_h2]:text-2xl [&_h2]:tracking-tight',
                '[&_h3]:font-display [&_h3]:text-chalk [&_h3]:mt-8 [&_h3]:text-xl',
                '[&_ol]:list-decimal [&_ol]:pl-5 [&_ul]:list-disc [&_ul]:pl-5',
                '[&_blockquote]:border-bronze [&_blockquote]:text-chalk [&_blockquote]:border-l-2 [&_blockquote]:pl-5 [&_blockquote]:italic',
                '[&_strong]:text-chalk [&_strong]:font-medium',
                className,
            )}
            dangerouslySetInnerHTML={{ __html: html }}
        />
    );
}

ProjectShow.layout = (page: ReactNode) => (
    <SiteLayout heroImage>{page}</SiteLayout>
);
