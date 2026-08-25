import Plate from '@/Components/site/Plate';
import { useTranslation } from '@/i18n';
import { cn, pad } from '@/lib/utils';
import type { ProjectCard as ProjectCardType } from '@/types/site';
import { Link } from '@inertiajs/react';
import {
    motion,
    useReducedMotion,
    useScroll,
    useSpring,
    useTransform,
    type MotionValue,
} from 'motion/react';
import {
    useCallback,
    useEffect,
    useLayoutEffect,
    useRef,
    useState,
} from 'react';

interface FeaturedWorkProps {
    projects: ProjectCardType[];
}

/**
 * Each plate gets a different width, proportion and vertical offset so the
 * run reads as a curated wall rather than a uniform carousel.
 *
 * The offset is padding rather than a translate: a translate moves the plate
 * out of the flow and its caption gets clipped by the track.
 */
const RHYTHM = [
    { width: 'lg:w-[34vw]', ratio: 'aspect-[4/3]', offset: 'lg:pt-0' },
    { width: 'lg:w-[25vw]', ratio: 'aspect-[3/4]', offset: 'lg:pt-20' },
    { width: 'lg:w-[40vw]', ratio: 'aspect-[16/10]', offset: 'lg:pt-8' },
    { width: 'lg:w-[24vw]', ratio: 'aspect-[3/4]', offset: 'lg:pt-28' },
    { width: 'lg:w-[31vw]', ratio: 'aspect-[1/1]', offset: 'lg:pt-12' },
];

export default function FeaturedWork({ projects }: FeaturedWorkProps) {
    const reduced = useReducedMotion();
    const [wide, setWide] = useState(false);

    useEffect(() => {
        const mq = window.matchMedia('(min-width: 1024px)');
        const sync = () => setWide(mq.matches);
        sync();
        mq.addEventListener('change', sync);
        return () => mq.removeEventListener('change', sync);
    }, []);

    if (projects.length === 0) return null;

    // The wall only takes over the scroll on a wide screen, and never for
    // anyone who has asked for less motion.
    return wide && !reduced ? (
        <ScrollWall projects={projects} />
    ) : (
        <DragTrack projects={projects} />
    );
}

/* ==========================================================================
   Desktop: vertical scroll drives the wall sideways
   ========================================================================== */

function ScrollWall({ projects }: FeaturedWorkProps) {
    const { t } = useTranslation();
    const sectionRef = useRef<HTMLDivElement>(null);
    const trackRef = useRef<HTMLDivElement>(null);
    const [travel, setTravel] = useState(0);

    const measure = useCallback(() => {
        const track = trackRef.current;
        if (!track) return;
        setTravel(Math.max(track.scrollWidth - window.innerWidth, 0));
    }, []);

    useLayoutEffect(() => {
        measure();

        const ro = new ResizeObserver(measure);
        if (trackRef.current) ro.observe(trackRef.current);
        window.addEventListener('resize', measure);

        // Plates are lazy-loaded; their images change the track width on load.
        const imgs = trackRef.current?.querySelectorAll('img') ?? [];
        imgs.forEach((img) => img.addEventListener('load', measure));

        return () => {
            ro.disconnect();
            window.removeEventListener('resize', measure);
            imgs.forEach((img) => img.removeEventListener('load', measure));
        };
    }, [measure, projects.length]);

    const { scrollYProgress } = useScroll({
        target: sectionRef,
        offset: ['start start', 'end end'],
    });

    // A touch of spring stops the wall feeling mechanically bolted to the wheel.
    const eased = useSpring(scrollYProgress, {
        stiffness: 90,
        damping: 26,
        restDelta: 0.0008,
    });

    const x = useTransform(eased, [0, 1], [0, -travel]);
    const drift = useTransform(eased, [0, 1], ['7%', '-7%']);
    const progress = useTransform(eased, [0, 1], [0.02, 1]);

    const [active, setActive] = useState(0);
    useEffect(() => {
        return eased.on('change', (v) => {
            setActive(
                Math.min(
                    projects.length - 1,
                    Math.round(v * (projects.length - 1)),
                ),
            );
        });
    }, [eased, projects.length]);

    return (
        <div
            ref={sectionRef}
            // Vertical distance maps 1:1 onto horizontal travel, so the wall
            // moves at the speed the wheel is turned.
            style={{ height: `calc(100svh + ${travel}px)` }}
        >
            <div className="sticky top-0 flex h-svh flex-col justify-center overflow-hidden">
                <motion.div
                    ref={trackRef}
                    style={{ x }}
                    className="flex w-max items-start gap-10 px-6 md:px-10 lg:px-14"
                >
                    {projects.map((project, i) => (
                        <WorkPlate
                            key={project.id}
                            project={project}
                            index={i}
                            driftX={drift}
                        />
                    ))}
                    <div
                        className="w-6 shrink-0 md:w-10 lg:w-14"
                        aria-hidden="true"
                    />
                </motion.div>

                <div className="mx-auto mt-12 flex w-full max-w-[1680px] items-center gap-6 px-6 md:px-10 lg:px-14">
                    <span className="type-label numeric text-mist shrink-0">
                        {pad(active + 1)}{' '}
                        <span className="text-line-strong">/</span>{' '}
                        {pad(projects.length)}
                    </span>

                    <div className="bg-line h-px flex-1">
                        <motion.div
                            className="bg-bronze h-px origin-left"
                            style={{ scaleX: progress }}
                        />
                    </div>

                    <span className="type-label text-mist shrink-0">
                        {t('common.scroll')}
                    </span>
                </div>
            </div>
        </div>
    );
}

