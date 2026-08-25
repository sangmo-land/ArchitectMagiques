import Media from '@/Components/site/Media';
import Reveal, { RevealLines } from '@/Components/site/Reveal';
import SectionHeading from '@/Components/site/SectionHeading';
import SiteLayout from '@/Layouts/SiteLayout';
import { useTranslation } from '@/i18n';
import { pad } from '@/lib/utils';
import type { AwardEntry, Stat, TeamMember } from '@/types/site';
import { Head, Link } from '@inertiajs/react';
import { motion } from 'motion/react';
import type { ReactNode } from 'react';

interface StudioProps {
    studio: {
        name: string;
        tagline: string | null;
        manifesto: string | null;
        about: string | null;
        founded_year: string | null;
        stats: Stat[];
    };
    team: TeamMember[];
    awards: AwardEntry[];
    projectCount: number;
}

export default function Studio({
    studio,
    team,
    awards,
    projectCount,
}: StudioProps) {
    const { t, path } = useTranslation();

    const awardsByYear = awards.reduce<Record<string, AwardEntry[]>>(
        (acc, award) => {
            const key = award.year ? String(award.year) : t('studio.undated');
            (acc[key] ??= []).push(award);
            return acc;
        },
        {},
    );

    return (
        <>
            <Head title={t('nav.about')} />

            <section className="blueprint relative overflow-hidden">
                {/* The page opens on a made surface rather than on flat
                    colour: a setting-out grid fading out before it
                    reaches the type, and one wide wash carrying both
                    brand colours at once. */}
                <div
                    className="glow-brand pointer-events-none absolute inset-x-0 -top-32 h-[560px] opacity-60 blur-[90px]"
                    aria-hidden="true"
                />
                <div className="relative mx-auto max-w-[1680px] px-6 pt-40 pb-20 md:px-10 md:pt-48 md:pb-28 lg:px-14">
                    <span className="type-label numeric text-gold flex items-center gap-4">
                        <span
                            className="rule-gold h-px w-10"
                            aria-hidden="true"
                        />
                        {studio.founded_year
                            ? t('studio.established', {
                                  year: studio.founded_year,
                              })
                            : t('studio.the_studio')}
                    </span>

                    <h1 className="type-title text-chalk mt-8">
                        <RevealLines lines={[t('studio.title_lead')]} />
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
                                {t('studio.title_accent')}
                            </motion.span>
                        </span>
                    </h1>

                    <div className="mt-16 grid gap-14 lg:grid-cols-12">
                        <div className="lg:col-span-7">
                            {studio.manifesto && (
                                <Reveal>
                                    <p className="type-statement text-chalk text-balance">
                                        {studio.manifesto}
                                    </p>
                                </Reveal>
                            )}

                            {studio.about && (
                                <Reveal delay={0.1}>
                                    <div className="measure type-body text-ash mt-10 space-y-5 text-pretty">
                                        {studio.about
                                            .split(/\n{2,}/)
                                            .map((paragraph, i) => (
                                                <p key={i}>{paragraph}</p>
                                            ))}
                                    </div>
                                </Reveal>
                            )}
                        </div>

                        <div className="lg:col-span-4 lg:col-start-9">
                            <Reveal delay={0.15}>
                                <dl className="border-line-strong border-t">
                                    {[
                                        [
                                            t('studio.count_projects'),
                                            projectCount,
                                        ],
                                        [
                                            t('studio.count_awards'),
                                            awards.length,
                                        ],
                                        [t('studio.count_people'), team.length],
                                    ].map(([label, value]) => (
                                        <div
                                            key={label as string}
                                            className="border-line flex items-baseline justify-between border-b py-5"
                                        >
                                            <dt className="type-label text-mist">
                                                {label}
                                            </dt>
                                            <dd className="numeric font-display text-chalk text-3xl leading-none">
                                                {value}
                                            </dd>
                                        </div>
                                    ))}
                                </dl>
                            </Reveal>
                        </div>
                    </div>
                </div>
            </section>

            {/* Stats strip — the same band the home page closes its
                manifesto with, so a number means the same thing and looks the
                same wherever the site states one. */}
            {studio.stats.length > 0 && (
                <section className="grain border-line bg-onyx relative overflow-hidden border-y">
                    <div
                        className="glow-gold pointer-events-none absolute -top-20 right-0 h-[380px] w-[45%] opacity-45 blur-[80px]"
                        aria-hidden="true"
                    />
                    <div className="relative mx-auto grid max-w-[1680px] px-6 sm:grid-cols-2 md:px-10 lg:grid-cols-4 lg:px-14">
                        {studio.stats.map((stat, i) => (
                            <Reveal
                                key={i}
                                delay={i * 0.07}
                                className="group border-line relative border-b py-14 pr-6 sm:last:border-b-0 lg:border-r lg:border-b-0 lg:px-6 lg:first:pl-0 lg:last:border-r-0"
                            >
                                <span className="type-micro numeric text-azure/75 block">
                                    {pad(i + 1)}
                                </span>

                                <span className="numeric font-display text-gold mt-5 block text-[clamp(2.75rem,5vw,4.5rem)] leading-none tracking-[-0.02em]">
                                    {stat.value}
                                </span>

                                <span className="type-label text-mist mt-5 block">
                                    {stat.label}
                                </span>

                                <span
                                    className="bg-gold absolute bottom-0 left-0 h-px w-0 transition-[width] duration-700 ease-[cubic-bezier(0.16,1,0.3,1)] group-hover:w-full"
                                    aria-hidden="true"
                                />
                            </Reveal>
                        ))}
                    </div>
                </section>
            )}

            {/* Team */}
            {team.length > 0 && (
                <section className="mx-auto max-w-[1680px] px-6 py-24 md:px-10 md:py-36 lg:px-14">
                    <SectionHeading
                        label={t('studio.people_label')}
                        title={t('studio.people_title')}
                        intro={t('studio.people_intro')}
                    />

                    <div className="mt-16 grid gap-x-8 gap-y-16 sm:grid-cols-2 lg:grid-cols-3">
                        {team.map((member, i) => (
                            <Reveal key={member.id} delay={(i % 3) * 0.08}>
                                <article className="group">
                                    {/* Portraits sit in monochrome until hovered, which
                                        keeps the team grid calm beside the colour of
                                        the project photography. */}
                                    <div className="grain bg-onyx plate-depth plate-motion group-hover:plate-depth-lift relative aspect-[3/4] overflow-hidden duration-[620ms] group-hover:-translate-y-1.5">
                                        <Media
                                            src={member.photo}
                                            alt={member.name}
                                            seed={member.slug}
                                            sizes="(min-width: 1024px) 33vw, (min-width: 640px) 50vw, 100vw"
                                            className="h-full w-full"
                                            /* Portraits crop from the top so a 3:4
                                               frame keeps the face, not the chest. */
                                            imgClassName="object-top grayscale plate-motion duration-[900ms] group-hover:grayscale-0 group-hover:scale-[1.04]"
                                        />
                                    </div>

                                    <h3 className="type-subheading text-chalk mt-5">
                                        {member.name}
                                    </h3>
                                    {member.role && (
                                        <p className="type-label text-gold mt-2">
                                            {member.role}
                                        </p>
                                    )}
                                    {member.bio && (
                                        <p className="type-body text-ash mt-4 text-pretty">
                                            {member.bio}
                                        </p>
                                    )}

                                    {member.qualifications &&
                                        member.qualifications.length > 0 && (
                                            <ul className="mt-4 flex flex-wrap gap-2">
                                                {member.qualifications.map(
                                                    (q) => (
                                                        <li
                                                            key={q}
                                                            className="border-line type-micro text-mist border px-2.5 py-1"
                                                        >
                                                            {q}
                                                        </li>
                                                    ),
                                                )}
                                            </ul>
                                        )}

                                    <div className="mt-5 flex gap-6">
                                        {member.email && (
                                            <a
                                                href={`mailto:${member.email}`}
                                                className="type-label text-mist hover:text-gold underline-offset-4 transition-colors hover:underline"
                                            >
                                                {t('studio.email')}
                                            </a>
                                        )}
                                        {member.linkedin_url && (
                                            <a
                                                href={member.linkedin_url}
                                                target="_blank"
                                                rel="noreferrer noopener"
                                                className="type-label text-mist hover:text-gold underline-offset-4 transition-colors hover:underline"
                                            >
                                                {t('studio.linkedin')}
                                            </a>
                                        )}
                                    </div>
                                </article>
                            </Reveal>
                        ))}
                    </div>
                </section>
            )}

            {/* Awards */}
            {awards.length > 0 && (
                <section className="border-line border-t">
                    <div className="mx-auto max-w-[1680px] px-6 py-24 md:px-10 md:py-36 lg:px-14">
                        <SectionHeading
                            label={t('studio.recognition_label')}
                            title={t('studio.awards_title')}
                        />

                        <div className="mt-16 space-y-12">
                            {Object.entries(awardsByYear)
                                .sort(([a], [b]) => b.localeCompare(a))
                                .map(([year, entries]) => (
                                    <Reveal key={year}>
                                        <div className="border-line-strong grid gap-6 border-t pt-6 md:grid-cols-12">
                                            <span className="numeric font-display text-gold text-4xl leading-none md:col-span-2">
                                                {year}
                                            </span>

                                            <ul className="md:col-span-10">
                                                {entries.map((award, i) => (
                                                    <li
                                                        key={i}
                                                        className="border-line flex flex-col justify-between gap-2 border-b py-4 sm:flex-row sm:items-baseline sm:gap-8"
                                                    >
                                                        <div>
                                                            <p className="type-body text-chalk">
                                                                {award.title}
                                                            </p>
                                                            {award.project && (
                                                                <Link
                                                                    href={path(
                                                                        `/projects/${award.project.slug}`,
                                                                    )}
                                                                    className="type-micro text-mist hover:text-gold mt-1 inline-block underline-offset-4 transition-colors hover:underline"
                                                                >
                                                                    {
                                                                        award
                                                                            .project
                                                                            .title
                                                                    }
                                                                </Link>
                                                            )}
                                                        </div>

                                                        <span className="type-label text-mist shrink-0">
                                                            {[
                                                                award.organisation,
                                                                award.result,
                                                            ]
                                                                .filter(Boolean)
                                                                .join(' · ')}
                                                        </span>
                                                    </li>
                                                ))}
                                            </ul>
                                        </div>
                                    </Reveal>
                                ))}
                        </div>
                    </div>
                </section>
            )}
        </>
    );
}

Studio.layout = (page: ReactNode) => <SiteLayout>{page}</SiteLayout>;
