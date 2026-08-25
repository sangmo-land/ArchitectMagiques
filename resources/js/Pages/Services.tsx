import Plate from '@/Components/site/Plate';
import Reveal, { RevealLines } from '@/Components/site/Reveal';
import SiteLayout from '@/Layouts/SiteLayout';
import { useTranslation } from '@/i18n';
import { cn, pad } from '@/lib/utils';
import type { Service } from '@/types/site';
import { Head, Link } from '@inertiajs/react';
import { useLenis } from 'lenis/react';
import { motion } from 'motion/react';
import {
    useCallback,
    useEffect,
    useRef,
    useState,
    type ReactNode,
} from 'react';

interface ServicesProps {
    services: Service[];
}

/**
 * Services are stages of work, so the page is built as a process document
 * rather than a run of alternating image/text blocks: a persistent index of
 * the sequence on the left, the stage under discussion on the right, and
 * deliverables set as a numbered schedule.
 */
export default function Services({ services }: ServicesProps) {
    const { t, path } = useTranslation();
    const { active, register, jumpTo } = useStageTracking(services.length);

    return (
        <>
            <Head title={t('nav.services')} />

            {/* ===============================================================
                Title
            =============================================================== */}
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
                        {t('services.stage_count', { count: services.length })}
                    </span>

                    <h1 className="type-title text-chalk mt-8">
                        <RevealLines lines={[t('services.title_lead')]} />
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
                                {t('services.title_accent')}
                            </motion.span>
                        </span>
                    </h1>

                    <Reveal delay={0.2}>
                        <p className="measure type-lead text-ash mt-10 text-pretty">
                            {t('services.intro')}
                        </p>
                    </Reveal>
                </div>
            </section>

            {/* ===============================================================
                Process ribbon — the whole sequence at a glance
            =============================================================== */}
            {services.length > 0 && (
                <section className="border-line border-y">
                    <div className="mx-auto max-w-[1680px] px-6 md:px-10 lg:px-14">
                        <ol className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-5">
                            {services.map((service, i) => (
                                <li
                                    key={service.id}
                                    className={cn(
                                        'border-line py-6 lg:border-l lg:pl-6 lg:first:border-l-0',
                                        i > 0 && 'border-t sm:border-t-0',
                                    )}
                                >
                                    <button
                                        type="button"
                                        onClick={() => jumpTo(i)}
                                        className="group block w-full text-left"
                                    >
                                        <span
                                            className={cn(
                                                'type-label numeric transition-colors duration-300',
                                                active === i
                                                    ? 'text-gold'
                                                    : 'text-mist',
                                            )}
                                        >
                                            {service.number ?? pad(i + 1)}
                                        </span>
                                        <span className="type-micro text-ash group-hover:text-chalk mt-3 block transition-colors duration-300">
                                            {service.title}
                                        </span>
                                        <span
                                            className={cn(
                                                'mt-4 block h-px origin-left transition-all duration-500 ease-[cubic-bezier(0.16,1,0.3,1)]',
                                                active === i
                                                    ? 'bg-gold w-full'
                                                    : 'bg-line-strong w-8',
                                            )}
                                        />
                                    </button>
                                </li>
                            ))}
                        </ol>
                    </div>
                </section>
            )}

            {/* ===============================================================
                Stages
            =============================================================== */}
            <section className="mx-auto max-w-[1680px] px-6 py-20 md:px-10 md:py-28 lg:px-14">
                {services.length === 0 ? (
                    <div className="border-line-strong border border-dashed px-8 py-28 text-center">
                        <p className="type-heading text-chalk">
                            {t('services.empty')}
                        </p>
                    </div>
                ) : (
                    <div className="grid gap-16 lg:grid-cols-12 lg:gap-16">
                        {/* Persistent index — where you are in the sequence */}
                        <aside className="hidden lg:col-span-3 lg:block">
                            <div
                                className="sticky"
                                style={{
                                    top: 'calc(var(--header-h, 66px) + 3.5rem)',
                                }}
                            >
                                <p className="type-label text-mist">
                                    {t('services.the_process')}
                                </p>

                                <ol className="border-line mt-6 border-t">
                                    {services.map((service, i) => (
                                        <li key={service.id}>
                                            <button
                                                type="button"
                                                onClick={() => jumpTo(i)}
                                                aria-current={
                                                    active === i
                                                        ? 'step'
                                                        : undefined
                                                }
                                                className="group border-line flex w-full items-baseline gap-4 border-b py-4 text-left"
                                            >
                                                <span
                                                    className={cn(
                                                        'type-label numeric shrink-0 transition-colors duration-300',
                                                        active === i
                                                            ? 'text-gold'
                                                            : 'text-mist',
                                                    )}
                                                >
                                                    {service.number ??
                                                        pad(i + 1)}
                                                </span>
                                                <span
                                                    className={cn(
                                                        'type-micro transition-colors duration-300',
                                                        active === i
                                                            ? 'text-chalk'
                                                            : 'text-ash group-hover:text-chalk',
                                                    )}
                                                >
                                                    {service.title}
                                                </span>
                                            </button>
                                        </li>
                                    ))}
                                </ol>
                            </div>
                        </aside>

                        <div className="lg:col-span-9">
                            {services.map((service, i) => (
                                <Stage
                                    key={service.id}
                                    service={service}
                                    index={i}
                                    isLast={i === services.length - 1}
                                    register={register}
                                />
                            ))}
                        </div>
                    </div>
                )}
            </section>

            {/* ===============================================================
                Close
            =============================================================== */}
            <section className="grain border-line bg-onyx border-t py-24 md:py-32">
                <div className="mx-auto max-w-3xl px-6 text-center md:px-10">
                    <Reveal>
                        <h2 className="type-heading text-chalk text-balance">
                            {t('services.close_title')}
                        </h2>
                        <p className="measure-tight type-lead text-ash mx-auto mt-6 text-pretty">
                            {t('services.close_body')}
                        </p>
                        <Link
                            href={path('/contact')}
                            className="type-label border-line-strong text-chalk hover:border-gold hover:bg-gold hover:text-obsidian mt-10 inline-block border px-8 py-4 transition-all duration-500"
                        >
                            {t('services.close_cta')}
                        </Link>
                    </Reveal>
                </div>
            </section>
        </>
    );
}

