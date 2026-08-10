import LocaleSwitcher, {
    LocaleSwitcherWide,
} from '@/Components/site/LocaleSwitcher';
import Logo, { LogoMark } from '@/Components/site/Logo';
import { useTranslation, type MessageKey } from '@/i18n';
import { cn } from '@/lib/utils';
import type { SharedProps } from '@/types/site';
import { Link, usePage } from '@inertiajs/react';
import {
    AnimatePresence,
    motion,
    useMotionValueEvent,
    useScroll,
} from 'motion/react';
import { useEffect, useRef, useState } from 'react';

/**
 * Paths are locale-agnostic here and prefixed at render time, so the nav is
 * declared once rather than per language.
 */
const NAV: Array<{ key: MessageKey; href: string }> = [
    { key: 'nav.projects', href: '/projects' },
    { key: 'nav.about', href: '/about' },
    { key: 'nav.services', href: '/services' },
    { key: 'nav.news', href: '/news' },
];

interface HeaderProps {
    /** Pages that open on a full-bleed image need light chrome until scrolled. */
    overImage?: boolean;
}

export default function Header({ overImage = false }: HeaderProps) {
    const { url } = usePage();
    const { settings } = usePage<SharedProps>().props;
    const { t, path, intl } = useTranslation();
    const { scrollY } = useScroll();
    const [condensed, setCondensed] = useState(false);
    const [open, setOpen] = useState(false);
    const time = useStudioTime(intl);
    const headerRef = useRef<HTMLElement>(null);

    useMotionValueEvent(scrollY, 'change', (latest) =>
        setCondensed(latest > 48),
    );

    // Publish the bar's own height so sticky elements underneath it (the
    // portfolio filters) can park below it instead of behind it. Measured
    // rather than hardcoded, and it has to stay measured: the bar is shorter
    // on mobile, and it is much shorter once `condensed` steps the logo down,
    // so this is now a scroll-dependent value and not a constant per
    // breakpoint. The observer catches every frame of that transition, so the
    // sticky elements ride it down rather than jumping at the end.
    useEffect(() => {
        const el = headerRef.current;
        if (!el) return;

        const publish = () =>
            document.documentElement.style.setProperty(
                '--header-h',
                `${Math.round(el.getBoundingClientRect().height)}px`,
            );

        publish();
        const ro = new ResizeObserver(publish);
        ro.observe(el);

        return () => ro.disconnect();
    }, []);

    useEffect(() => setOpen(false), [url]);

    useEffect(() => {
        document.body.style.overflow = open ? 'hidden' : '';
        return () => {
            document.body.style.overflow = '';
        };
    }, [open]);

    // `url` carries the locale prefix, so compare against the prefixed form.
    const isActive = (href: string) => {
        const localised = path(href);

        return url === localised || url.startsWith(`${localised}/`);
    };

    // Over a hero photograph the chrome is light; everywhere else it is ink.
    const inverted = overImage && !condensed && !open;

    return (
        <>
            <header
                ref={headerRef}
                className={cn(
                    'fixed inset-x-0 top-0 z-100 transition-[background-color,backdrop-filter,border-color,padding] duration-500',
                    condensed
                        ? 'lens border-line/70 border-b py-3.5'
                        : 'border-b border-transparent py-6',
                )}
            >
                {overImage && (
                    <div
                        className={cn(
                            'scrim-top pointer-events-none absolute inset-x-0 top-0 -z-10 h-32 transition-opacity duration-500',
                            // The overlay covers the photograph, so the scrim
                            // would only grey the top of a light panel.
                            condensed || open ? 'opacity-0' : 'opacity-100',
                        )}
                        aria-hidden="true"
                    />
                )}

                {/* Three zones: identity, navigation, action. A centred nav reads
                    more considered than pushing everything to the edges. */}
                <div className="mx-auto grid max-w-[1680px] grid-cols-[1fr_auto] items-center gap-8 px-6 md:px-10 lg:grid-cols-[1fr_auto_1fr] lg:px-14">
                    <Link
                        href={path('/')}
                        aria-label={t('header.home_aria', {
                            studio: settings.studio_name,
                        })}
                        className="justify-self-start"
                    >
                        <Logo inverted={inverted} condensed={condensed} />
                    </Link>

                    <nav
                        className="hidden items-center gap-9 lg:flex"
                        aria-label={t('header.primary_nav')}
                    >
                        {NAV.map((item) => (
                            <Link
                                key={item.href}
                                href={path(item.href)}
                                aria-current={
                                    isActive(item.href) ? 'page' : undefined
                                }
                                className={cn(
                                    // Never wrap: a two-line label breaks the
                                    // bar's rhythm far more visibly than a nav
                                    // sitting a few pixels off centre, and the
                                    // French labels are the longer set.
                                    'group type-label relative py-1 whitespace-nowrap transition-colors duration-300',
                                    inverted
                                        ? isActive(item.href)
                                            ? 'text-paper'
                                            : 'text-paper/70 hover:text-paper'
                                        : isActive(item.href)
                                          ? 'text-ink'
                                          : 'text-ash hover:text-ink',
                                )}
                            >
                                <SlideLabel label={t(item.key)} />
                                <span
                                    className={cn(
                                        'absolute -bottom-1.5 left-0 h-px transition-all duration-500 ease-[cubic-bezier(0.16,1,0.3,1)]',
                                        inverted ? 'bg-paper' : 'bg-ink',
                                        isActive(item.href)
                                            ? 'w-full'
                                            : 'w-0 group-hover:w-full',
                                    )}
                                />
                            </Link>
                        ))}
                    </nav>

                    <div className="hidden items-center gap-7 justify-self-end lg:flex">
                        {/* A live local clock: this is a practice in a place, not a
                            page on the internet. */}
                        <span
                            className={cn(
                                'type-label numeric flex items-center gap-2 tabular-nums transition-colors duration-500',
                                inverted ? 'text-paper/60' : 'text-mist',
                            )}
                        >
                            <span
                                className={cn(
                                    'h-1 w-1 rounded-full',
                                    inverted ? 'bg-paper/60' : 'bg-royal',
                                )}
                                aria-hidden="true"
                            />
                            {settings.city ?? t('header.studio_fallback')}
                            {time && (
                                <span
                                    aria-label={t('header.local_time', {
                                        time,
                                    })}
                                >
                                    {time}
                                </span>
                            )}
                        </span>

                        {/* Shown to everyone, by request. The panel is Filament,
                            not Inertia, and it is not locale-prefixed: a plain
                            <a> and a bare href are correct here, where
                            elsewhere they would not be. */}
                        <a
                            href="/admin"
                            className={cn(
                                'type-label transition-colors duration-500',
                                inverted
                                    ? 'text-paper/60 hover:text-paper'
                                    : 'text-royal hover:text-ink',
                            )}
                        >
                            {t('nav.admin')}
                        </a>

                        <LocaleSwitcher inverted={inverted} />

                        <Link
                            href={path('/contact')}
                            className={cn(
                                'group type-label relative overflow-hidden border px-6 py-3 transition-colors duration-500',
                                inverted
                                    ? 'border-paper/40 text-paper hover:border-paper'
                                    : 'border-line-strong text-ink hover:border-ink',
                            )}
                        >
                            {/* Fill wipes up from the base rather than cross-fading. */}
                            <span
                                className={cn(
                                    'absolute inset-0 origin-bottom scale-y-0 transition-transform duration-500 ease-[cubic-bezier(0.16,1,0.3,1)] group-hover:scale-y-100',
                                    inverted ? 'bg-paper' : 'bg-ink',
                                )}
                                aria-hidden="true"
                            />
                            <span
                                className={cn(
                                    'relative transition-colors duration-500',
                                    inverted
                                        ? 'group-hover:text-ink'
                                        : 'group-hover:text-paper',
                                )}
                            >
                                {t('header.enquire')}
                            </span>
                        </Link>
                    </div>

                    {/* On mobile the toggle sits outside the menu: switching
                        language is a two-tap job otherwise, and it is the one
                        control a French visitor landing on English needs first. */}
                    <div className="flex items-center gap-5 justify-self-end lg:hidden">
                        <LocaleSwitcher inverted={inverted} />

                        <button
                            type="button"
                            onClick={() => setOpen((v) => !v)}
                            className={cn(
                                'type-label flex items-center gap-3 transition-colors duration-500',
                                inverted ? 'text-paper' : 'text-ink',
                            )}
                            aria-expanded={open}
                            aria-controls="mobile-menu"
                        >
                            {open ? t('header.close') : t('header.menu')}
                            <span
                                className="flex w-6 flex-col gap-[5px]"
                                aria-hidden="true"
                            >
                                <span
                                    className={cn(
                                        'h-px w-full transition-transform duration-300',
                                        inverted ? 'bg-paper' : 'bg-ink',
                                        open && 'translate-y-[3px] rotate-45',
                                    )}
                                />
                                <span
                                    className={cn(
                                        'h-px w-full transition-transform duration-300',
                                        inverted ? 'bg-paper' : 'bg-ink',
                                        open && '-translate-y-[3px] -rotate-45',
                                    )}
                                />
                            </span>
                        </button>
                    </div>
                </div>
            </header>

            <AnimatePresence>
                {open && (
                    <motion.div
                        id="mobile-menu"
                        className="bg-paper fixed inset-0 z-90 flex flex-col px-6 pt-28 pb-10 lg:hidden"
                        initial={{ opacity: 0 }}
                        animate={{ opacity: 1 }}
                        exit={{ opacity: 0 }}
                        transition={{ duration: 0.3, ease: [0.16, 1, 0.3, 1] }}
                    >
                        <nav
                            className="flex flex-col"
                            aria-label={t('header.mobile_nav')}
                        >
                            {[
                                ...NAV,
                                {
                                    key: 'nav.contact' as const,
                                    href: '/contact',
                                },
                            ].map((item, i) => (
                                <motion.div
                                    key={item.href}
                                    initial={{ opacity: 0, y: 24 }}
                                    animate={{ opacity: 1, y: 0 }}
                                    transition={{
                                        duration: 0.6,
                                        delay: 0.05 * i,
                                        ease: [0.16, 1, 0.3, 1],
                                    }}
                                    className="border-line border-b"
                                >
                                    <Link
                                        href={path(item.href)}
                                        className="flex items-baseline justify-between py-5"
                                    >
                                        <span className="font-display text-ink text-[2.5rem] leading-none tracking-[-0.02em]">
                                            {t(item.key)}
                                        </span>
                                        <span className="type-label numeric text-mist">
                                            0{i + 1}
                                        </span>
                                    </Link>
                                </motion.div>
                            ))}
                        </nav>

                        <motion.a
                            href="/admin"
                            initial={{ opacity: 0 }}
                            animate={{ opacity: 1 }}
                            transition={{ duration: 0.6, delay: 0.28 }}
                            className="type-label text-royal mt-8 block"
                        >
                            {t('nav.admin')}
                        </motion.a>

                        <LocaleSwitcherWide className="border-line mt-10 border-t pt-8" />

                        <motion.div
                            initial={{ opacity: 0 }}
                            animate={{ opacity: 1 }}
                            transition={{ duration: 0.6, delay: 0.32 }}
                            className="mt-auto flex items-end justify-between gap-6 pt-12"
                        >
                            <div>
                                <p className="type-label text-mist">
                                    {t('header.studio_fallback')}
                                </p>
                                <p className="type-body text-ash mt-3">
                                    {[settings.city, settings.country]
                                        .filter(Boolean)
                                        .join(', ')}
                                    {time && (
                                        <span className="numeric">
                                            {' '}
                                            · {time}
                                        </span>
                                    )}
                                </p>
                                {settings.email && (
                                    <a
                                        href={`mailto:${settings.email}`}
                                        className="type-body text-ink mt-1 block underline-offset-4 hover:underline"
                                    >
                                        {settings.email}
                                    </a>
                                )}
                            </div>

                            <LogoMark className="opacity-30" />
                        </motion.div>
                    </motion.div>
                )}
            </AnimatePresence>
        </>
    );
}

