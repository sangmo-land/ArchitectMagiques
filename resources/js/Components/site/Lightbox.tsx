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

    const go = useCallback(
        (delta: number) => {
            if (index === null || images.length === 0) return;
            // Wraps, so the gallery has no dead ends at either edge.
            onIndexChange((index + delta + images.length) % images.length);
        },
        [index, images.length, onIndexChange],
    );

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
                    onIndexChange(0);
                    break;
                case 'End':
                    event.preventDefault();
                    onIndexChange(images.length - 1);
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
    }, [open, go, onClose, onIndexChange, images.length]);

    // Lock the page behind the viewer. Lenis runs its own scroll loop, so
    // `overflow: hidden` alone would not stop it — it has to be told.
    useEffect(() => {
        if (!open) return;

        returnFocusRef.current = document.activeElement as HTMLElement | null;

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
                    className="bg-pitch fixed inset-0 z-200 flex flex-col focus:outline-none"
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
                        <p className="type-label numeric text-paper/55 tabular-nums">
                            <span className="text-paper">
                                {String((index ?? 0) + 1).padStart(2, '0')}
                            </span>
                            {' / '}
                            {String(images.length).padStart(2, '0')}
                        </p>

                        <div className="flex items-center gap-1">
                            <button
                                type="button"
                                onClick={() => setZoomed((v) => !v)}
                                aria-pressed={zoomed}
                                className="type-label text-paper/60 hover:text-paper px-4 py-3 transition-colors duration-300"
                            >
                                {zoomed
                                    ? t('lightbox.zoom_out')
                                    : t('lightbox.zoom_in')}
                            </button>

                            <button
                                type="button"
                                onClick={onClose}
                                className="type-label text-paper/60 hover:text-paper flex items-center gap-2.5 px-4 py-3 transition-colors duration-300"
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

                        <AnimatePresence mode="wait" initial={false}>
                            <motion.div
                                key={current.id}
                                className="relative flex h-full w-full items-center justify-center px-4 md:px-20"
                                initial={
                                    reduced
                                        ? false
                                        : { opacity: 0, scale: 0.98 }
                                }
                                animate={{ opacity: 1, scale: 1 }}
                                exit={
                                    reduced
                                        ? undefined
                                        : { opacity: 0, scale: 0.99 }
                                }
                                transition={{
                                    duration: reduced ? 0 : 0.42,
                                    ease: [0.16, 1, 0.3, 1],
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
                            >
                                {url ? (
                                    <img
                                        src={url}
                                        alt={alt}
                                        draggable={false}
                                        decoding="async"
                                        onClick={() => setZoomed((v) => !v)}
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
                                    <p className="type-body text-paper/60">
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
                    </div>

                    {/* --- Caption and filmstrip ----------------------- */}
                    <footer className="relative z-10 shrink-0 px-5 pb-5 md:px-8 md:pb-7">
                        <p className="type-micro text-paper/60 mx-auto min-h-[1.5em] max-w-[70ch] text-center text-balance">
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
                                        onClick={() => onIndexChange(i)}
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
                                            <span className="bg-slate block h-full w-full" />
                                        )}

                                        {/* Royal marks the active one — it is
                                            the accent that carries meaning. */}
                                        <span
                                            className={cn(
                                                'absolute inset-x-0 bottom-0 h-0.5 transition-colors duration-300',
                                                i === index
                                                    ? 'bg-royal-soft'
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
                'group text-paper/50 hover:text-paper absolute top-1/2 z-10 hidden -translate-y-1/2 px-5 py-8 transition-colors duration-300 md:block',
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