/* ========================================================================== */

function Stage({
    service,
    index,
    isLast,
    register,
}: {
    service: Service;
    index: number;
    isLast: boolean;
    register: (index: number, el: HTMLElement | null) => void;
}) {
    const { t } = useTranslation();

    return (
        <section
            ref={(el) => register(index, el)}
            id={`stage-${index + 1}`}
            aria-label={service.title}
            style={{ scrollMarginTop: 'calc(var(--header-h, 66px) + 2rem)' }}
            className={cn(
                'pt-4',
                !isLast && 'border-line mb-24 border-b pb-24 md:mb-32 md:pb-32',
            )}
        >
            <Reveal>
                <div className="border-line-strong flex items-baseline gap-5 border-b pb-5">
                    <span className="type-label numeric text-gold">
                        {service.number ?? pad(index + 1)}
                    </span>
                    <h2 className="type-feature text-chalk">{service.title}</h2>
                </div>
            </Reveal>

            <div className="mt-10 grid gap-10 md:grid-cols-12 md:gap-12">
                <div className="md:col-span-7">
                    {service.summary && (
                        <Reveal delay={0.06}>
                            <p className="type-lead text-chalk text-pretty">
                                {service.summary}
                            </p>
                        </Reveal>
                    )}

                    {service.description && (
                        <Reveal delay={0.1}>
                            <div
                                className={cn(
                                    'type-body text-ash mt-6 space-y-4 text-pretty',
                                    '[&_a]:text-gold [&_a]:underline [&_a]:underline-offset-4',
                                    '[&_ul]:list-disc [&_ul]:pl-5',
                                )}
                                dangerouslySetInnerHTML={{
                                    __html: service.description,
                                }}
                            />
                        </Reveal>
                    )}
                </div>

                {/* Deliverables set as a schedule, the way a drawing package
                    lists its contents — not a bulleted grid. */}
                {service.deliverables && service.deliverables.length > 0 && (
                    <div className="md:col-span-5">
                        <Reveal delay={0.14}>
                            <h3 className="type-label text-mist flex items-baseline justify-between">
                                <span>{t('services.deliverables')}</span>
                                <span className="numeric">
                                    {pad(service.deliverables.length)}
                                </span>
                            </h3>

                            <ol className="border-line mt-5 border-t">
                                {service.deliverables.map((item, i) => (
                                    <li
                                        key={i}
                                        className="border-line flex items-baseline gap-4 border-b py-3"
                                    >
                                        <span className="type-label numeric text-mist shrink-0">
                                            {pad(i + 1)}
                                        </span>
                                        <span className="type-body text-chalk">
                                            {item}
                                        </span>
                                    </li>
                                ))}
                            </ol>
                        </Reveal>
                    </div>
                )}
            </div>

            <Reveal delay={0.08}>
                <div className="group mt-12">
                    <Plate
                        src={service.image}
                        alt={service.title}
                        seed={service.slug}
                        sizes="(min-width: 1024px) 66vw, 100vw"
                        parallax={0.12}
                        className="aspect-[21/9]"
                    />
                </div>
            </Reveal>
        </section>
    );
}

