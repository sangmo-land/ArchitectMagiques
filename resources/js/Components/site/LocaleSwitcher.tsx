import { useTranslation } from '@/i18n';
import { cn } from '@/lib/utils';
import { Link } from '@inertiajs/react';

interface LocaleSwitcherProps {
    /**
     * Sitting over a hero photograph rather than on the page. Nothing inverts
     * — the toggle is chalk on a dark page already — but a photograph can be
     * light where the page never is, so the type takes a shadow and the
     * inactive locale is lifted a tier to hold against it.
     */
    inverted?: boolean;
    className?: string;
}

/**
 * The language toggle.
 *
 * Each locale is a real link to this same page in that language — not a button
 * that mutates client state — so it can be middle-clicked, copied, bookmarked
 * and crawled. The URLs come from the server (`i18n.alternates`), which knows
 * the route parameters and the prefix rules; guessing them in the browser by
 * string-slicing the current path breaks on the project and journal detail
 * pages.
 *
 * Two locales are shown side by side rather than in a dropdown: with exactly
 * two, a menu costs a click to reveal what could simply be visible, and the
 * pair reads as a state (EN | FR) instead of a hidden setting.
 */
export default function LocaleSwitcher({
    inverted = false,
    className,
}: LocaleSwitcherProps) {
    const { locale, locales, alternates, t } = useTranslation();

    // Nothing to switch to on routes without alternates.
    if (locales.length < 2 || Object.keys(alternates).length === 0) {
        return null;
    }

    return (
        <div
            className={cn('type-label flex items-center', className)}
            role="group"
            aria-label={t('header.language')}
        >
            {locales.map((option, i) => {
                const href = alternates[option.code];
                const isActive = option.code === locale;

                return (
                    <span key={option.code} className="flex items-center">
                        {i > 0 && (
                            <span
                                className={cn(
                                    'mx-1.5 h-3 w-px',
                                    inverted ? 'bg-chalk/40' : 'bg-line-strong',
                                )}
                                aria-hidden="true"
                            />
                        )}

                        {isActive || !href ? (
                            // The current language is stated, not offered.
                            <span
                                aria-current="true"
                                className={cn(
                                    'text-chalk py-1 transition-colors duration-500',
                                    inverted &&
                                        '[text-shadow:0_1px_10px_rgba(5,7,14,0.85)]',
                                )}
                            >
                                {option.short}
                            </span>
                        ) : (
                            <Link
                                href={href}
                                // A language change swaps every string on the
                                // page, so this is a document-level change, not
                                // a partial visit. Inertia would otherwise keep
                                // the scroll position on a page whose content
                                // just changed length.
                                preserveScroll={false}
                                preserveState={false}
                                hrefLang={option.code}
                                lang={option.code}
                                aria-label={t('header.language_switch', {
                                    language: option.native,
                                })}
                                title={option.native}
                                className={cn(
                                    'py-1 underline-offset-4 transition-colors duration-500 hover:underline',
                                    inverted
                                        ? 'text-chalk/70 hover:text-chalk [text-shadow:0_1px_10px_rgba(5,7,14,0.85)]'
                                        : 'text-mist hover:text-chalk',
                                )}
                            >
                                {option.short}
                            </Link>
                        )}
                    </span>
                );
            })}
        </div>
    );
}

/**
 * Full-width variant for the mobile menu and the footer, where there is room to
 * spell the language out and no reason to abbreviate it.
 */
export function LocaleSwitcherWide({ className }: { className?: string }) {
    const { locale, locales, alternates, t } = useTranslation();

    if (locales.length < 2 || Object.keys(alternates).length === 0) {
        return null;
    }

    return (
        <div className={className}>
            <p className="type-label text-mist">{t('header.language')}</p>

            <ul className="mt-3 flex flex-wrap gap-x-6 gap-y-2">
                {locales.map((option) => {
                    const href = alternates[option.code];
                    const isActive = option.code === locale;

                    return (
                        <li key={option.code}>
                            {isActive || !href ? (
                                <span
                                    aria-current="true"
                                    className="type-body text-chalk"
                                >
                                    {option.native}
                                </span>
                            ) : (
                                <Link
                                    href={href}
                                    preserveScroll={false}
                                    preserveState={false}
                                    hrefLang={option.code}
                                    lang={option.code}
                                    className="type-body text-ash hover:text-chalk underline-offset-4 transition-colors hover:underline"
                                >
                                    {option.native}
                                </Link>
                            )}
                        </li>
                    );
                })}
            </ul>
        </div>
    );
}