/* ==========================================================================
   Touch and reduced-motion: a plain scroller you can drag
   ========================================================================== */

function DragTrack({ projects }: FeaturedWorkProps) {
    const { t } = useTranslation();
    const trackRef = useRef<HTMLDivElement>(null);
    const [progress, setProgress] = useState(0);
    const [active, setActive] = useState(0);

    const measure = useCallback(() => {
        const el = trackRef.current;
        if (!el) return;

        const max = el.scrollWidth - el.clientWidth;
        setProgress(max > 0 ? el.scrollLeft / max : 0);

        const marker = el.scrollLeft + el.clientWidth * 0.22;
        const items = Array.from(
            el.querySelectorAll<HTMLElement>('[data-plate]'),
        );
        let nearest = 0;
        let best = Infinity;
        items.forEach((item, i) => {
            const d = Math.abs(item.offsetLeft - marker);
            if (d < best) {
                best = d;
                nearest = i;
            }
        });
        setActive(nearest);
    }, []);

    useEffect(() => {
        const el = trackRef.current;
        if (!el) return;

        measure();
        el.addEventListener('scroll', measure, { passive: true });
        const ro = new ResizeObserver(measure);
        ro.observe(el);

        return () => {
            el.removeEventListener('scroll', measure);
            ro.disconnect();
        };
    }, [measure]);

    const step = (direction: 1 | -1) => {
        const el = trackRef.current;
        if (!el) return;
        const item = el.querySelector<HTMLElement>('[data-plate]');
        const distance = item ? item.offsetWidth + 40 : el.clientWidth * 0.6;
        el.scrollBy({ left: distance * direction, behavior: 'smooth' });
    };

    const drag = useRef({
        active: false,
        startX: 0,
        startScroll: 0,
        moved: false,
    });

    const onPointerDown = (e: React.PointerEvent) => {
        if (e.pointerType === 'touch') return;
        const el = trackRef.current;
        if (!el) return;
        drag.current = {
            active: true,
            startX: e.clientX,
            startScroll: el.scrollLeft,
            moved: false,
        };
        el.setPointerCapture(e.pointerId);
    };

    const onPointerMove = (e: React.PointerEvent) => {
        const el = trackRef.current;
        if (!drag.current.active || !el) return;
        const dx = e.clientX - drag.current.startX;
        if (Math.abs(dx) > 4) drag.current.moved = true;
        el.scrollLeft = drag.current.startScroll - dx;
    };

    const endDrag = (e: React.PointerEvent) => {
        const el = trackRef.current;
        if (!drag.current.active || !el) return;
        drag.current.active = false;
        if (el.hasPointerCapture(e.pointerId))
            el.releasePointerCapture(e.pointerId);
    };

    // A drag that travelled shouldn't also open the project underneath it.
    const swallowClick = (e: React.MouseEvent) => {
        if (drag.current.moved) {
            e.preventDefault();
            drag.current.moved = false;
        }
    };

    return (
        <div className="relative">
            <div
                ref={trackRef}
                onPointerDown={onPointerDown}
                onPointerMove={onPointerMove}
                onPointerUp={endDrag}
                onPointerCancel={endDrag}
                className="no-scrollbar flex items-start gap-10 overflow-x-auto overscroll-x-contain px-6 pb-4 md:px-10 lg:px-14"
            >
                {projects.map((project, i) => (
                    <WorkPlate
                        key={project.id}
                        project={project}
                        index={i}
                        onClick={swallowClick}
                    />
                ))}
                <div
                    className="w-6 shrink-0 md:w-10 lg:w-14"
                    aria-hidden="true"
                />
            </div>

            <div className="mx-auto mt-10 flex max-w-[1680px] items-center gap-6 px-6 md:px-10 lg:px-14">
                <span className="type-label numeric text-mist shrink-0">
                    {pad(active + 1)}{' '}
                    <span className="text-line-strong">/</span>{' '}
                    {pad(projects.length)}
                </span>

                <div className="bg-line h-px flex-1">
                    <div
                        className="bg-bronze h-px origin-left transition-transform duration-200 ease-out"
                        style={{
                            transform: `scaleX(${Math.max(progress, 0.02)})`,
                        }}
                    />
                </div>

                <div className="flex shrink-0 gap-2">
                    <button
                        type="button"
                        onClick={() => step(-1)}
                        aria-label={t('common.previous_projects')}
                        className="border-line text-chalk hover:border-bronze hover:bg-bronze hover:text-obsidian flex h-11 w-11 items-center justify-center border transition-colors duration-300"
                    >
                        ←
                    </button>
                    <button
                        type="button"
                        onClick={() => step(1)}
                        aria-label={t('common.more_projects')}
                        className="border-line text-chalk hover:border-bronze hover:bg-bronze hover:text-obsidian flex h-11 w-11 items-center justify-center border transition-colors duration-300"
                    >
                        →
                    </button>
                </div>
            </div>
        </div>
    );
}