/* ========================================================================== */

/**
 * Tracks which stage is currently being read, so the index and the ribbon can
 * mark it. The observer band sits in the upper third of the viewport — the
 * stage you are reading, not the one merely on screen.
 */
function useStageTracking(count: number) {
    const [active, setActive] = useState(0);
    const nodes = useRef<Array<HTMLElement | null>>([]);
    // Lenis owns the scroll position on this site; going through it keeps the
    // jump smooth instead of fighting the momentum loop. Undefined when the
    // visitor has asked for reduced motion, in which case we scroll natively.
    const lenis = useLenis();

    const register = useCallback((index: number, el: HTMLElement | null) => {
        nodes.current[index] = el;
    }, []);

    // A trigger line rather than an intersection band: the active stage is the
    // last one whose heading has crossed it. Bands are unreliable here because
    // a tall stage keeps intersecting long after the next one has been reached.
    useEffect(() => {
        let frame = 0;

        const measure = () => {
            frame = 0;
            const line = window.innerHeight * 0.35;
            let next = 0;

            nodes.current.forEach((el, i) => {
                if (el && el.getBoundingClientRect().top <= line) next = i;
            });

            setActive(next);
        };

        const onScroll = () => {
            if (!frame) frame = requestAnimationFrame(measure);
        };

        measure();
        window.addEventListener('scroll', onScroll, { passive: true });
        window.addEventListener('resize', onScroll);

        return () => {
            if (frame) cancelAnimationFrame(frame);
            window.removeEventListener('scroll', onScroll);
            window.removeEventListener('resize', onScroll);
        };
    }, [count]);

    const jumpTo = useCallback(
        (index: number) => {
            const el = nodes.current[index];
            if (!el) return;

            const headerH =
                parseInt(
                    getComputedStyle(document.documentElement).getPropertyValue(
                        '--header-h',
                    ),
                    10,
                ) || 66;

            if (lenis) {
                lenis.scrollTo(el, { offset: -(headerH + 32) });
            } else {
                el.scrollIntoView({ behavior: 'smooth', block: 'start' });
            }
        },
        [lenis],
    );

    return { active, register, jumpTo };
}

Services.layout = (page: ReactNode) => <SiteLayout>{page}</SiteLayout>;
