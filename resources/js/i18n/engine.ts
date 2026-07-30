import en, { type Messages } from './en';
import fr from './fr';

/*
 * The translation engine: catalog lookup, plural selection, interpolation and
 * locale-aware paths.
 *
 * Deliberately free of React and Inertia imports so the rules can be exercised
 * on their own — see `useTranslation` in ./index.ts for the component-facing
 * wrapper.
 *
 * Hand-rolled rather than i18next, for one reason: `fr.ts` is declared as
 * `Messages`, which is `typeof en`. A key that exists in English and not in
 * French — or a typo in either — is a compile error, so `npm run typecheck` is
 * the completeness check for the whole catalog. No runtime key-missing warnings
 * to notice in production, and no dependency.
 *
 * Both catalogs ship in the bundle. They are a few kB of strings, and having
 * the default locale present at runtime is what makes per-key fallback work.
 */

export const catalogs = { en, fr };

export type Locale = keyof typeof catalogs;

/** The catalog shape. `en` is the source of truth; `fr` is checked against it. */
export type { Messages };

/*
 * Dot-path keys, derived from the catalog so `t()` autocompletes and rejects
 * anything that isn't a real string in the tree.
 */
type Leaf<K extends string, Rest extends string> = Rest extends ''
    ? K
    : `${K}.${Rest}`;

type Paths<T> = T extends string
    ? ''
    : { [K in keyof T & string]: Leaf<K, Paths<T[K]>> }[keyof T & string];

export type MessageKey = Paths<Messages>;

export type Replacements = Record<string, string | number>;

/**
 * Which plural form a count selects, per locale.
 *
 * French is not simply "1 vs many": it keeps the singular for zero, so
 * "0 projet" is correct and "0 projets" is not. This is exactly the sort of
 * thing that looks fine to an English reviewer and wrong to a French one.
 */
const PLURAL_FORM: Record<Locale, (count: number) => number> = {
    en: (count) => (count === 1 ? 0 : 1),
    fr: (count) => (Math.abs(count) < 2 ? 0 : 1),
};

function lookup(catalog: unknown, key: string): string | undefined {
    const value = key
        .split('.')
        .reduce<unknown>(
            (node, segment) =>
                node && typeof node === 'object'
                    ? (node as Record<string, unknown>)[segment]
                    : undefined,
            catalog,
        );

    return typeof value === 'string' ? value : undefined;
}

/**
 * Picks a plural form from a `singular|plural` string.
 *
 * Only applied when a `count` replacement is present, so a message that
 * legitimately contains a pipe is left alone unless it is being counted.
 */
export function plural(message: string, count: number, locale: Locale): string {
    const forms = message.split('|');

    if (forms.length < 2) {
        return message;
    }

    const index = PLURAL_FORM[locale](count);

    return forms[Math.min(index, forms.length - 1)];
}

export function interpolate(
    message: string,
    replacements: Replacements,
): string {
    return message.replace(/\{(\w+)\}/g, (match, name: string) =>
        name in replacements ? String(replacements[name]) : match,
    );
}

/**
 * Resolves a key in a locale, falling back to the default locale per key so a
 * gap degrades to the other language rather than to a raw dot-path.
 */
export function translate(
    key: MessageKey,
    locale: Locale,
    fallbackLocale: Locale,
    replacements: Replacements = {},
): string {
    const message =
        lookup(catalogs[locale], key) ?? lookup(catalogs[fallbackLocale], key);

    if (message === undefined) {
        // Unreachable while the types hold; guards against a hand-built key.
        return key;
    }

    const counted =
        typeof replacements.count === 'number'
            ? plural(message, replacements.count, locale)
            : message;

    return interpolate(counted, replacements);
}

/**
 * Prefixes an app-relative path with the locale.
 *
 * The default locale is unprefixed — `/projects` is English, `/fr/projects` is
 * French — which is what keeps the site's original URLs valid. Mirrors
 * App\Support\Locales::prefix() on the server; the two have to agree.
 */
export function localePath(
    path: string,
    locale: Locale,
    defaultLocale: Locale,
): string {
    if (locale === defaultLocale) {
        return path;
    }

    // '/' would otherwise produce '/fr/'.
    return path === '/' ? `/${locale}` : `/${locale}${path}`;
}