/* ========================================================================== */

function WorkPlate({
    project,
    index,
    driftX,
    onClick,
}: {
    project: ProjectCardType;
    index: number;
    driftX?: MotionValue<string>;
    onClick?: (e: React.MouseEvent) => void;
}) {
    const { t, path } = useTranslation();
    const r = RHYTHM[index % RHYTHM.length];

    return (
        <article
            data-plate
            className={cn(
                'group w-[78vw] shrink-0 sm:w-[56vw] md:w-[42vw]',
                r.width,
                r.offset,
            )}
        >
            <Link
                href={path(`/projects/${project.slug}`)}
                onClick={onClick}
                className="block"
                draggable={false}
            >
                {/* No clip-reveal here: plates start outside the horizontal
                    viewport, where an in-view trigger would leave them masked. */}
                <Plate
                    src={project.cover_image}
                    alt={project.title}
                    seed={project.slug}
                    sizes="(min-width: 1024px) 40vw, 78vw"
                    priority={index < 3}
                    parallax={0}
                    reveal={false}
                    driftX={driftX}
                    className={r.ratio}
                />

                <div className="border-line group-hover:border-bronze mt-6 border-t pt-5 transition-colors duration-500">
                    <div className="flex items-baseline gap-3">
                        <span className="type-label numeric text-mist">
                            {pad(index + 1)}
                        </span>
                        {project.category && (
                            <span className="type-label text-mist">
                                {project.category.name}
                            </span>
                        )}
                        <span className="type-label numeric text-mist ml-auto">
                            {project.year}
                        </span>
                    </div>

                    <h3 className="type-feature text-chalk mt-4">
                        {project.title}
                    </h3>

                    {project.subtitle && (
                        <p className="measure type-lead text-ash mt-3 text-pretty">
                            {project.subtitle}
                        </p>
                    )}

                    <div className="mt-5 flex items-center gap-3">
                        {(project.city || project.country) && (
                            <span className="type-micro text-mist">
                                {[project.city, project.country]
                                    .filter(Boolean)
                                    .join(', ')}
                            </span>
                        )}
                        <span className="type-label text-chalk ml-auto inline-flex items-center gap-2 opacity-0 transition-all duration-500 ease-[cubic-bezier(0.16,1,0.3,1)] group-hover:opacity-100">
                            {t('common.view')}
                            <span className="inline-block transition-transform duration-500 group-hover:translate-x-1">
                                →
                            </span>
                        </span>
                    </div>
                </div>
            </Link>
        </article>
    );
}
