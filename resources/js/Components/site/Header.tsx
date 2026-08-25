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
    /**
     * Pages that open on a full-bleed photograph. On a dark page this no
     * longer swaps the chrome — the bar's type is chalk over obsidian and
     * chalk over a photograph alike, which is the single biggest saving of
     * moving the page to dark: there is no second colour scheme to keep in
     * step. All it still buys is a scrim, because a photograph can be light
     * where the page never is, and a shadow under the lockup.
     */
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

    // Over a photograph and not yet behind glass: the only state that needs
    // the lockup and the labels lifted off what is behind them.
    const onPhoto = overImage && !condensed && !open;

    return (
        <>
            <header
                ref={headerRef}
                className={cn(
                    'fixed inset-x-0 top-0 z-100 transition-[background-color,backdrop-filter,border-color,padding] duration-500',
                    condensed
                        ? 'lens border-line border-b py-3.5'
                        : 'border-b border-transparent py-6',
                )}
            >
                {overImage && (
                    <div
                        className={cn(
                            'scrim-top pointer-events-none absolute inset-x-0 top-0 -z-10 h-32 transition-opacity duration-500',
                            // The glass covers the photograph once condensed,
                            // so the scrim would only be darkening a panel
                            // that is already doing the job.
                            condensed || open ? 'opacity-0' : 'opacity-100',
                        )}
                        aria-hidden="true"
                    />
                )}

                {/* The glass pane's own edge, in the brand's colour rather than
                    a neutral hairline. It is the one piece of gold that is
                    always on screen once you start reading, and it is what ties
                    the bar to the lockup sitting on it. */}
                <span
                    className={cn(
                        'rule-gold pointer-events-none absolute inset-x-0 bottom-[-1px] h-px transition-opacity duration-500',
                        condensed ? 'opacity-55' : 'opacity-0',
                    )}
                    aria-hidden="true"
                />

                {/* Three zones: identity, navigation, action. A centred nav reads
                    more considered than pushing everything to the edges. */}
                <div className="mx-auto grid max-w-[1680px] grid-cols-[1fr_auto] items-center gap-2 px-6 sm:gap-6 md:gap-8 md:px-10 lg:grid-cols-[1fr_auto_1fr] lg:px-14">
                    <Link
                        href={path('/')}
                        aria-label={t('header.home_aria', {
                            studio: settings.studio_name,
                        })}
                        className="justify-self-start"
                    >
                        <Logo inverted={onPhoto} condensed={condensed} />
                    </Link>

                    <nav
                        className="hidden items-center gap-6 lg:flex xl:gap-9"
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
                                    isActive(item.href)
                                        ? 'text-chalk'
                                        : // Ash is the resting label on the
                                          // page, where it has obsidian behind
                                          // it. Over a photograph there is no
                                          // such guarantee — a bright sky is
                                          // exactly where a hero tends to put
                                          // the bar — so the inactive labels
                                          // come up a tier and take a shadow.
                                          onPhoto
                                          ? 'text-chalk/80 hover:text-chalk'
                                          : 'text-ash hover:text-chalk',
                                    onPhoto &&
                                        '[text-shadow:0_1px_10px_rgba(5,7,14,0.85)]',
                                )}
                            >
                                <SlideLabel label={t(item.key)} />
                                {/* The page you are on is marked in gold, not
                                    in chalk. It is the only accent in the nav,
                                    so it never has to compete to be found. */}
                                <span
                                    className={cn(
                                        'rule-gold absolute -bottom-1.5 left-0 h-px transition-all duration-500 ease-[cubic-bezier(0.16,1,0.3,1)]',
                                        isActive(item.href)
                                            ? 'w-full'
                                            : 'w-0 group-hover:w-full',
                                    )}
                                />
                            </Link>
                        ))}
                    </nav>

                    <div className="hidden items-center gap-5 justify-self-end lg:flex xl:gap-7">
                        {/* A live local clock: this is a practice in a place, not a
                            page on the internet. */}
                        <span
                            className={cn(
                                // Hidden through the band where the bar has
                                // no room: see the note on the nav gap above.
                                'type-label numeric text-mist hidden items-center gap-2 tabular-nums transition-colors duration-500 xl:flex',
                                onPhoto &&
                                    'text-platinum [text-shadow:0_1px_10px_rgba(5,7,14,0.85)]',
                            )}
                        >
                            <span
                                className="bg-gold h-1 w-1 rounded-full"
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
                        {/* Gold everywhere the bar has obsidian behind it,
                            chalk the moment it does not. The accent is safe on
                            the page — 8.6:1 — and unsafe over a photograph,
                            which is free to be a sunlit wall; gold on that
                            is under 3:1 and the brighter cut is worse, not
                            better. Over an image the distinction is carried by
                            position instead, which costs nothing. */}
                        <a
                            href="/admin"
                            className={cn(
                                'type-label transition-colors duration-500',
                                onPhoto
                                    ? 'text-chalk/80 hover:text-chalk [text-shadow:0_1px_10px_rgba(5,7,14,0.85)]'
                                    : 'text-gold hover:text-gold-soft',
                            )}
                        >
                            {t('nav.admin')}
                        </a>

                        <LocaleSwitcher inverted={onPhoto} />

                        <EnquireButton
                            href={path('/contact')}
                            label={t('header.enquire')}
                        />
                    </div>

                    {/* On mobile the toggle sits outside the menu: switching
                        language is a two-tap job otherwise, and it is the one
                        control a French visitor landing on English needs first. */}
                    <div className="flex items-center gap-5 justify-self-end lg:hidden">
                        <LocaleSwitcher inverted={onPhoto} />

                        <button
                            type="button"
                            onClick={() => setOpen((v) => !v)}
                            className="type-label text-chalk flex items-center gap-3 transition-colors duration-500"
                            aria-expanded={open}
                            aria-controls="mobile-menu"
                            aria-label={
                                open ? t('header.close') : t('header.menu')
                            }
                        >
                            <span className="hidden sm:inline">
                                {open ? t('header.close') : t('header.menu')}
                            </span>
                            <span
                                className="flex w-6 flex-col gap-[5px]"
                                aria-hidden="true"
                            >
                                <span
                                    className={cn(
                                        'bg-chalk h-px w-full transition-transform duration-300',
                                        open && 'translate-y-[3px] rotate-45',
                                    )}
                                />
                                <span
                                    className={cn(
                                        'bg-chalk h-px w-full transition-transform duration-300',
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
                        className="bg-obsidian fixed inset-0 z-90 flex flex-col overflow-hidden px-6 pt-28 pb-10 lg:hidden"
                        initial={{ opacity: 0 }}
                        animate={{ opacity: 1 }}
                        exit={{ opacity: 0 }}
                        transition={{ duration: 0.3, ease: [0.16, 1, 0.3, 1] }}
                    >
                        {/* The mark, oversized and cropped off the corner. A
                            full-screen panel of nothing but list items is the
                            one place on the site with room to show the artwork
                            at a size where the tower actually reads. */}
                        <LogoMark className="pointer-events-none absolute -right-24 -bottom-16 h-64 opacity-[0.07]" />

                        <nav
                            className="relative flex flex-col"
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
                                        className="group flex items-baseline justify-between py-5"
                                    >
                                        <span
                                            className={cn(
                                                'font-display text-[2.5rem] leading-none tracking-[-0.02em] transition-colors duration-300',
                                                isActive(item.href)
                                                    ? 'text-gold'
                                                    : 'text-chalk',
                                            )}
                                        >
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
                            className="type-label text-gold relative mt-8 block"
                        >
                            {t('nav.admin')}
                        </motion.a>

                        <LocaleSwitcherWide className="border-line relative mt-10 border-t pt-8" />

                        <motion.div
                            initial={{ opacity: 0 }}
                            animate={{ opacity: 1 }}
                            transition={{ duration: 0.6, delay: 0.32 }}
                            className="relative mt-auto pt-12"
                        >
                            <p className="type-label text-mist">
                                {t('header.studio_fallback')}
                            </p>
                            <p className="type-body text-ash mt-3">
                                {[settings.city, settings.country]
                                    .filter(Boolean)
                                    .join(', ')}
                                {time && (
                                    <span className="numeric"> · {time}</span>
                                )}
                            </p>
                            {settings.email && (
                                <a
                                    href={`mailto:${settings.email}`}
                                    className="type-body text-chalk hover:text-gold mt-1 block underline-offset-4 transition-colors hover:underline"
                                >
                                    {settings.email}
                                </a>
                            )}
                        </motion.div>
                    </motion.div>
                )}
            </AnimatePresence>
        </>
    );
}