/**
 * Hover swaps the label for an identical copy sliding in from below, which
 * reads as a mechanism rather than a colour change.
 */
function SlideLabel({ label }: { label: string }) {
    return (
        <span className="relative block overflow-hidden">
            <span className="block transition-transform duration-500 ease-[cubic-bezier(0.16,1,0.3,1)] group-hover:-translate-y-full">
                {label}
            </span>
            <span
                className="absolute inset-0 block translate-y-full transition-transform duration-500 ease-[cubic-bezier(0.16,1,0.3,1)] group-hover:translate-y-0"
                aria-hidden="true"
            >
                {label}
            </span>
        </span>
    );
}

/**
 * Wall clock for the studio's own timezone, to the minute.
 *
 * Formatted in the active locale — 24-hour either way here, but the separator
 * and digit shaping are the locale's to decide, not ours.
 */
function useStudioTime(intl: string): string | null {
    const [time, setTime] = useState<string | null>(null);

    useEffect(() => {
        const format = new Intl.DateTimeFormat(intl, {
            hour: '2-digit',
            minute: '2-digit',
            hour12: false,
            timeZone: 'Africa/Douala',
        });

        const tick = () => setTime(format.format(new Date()));
        tick();

        const id = window.setInterval(tick, 20_000);
        return () => window.clearInterval(id);
    }, [intl]);

    return time;
}
