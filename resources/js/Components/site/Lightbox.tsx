import { useTranslation } from '@/i18n';
import { cn, media } from '@/lib/utils';
import type { ProjectImage } from '@/types/site';
import { useLenis } from 'lenis/react';
import { AnimatePresence, motion, useReducedMotion } from 'motion/react';
import { useCallback, useEffect, useRef, useState } from 'react';

interface LightboxProps {
    images: ProjectImage[];
    /** The image being viewed, or null when the viewer is closed. */
    index: number | null;
    onIndexChange: (index: number) => void;
    onClose: () => void;
    /** Project title, used to caption images that carry no alt of their own. */
    title: string;
}

/** How far a drag has to travel before it counts as a page turn. */
const SWIPE_THRESHOLD = 70;

/**
 * A press longer than this is someone holding the photograph still, not tapping
 * it. Without the distinction a touch-hold would pause the slideshow and zoom
 * in at the same time.
 */
const HOLD_MS = 250;

/**
 * The outgoing and incoming photographs travel together: the new one is already
 * on its way in as the old one leaves, so the frame is never empty. `mode="wait"`
 * would hold the dark stage for the whole of the exit before starting the enter.
 */
const SLIDE = {
    enter: (direction: number) => ({
        x: direction > 0 ? '100%' : '-100%',
        opacity: 0,
    }),
    center: { x: '0%', opacity: 1 },
    exit: (direction: number) => ({
        x: direction > 0 ? '-100%' : '100%',
        opacity: 0,
    }),
};

/**
 * Full-screen viewer for a project's photography.
 *
 * The grid crops every plate to a layout slot; this shows the photographs
 * whole. That is the point of it — `object-contain`, not `cover`, so nothing
 * is cut off, and the frame is the one surface on the site that goes dark
 * (`pitch`, the footer's colour) because a lit photograph wants a dark room.
 */