/**
 * The site's primary button, and the shape every other filled action copies.
 *
 * Resting it is a hairline frame; hovered, gold wipes up from the base and
 * the label goes obsidian. The wipe is a scaled pseudo-element rather than a
 * background transition because a background cannot be given an origin — and
 * "fills from the bottom" is the whole gesture. The lozenge is the mark's
 * swoosh reduced to a dot, and it is the one thing that does not invert: it
 * holds through the wipe, so the button keeps a fixed point while everything
 * around it changes.
 */
function EnquireButton({ href, label }: { href: string; label: string }) {
    return (
        <Link
            href={href}
            className="group type-label border-line-strong text-chalk hover:border-gold relative inline-flex shrink-0 items-center gap-3 overflow-hidden border px-6 py-3 whitespace-nowrap transition-colors duration-500"
        >
            <span
                className="bg-gold absolute inset-0 origin-bottom scale-y-0 transition-transform duration-500 ease-[cubic-bezier(0.16,1,0.3,1)] group-hover:scale-y-100"
                aria-hidden="true"
            />
            <span
                className="bg-gold group-hover:bg-obsidian relative h-1.5 w-1.5 shrink-0 transition-[background-color,transform] duration-500 ease-[cubic-bezier(0.16,1,0.3,1)] group-hover:scale-150"
                aria-hidden="true"
            />
            <span className="group-hover:text-obsidian relative transition-colors duration-500">
                {label}
            </span>
        </Link>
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
