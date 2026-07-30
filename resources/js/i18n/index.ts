import type { SharedProps } from '@/types/site';
import { usePage } from '@inertiajs/react';
import { useMemo } from 'react';
import {
    catalogs,
    localePath,
    translate,
    type Locale,
    type MessageKey,
    type Replacements,
} from './engine';

export * from './engine';

export interface Translator {
    /** Looks up a catalog key, interpolating `{name}` placeholders. */
    t: (key: MessageKey, replacements?: Replacements) => string;
    /** Locale-prefixes an app-relative path for use as an href. */
    path: (path: string) => string;
    locale: Locale;
    /** BCP 47 tag for Intl — 'en-GB', 'fr-FR'. */
    intl: string;
    locales: SharedProps['i18n']['locales'];
    /** This page's URL in each locale, for the switcher. Keyed by locale. */
    alternates: Record<string, string>;
    formatDate: (value?: string | null) => string;
    formatNumber: (value: number) => string;
}

/**
 * Translation, locale-aware links and locale-aware formatting for a component.
 *
 * The locale comes from the server on every response rather than from client
 * state, so it always matches the URL that was requested — a page cannot end up
 * rendering half in one language after a back-button navigation.
 */
export function useTranslation(): Translator {
    const { i18n } = usePage<SharedProps>().props;

    const locale = (
        i18n.locale in catalogs ? i18n.locale : i18n.default
    ) as Locale;
    const fallback = (i18n.default in catalogs ? i18n.default : 'en') as Locale;
    const intl =
        i18n.locales.find((entry) => entry.code === locale)?.intl ?? locale;

    return useMemo(
        () => ({
            locale,
            intl,
            locales: i18n.locales,
            alternates: i18n.alternates,

            t: (key: MessageKey, replacements?: Replacements) =>
                translate(key, locale, fallback, replacements),

            path: (path: string) => localePath(path, locale, fallback),

            formatDate: (value?: string | null) => {
                if (!value) return '';

                return new Date(value).toLocaleDateString(intl, {
                    day: 'numeric',
                    month: 'long',
                    year: 'numeric',
                });
            },

            // Thousands separators differ: 1,200 m² in English, 1 200 m² in French.
            formatNumber: (value: number) => value.toLocaleString(intl),
        }),
        [locale, fallback, intl, i18n.locales, i18n.alternates],
    );
}