export default function Lightbox({
    images,
    index,
    onIndexChange,
    onClose,
    title,
}: LightboxProps) {
    const { t } = useTranslation();
    const reduced = useReducedMotion();
    const lenis = useLenis();

    const open = index !== null;
    const current = open ? images[index] : null;

    const dialogRef = useRef<HTMLDivElement>(null);
    const stripRef = useRef<HTMLDivElement>(null);
    // Whatever had focus before the viewer opened, so it can be handed back.
    const returnFocusRef = useRef<HTMLElement | null>(null);

    const [zoomed, setZoomed] = useState(false);
    const [origin, setOrigin] = useState('50% 50%');

    // Which way the next photograph travels. Held in state rather than derived
    // from the index, because wrapping from the last image to the first has to
    // read as forward and index arithmetic alone would send it backwards.
    const [direction, setDirection] = useState(1);

    const [playing, setPlaying] = useState(true);
    // Hover and press are tracked separately: a mouse pauses by resting on the
    // photograph, a finger by staying down on it, and the two end on different
    // events.
    const [hovering, setHovering] = useState(false);
    const [pressing, setPressing] = useState(false);
    const pressStartedAt = useRef(0);

    const select = useCallback(
        (next: number, towards: number) => {
            setDirection(towards);
            onIndexChange(next);
        },
        [onIndexChange],
    );

    const go = useCallback(
        (delta: number) => {
            if (index === null || images.length === 0) return;
            // Wraps, so the gallery has no dead ends at either edge.
            select(
                (index + delta + images.length) % images.length,
                Math.sign(delta) || 1,
            );
        },
        [index, images.length, select],
    );

    // Autoplay is off for anyone who asked for less motion, and pointless for a
    // single photograph.
    const autoplay = playing && images.length > 1 && !reduced;
    // Holding the picture still stops the clock. So does zooming: nobody wants
    // the frame to turn while they are reading a detail.
    const paused = hovering || pressing || zoomed;

    // A new photograph always opens un-zoomed; carrying a zoom across would
    // drop the next one mid-crop with no indication of where you are in it.
    useEffect(() => {
        setZoomed(false);
        setOrigin('50% 50%');
    }, [index]);

    // Keyboard: the whole viewer is operable without a pointer.
    useEffect(() => {
        if (!open) return;

        const onKey = (event: KeyboardEvent) => {
            switch (event.key) {
                case 'Escape':
                    event.preventDefault();
                    onClose();
                    break;
                case 'ArrowRight':
                    event.preventDefault();
                    go(1);
                    break;
                case 'ArrowLeft':
                    event.preventDefault();
                    go(-1);
                    break;
                case 'Home':
                    event.preventDefault();
                    select(0, -1);
                    break;
                case 'End':
                    event.preventDefault();
                    select(images.length - 1, 1);
                    break;
                case 'Tab': {
                    // Focus stays inside the dialog while it is open.
                    const focusable =
                        dialogRef.current?.querySelectorAll<HTMLElement>(
                            'button:not([disabled]), [href], [tabindex]:not([tabindex="-1"])',
                        );
                    if (!focusable || focusable.length === 0) return;

                    const first = focusable[0];
                    const last = focusable[focusable.length - 1];

                    if (event.shiftKey && document.activeElement === first) {
                        event.preventDefault();
                        last.focus();
                    } else if (
                        !event.shiftKey &&
                        document.activeElement === last
                    ) {
                        event.preventDefault();
                        first.focus();
                    }
                    break;
                }
            }
        };

        window.addEventListener('keydown', onKey);
        return () => window.removeEventListener('keydown', onKey);
    }, [open, go, onClose, select, images.length]);

    // A finger can lift anywhere — off the photograph, off the window — and if
    // that release is missed the slideshow stays paused for good.
    useEffect(() => {
        if (!pressing) return;

        const release = () => setPressing(false);

        window.addEventListener('pointerup', release);
        window.addEventListener('pointercancel', release);

        return () => {
            window.removeEventListener('pointerup', release);
            window.removeEventListener('pointercancel', release);
        };
    }, [pressing]);

    // Lock the page behind the viewer. Lenis runs its own scroll loop, so
    // `overflow: hidden` alone would not stop it — it has to be told.
    useEffect(() => {
        if (!open) return;

        returnFocusRef.current = document.activeElement as HTMLElement | null;

        // A pause left over from the last visit would be invisible on this one.
        setPlaying(true);
        setHovering(false);
        setPressing(false);

        const previous = document.body.style.overflow;
        document.body.style.overflow = 'hidden';
        lenis?.stop();

        // Focus the dialog itself rather than a control, so a screen reader
        // announces the viewer before its buttons.
        dialogRef.current?.focus();

        return () => {
            document.body.style.overflow = previous;
            lenis?.start();
            returnFocusRef.current?.focus();
        };
    }, [open, lenis]);

    // Fetch the neighbours so a page turn is instant rather than a flash of
    // empty frame.
    useEffect(() => {
        if (index === null) return;

        for (const offset of [1, -1]) {
            const neighbour =
                images[(index + offset + images.length) % images.length];
            const url = media(neighbour?.path);
            if (!url) continue;

            const img = new Image();
            img.src = url;
        }
    }, [index, images]);

    // Keep the active thumbnail in view when the strip is longer than the
    // screen — arrow-key navigation would otherwise walk off the edge.
    useEffect(() => {
        if (index === null) return;

        stripRef.current
            ?.querySelector(`[data-thumb="${index}"]`)
            ?.scrollIntoView({
                behavior: reduced ? 'auto' : 'smooth',
                inline: 'center',
                block: 'nearest',
            });
    }, [index, reduced]);

    if (images.length === 0) return null;

    const url = media(current?.path);
    const caption = current?.caption;
    const alt =
        current?.alt ??
        t('projects.show.gallery_alt', {
            title,
            number: (index ?? 0) + 1,
        });

    return (
        <AnimatePresence>
            {open && current && (
                <motion.div
                    ref={dialogRef}
                    role="dialog"
                    aria-modal="true"
                    aria-label={t('lightbox.label', { title })}
                    tabIndex={-1}
                    className="bg-void fixed inset-0 z-200 flex flex-col focus:outline-none"
                    initial={{ opacity: 0 }}
                    animate={{ opacity: 1 }}
                    exit={{ opacity: 0 }}
                    transition={{
                        duration: reduced ? 0 : 0.32,
                        ease: [0.16, 1, 0.3, 1],
                    }}
                >
                    {/* --- Bar: counter, zoom, close -------------------
                        Above the stage: a zoomed image is scaled past its own
                        box, and a transform still takes clicks even where it
                        overflows — without this the controls stop responding
                        the moment you zoom in. */}
                    <header className="relative z-10 flex shrink-0 items-center justify-between gap-6 px-5 py-4 md:px-8 md:py-5">
                        <p className="type-label numeric text-chalk/55 tabular-nums">
                            <span className="text-chalk">
                                {String((index ?? 0) + 1).padStart(2, '0')}
                            </span>
                            {' / '}
                            {String(images.length).padStart(2, '0')}
                        </p>

                        <div className="flex items-center gap-1">
                            {/* An explicit stop, not only the hover pause: a
                                keyboard visitor has nothing to hover with, and
                                moving content needs a way to be halted. */}
                            {images.length > 1 && !reduced && (
                                <button
                                    type="button"
                                    onClick={() => setPlaying((v) => !v)}
                                    aria-pressed={!playing}
                                    className="type-label text-chalk/60 hover:text-chalk px-4 py-3 transition-colors duration-300"
                                >
                                    {playing
                                        ? t('lightbox.pause')
                                        : t('lightbox.play')}
                                </button>
                            )}

                            <button
                                type="button"
                                onClick={() => setZoomed((v) => !v)}
                                aria-pressed={zoomed}
                                className="type-label text-chalk/60 hover:text-chalk px-4 py-3 transition-colors duration-300"
                            >
                                {zoomed
                                    ? t('lightbox.zoom_out')
                                    : t('lightbox.zoom_in')}
                            </button>

                            <button
                                type="button"
                                onClick={onClose}
                                className="type-label text-chalk/60 hover:text-chalk flex items-center gap-2.5 px-4 py-3 transition-colors duration-300"
                            >
                                {t('lightbox.close')}
                                <span
                                    aria-hidden="true"
                                    className="text-base leading-none"
                                >
                                    ×
                                </span>
                            </button>
                        </div>
                    </header>

                    {/* --- Stage ---------------------------------------
                        Clipped, so a zoomed photograph stays inside the stage
                        instead of spilling over the bar and the filmstrip. */}
                    <div className="relative flex min-h-0 flex-1 items-center justify-center overflow-hidden">
                        {/* Clicking the surround closes, the way a gallery
                            visitor steps back from a picture. */}
                        <button
                            type="button"
                            aria-label={t('lightbox.close')}
                            tabIndex={-1}
                            onClick={onClose}
                            className="absolute inset-0 cursor-default"
                        />

                        {/* No `mode="wait"`: both photographs are mounted for
                            the length of the slide so one is arriving while the
                            other leaves. `custom` hands the travel direction to
                            the exit variant, which has already been unmounted
                            from the tree by the time it animates. */}
                        <AnimatePresence initial={false} custom={direction}>
                            <motion.div
                                key={current.id}
                                custom={direction}
                                variants={reduced ? undefined : SLIDE}
                                initial={reduced ? false : 'enter'}
                                animate="center"
                                exit={reduced ? undefined : 'exit'}
                                className="absolute inset-0 flex items-center justify-center px-4 md:px-20"
                                transition={{
                                    x: {
                                        duration: reduced ? 0 : 0.66,
                                        ease: [0.16, 1, 0.3, 1],
                                    },
                                    // Shorter than the travel, so the pair
                                    // crosses over without either going faint
                                    // in the middle.
                                    opacity: { duration: reduced ? 0 : 0.24 },
                                }}
                                // Swipe to turn the page, but not while zoomed
                                // — there the drag belongs to the pan.
                                drag={!zoomed && !reduced ? 'x' : false}
                                dragConstraints={{ left: 0, right: 0 }}
                                dragElastic={0.16}
                                onDragEnd={(_, info) => {
                                    if (info.offset.x < -SWIPE_THRESHOLD) go(1);
                                    else if (info.offset.x > SWIPE_THRESHOLD)
                                        go(-1);
                                }}
                                // Clicking the surround still closes; the
                                // photograph itself handles its own clicks.
                                onClick={(event) => {
                                    if (event.target === event.currentTarget)
                                        onClose();
                                }}
                            >
                                {url ? (
                                    <img
                                        src={url}
                                        alt={alt}
                                        draggable={false}
                                        decoding="async"
                                        onPointerEnter={(event) => {
                                            // Touch fires enter on tap and
                                            // never leaves; only a real pointer
                                            // can hover.
                                            if (event.pointerType === 'mouse')
                                                setHovering(true);
                                        }}
                                        onPointerLeave={() =>
                                            setHovering(false)
                                        }
                                        onPointerDown={() => {
                                            pressStartedAt.current = Date.now();
                                            setPressing(true);
                                        }}
                                        onClick={() => {
                                            // A hold was a pause, not a zoom.
                                            const heldFor =
                                                pressStartedAt.current === 0
                                                    ? 0
                                                    : Date.now() -
                                                      pressStartedAt.current;
                                            pressStartedAt.current = 0;
                                            if (heldFor > HOLD_MS) return;

                                            setZoomed((v) => !v);
                                        }}
                                        onMouseMove={(event) => {
                                            if (!zoomed) return;
                                            // Pan by pointing: the part of the
                                            // photograph under the cursor is
                                            // the part that stays put.
                                            const r =
                                                event.currentTarget.getBoundingClientRect();
                                            const x =
                                                ((event.clientX - r.left) /
                                                    r.width) *
                                                100;
                                            const y =
                                                ((event.clientY - r.top) /
                                                    r.height) *
                                                100;
                                            setOrigin(`${x}% ${y}%`);
                                        }}
                                        style={{
                                            transformOrigin: origin,
                                            transform: zoomed
                                                ? 'scale(2)'
                                                : 'scale(1)',
                                        }}
                                        className={cn(
                                            'max-h-full max-w-full object-contain transition-transform duration-500 ease-[cubic-bezier(0.16,1,0.3,1)]',
                                            zoomed
                                                ? 'cursor-zoom-out'
                                                : 'cursor-zoom-in',
                                        )}
                                    />
                                ) : (
                                    <p className="type-body text-chalk/60">
                                        {t('common.placeholder_alt')}
                                    </p>
                                )}
                            </motion.div>
                        </AnimatePresence>

                        {images.length > 1 && (
                            <>
                                <StageButton
                                    side="left"
                                    label={t('lightbox.previous')}
                                    onClick={() => go(-1)}
                                />
                                <StageButton
                                    side="right"
                                    label={t('lightbox.next')}
                                    onClick={() => go(1)}
                                />
                            </>
                        )}

                        {/* The autoplay clock, and its own read-out.

                            There is no timer beside this: the advance fires on
                            the bar's `animationend`, so pausing the animation
                            pauses the slideshow by construction. A `setTimeout`
                            running alongside a CSS animation would be two
                            clocks that drift apart the first time you hold the
                            picture still. Re-keyed on the index so each
                            photograph restarts the run. */}
                        {autoplay && (
                            <span
                                className="bg-chalk/12 pointer-events-none absolute inset-x-0 top-0 z-10 h-px"
                                aria-hidden="true"
                            >
                                <span
                                    key={index}
                                    onAnimationEnd={() => go(1)}
                                    style={{
                                        animationPlayState: paused
                                            ? 'paused'
                                            : 'running',
                                    }}
                                    className="animate-autoplay bg-bronze-soft block h-full origin-left"
                                />
                            </span>
                        )}
                    </div>

                    {/* --- Caption and filmstrip ----------------------- */}
                    <footer className="relative z-10 shrink-0 px-5 pb-5 md:px-8 md:pb-7">
                        <p className="type-micro text-chalk/60 mx-auto min-h-[1.5em] max-w-[70ch] text-center text-balance">
                            {caption}
                        </p>

                        {images.length > 1 && (
                            <div
                                ref={stripRef}
                                role="tablist"
                                aria-label={t('lightbox.thumbnails')}
                                className="no-scrollbar mt-4 flex justify-start gap-2 overflow-x-auto md:justify-center"
                            >
                                {images.map((image, i) => (
                                    <button
                                        key={image.id}
                                        type="button"
                                        role="tab"
                                        data-thumb={i}
                                        aria-selected={i === index}
                                        aria-label={t('lightbox.go_to', {
                                            number: i + 1,
                                        })}
                                        onClick={() =>
                                            select(
                                                i,
                                                i >= (index ?? 0) ? 1 : -1,
                                            )
                                        }
                                        className={cn(
                                            'relative h-12 w-16 shrink-0 overflow-hidden transition-opacity duration-300 md:h-14 md:w-20',
                                            i === index
                                                ? 'opacity-100'
                                                : 'opacity-40 hover:opacity-75',
                                        )}
                                    >
                                        {media(image.path) ? (
                                            <img
                                                src={media(image.path)!}
                                                alt=""
                                                loading="lazy"
                                                decoding="async"
                                                className="h-full w-full object-cover"
                                            />
                                        ) : (
                                            <span className="bg-steel block h-full w-full" />
                                        )}

                                        {/* Royal marks the active one — it is
                                            the accent that carries meaning. */}
                                        <span
                                            className={cn(
                                                'absolute inset-x-0 bottom-0 h-0.5 transition-colors duration-300',
                                                i === index
                                                    ? 'bg-bronze-soft'
                                                    : 'bg-transparent',
                                            )}
                                            aria-hidden="true"
                                        />
                                    </button>
                                ))}
                            </div>
                        )}
                    </footer>
                </motion.div>
            )}
        </AnimatePresence>
    );
}

/**
 * The page-turn controls. Held off the photograph itself so they never sit on
 * top of what you are looking at, and given a generous hit area.
 */
function StageButton({
    side,
    label,
    onClick,
}: {
    side: 'left' | 'right';
    label: string;
    onClick: () => void;
}) {
    return (
        <button
            type="button"
            onClick={onClick}
            aria-label={label}
            className={cn(
                'group text-chalk/50 hover:text-chalk absolute top-1/2 z-10 hidden -translate-y-1/2 px-5 py-8 transition-colors duration-300 md:block',
                side === 'left' ? 'left-1' : 'right-1',
            )}
        >
            <span
                aria-hidden="true"
                className={cn(
                    'block text-2xl leading-none transition-transform duration-500 ease-[cubic-bezier(0.16,1,0.3,1)]',
                    side === 'left'
                        ? 'group-hover:-translate-x-1'
                        : 'group-hover:translate-x-1',
                )}
            >
                {side === 'left' ? '←' : '→'}
            </span>
        </button>
    );
}
