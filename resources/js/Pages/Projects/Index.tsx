import ProjectCard from '@/Components/site/ProjectCard';
import Reveal, { RevealLines } from '@/Components/site/Reveal';
import SiteLayout from '@/Layouts/SiteLayout';
import { useTranslation } from '@/i18n';
import { cn } from '@/lib/utils';
import type { ProjectCard as ProjectCardType } from '@/types/site';
import { Head, Link, router } from '@inertiajs/react';
import { AnimatePresence, motion } from 'motion/react';
import type { ReactNode } from 'react';

interface CategoryFilter {
    id: number;
    name: string;
    slug: string;
    projects_count: number;
}

interface ProjectsIndexProps {
    projects: ProjectCardType[];
    categories: CategoryFilter[];
    activeCategory: string | null;
}

/** Varying aspect ratios keep the index from reading as a uniform grid. */
const RHYTHM: Array<'portrait' | 'landscape' | 'square'> = [
    'landscape',
    'portrait',
    'portrait',
    'landscape',
    'square',
    'landscape',
];

export default function ProjectsIndex({
    projects,
    categories,
    activeCategory,
}: ProjectsIndexProps) {
    const { t, path } = useTranslation();

    const filter = (slug: string | null) => {
        router.get(path('/projects'), slug ? { category: slug } : {}, {
            preserveState: true,
            preserveScroll: true,
            replace: true,
        });
    };

    return (
        <>
            <Head title={t('nav.projects')} />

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
                        {t('projects.index.count', { count: projects.length })}
                    </span>

                    <h1 className="type-title text-chalk mt-8">
                        <RevealLines lines={[t('projects.index.title_lead')]} />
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
                                {t('projects.index.title_accent')}
                            </motion.span>
                        </span>
                    </h1>

                    <Reveal delay={0.2}>
                        <p className="measure type-lead text-ash mt-10 text-pretty">
                            {t('projects.index.intro')}
                        </p>
                    </Reveal>
                </div>
            </section>

            {/* Filters */}
            {categories.length > 0 && (
                <section
                    // Parks directly beneath the fixed header rather than
                    // sliding behind it. --header-h is published by Header.
                    style={{ top: 'var(--header-h, 66px)' }}
                    className="lens border-line/70 sticky z-40 border-y"
                >
                    <div className="mx-auto max-w-[1680px] overflow-x-auto px-6 md:px-10 lg:px-14">
                        <div className="flex items-center gap-2 py-4">
                            <FilterChip
                                active={!activeCategory}
                                onClick={() => filter(null)}
                            >
                                {t('projects.index.all_filter')}
                            </FilterChip>

                            {categories.map((category) => (
                                <FilterChip
                                    key={category.id}
                                    active={activeCategory === category.slug}
                                    onClick={() => filter(category.slug)}
                                >
                                    {category.name}
                                    <span className="numeric ml-2 text-[0.65rem] opacity-55">
                                        {category.projects_count}
                                    </span>
                                </FilterChip>
                            ))}
                        </div>
                    </div>
                </section>
            )}

            {/* Grid */}
            <section className="mx-auto max-w-[1680px] px-6 py-16 md:px-10 md:py-24 lg:px-14">
                {projects.length === 0 ? (
                    <div className="border-line-strong border border-dashed px-8 py-28 text-center">
                        <p className="type-heading text-chalk">
                            {t('projects.index.empty_title')}
                        </p>
                        <p className="type-body text-ash mt-4">
                            {t('projects.index.empty_body')}
                        </p>
                        <Link
                            href={path('/projects')}
                            className="type-label text-gold mt-8 inline-block"
                        >
                            {t('projects.index.clear_filter')}
                        </Link>
                    </div>
                ) : (
                    <AnimatePresence mode="wait">
                        <motion.div
                            key={activeCategory ?? 'all'}
                            initial={{ opacity: 0, y: 16 }}
                            animate={{ opacity: 1, y: 0 }}
                            exit={{ opacity: 0, y: -8 }}
                            transition={{
                                duration: 0.5,
                                ease: [0.16, 1, 0.3, 1],
                            }}
                            /* Two up, so each project gets the scale the type
                               and the photography both need. */
                            className="grid gap-x-10 gap-y-24 md:grid-cols-2"
                        >
                            {projects.map((project, i) => (
                                <Reveal key={project.id} delay={(i % 2) * 0.08}>
                                    <ProjectCard
                                        project={project}
                                        index={i}
                                        aspect={RHYTHM[i % RHYTHM.length]}
                                        priority={i < 2}
                                    />
                                </Reveal>
                            ))}
                        </motion.div>
                    </AnimatePresence>
                )}
            </section>
        </>
    );
}

function FilterChip({
    active,
    onClick,
    children,
}: {
    active: boolean;
    onClick: () => void;
    children: ReactNode;
}) {
    return (
        <button
            type="button"
            onClick={onClick}
            aria-pressed={active}
            className={cn(
                'type-label shrink-0 border px-5 py-3 whitespace-nowrap transition-all duration-300',
                active
                    ? 'border-gold bg-gold text-obsidian'
                    : 'border-line text-mist hover:border-line-strong hover:text-chalk',
            )}
        >
            {children}
        </button>
    );
}

ProjectsIndex.layout = (page: ReactNode) => <SiteLayout>{page}</SiteLayout>;
