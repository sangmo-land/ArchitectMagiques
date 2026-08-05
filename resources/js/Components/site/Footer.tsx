import Reveal from '@/Components/site/Reveal';
import { useTranslation, type MessageKey } from '@/i18n';
import type { SharedProps } from '@/types/site';
import { Link, usePage } from '@inertiajs/react';

const NAV: Array<{ key: MessageKey; href: string }> = [
    { key: 'nav.projects', href: '/projects' },
    { key: 'nav.about', href: '/about' },
    { key: 'nav.services', href: '/services' },
    { key: 'nav.news', href: '/news' },
    { key: 'nav.contact', href: '/contact' },
];

/**
 * The one inverted block on the site. A dark foot anchors a light page and
 * gives the closing call to action somewhere to land.
 */
export default function Footer() {
    const { settings } = usePage<SharedProps>().props;
    const { t, path, locale, locales, alternates } = useTranslation();
    const year = new Date().getFullYear();

    return (
        <footer className="bg-pitch text-paper relative">
            <div className="mx-auto max-w-[1680px] px-6 py-20 md:px-10 md:py-28 lg:px-14">
                <Reveal>
                    <Link
                        href={path('/contact')}
                        className="group border-paper/15 block border-b pb-14"
                    >
                        <span className="type-label text-paper/45">
                            {t('footer.start_conversation')}
                        </span>
                        <span className="type-hero mt-7 block">
                            {t('footer.build_lead')}
                            <span className="text-paper/70 italic">
                                {' '}
                                {t('footer.build_accent')}
                            </span>
                            <span className="ml-5 inline-block align-middle text-[0.5em] transition-transform duration-700 ease-[cubic-bezier(0.16,1,0.3,1)] group-hover:translate-x-5">
                                →
                            </span>
                        </span>
                    </Link>
                </Reveal>

                <div className="mt-16 grid gap-12 md:grid-cols-2 lg:grid-cols-4">
                    <div>
                        <h2 className="type-label text-paper/45">
                            {t('footer.studio')}
                        </h2>
                        <address className="type-body text-paper/75 mt-5 space-y-1 not-italic">
                            {settings.address && (
                                <p className="whitespace-pre-line">
                                    {settings.address}
                                </p>
                            )}
                            {(settings.city || settings.country) && (
                                <p>
                                    {[settings.city, settings.country]
                                        .filter(Boolean)
                                        .join(', ')}
                                </p>
                            )}
                        </address>
                        {settings.opening_hours && (
                            <p className="type-micro text-paper/45 mt-4">
                                {settings.opening_hours}
                            </p>
                        )}
                    </div>

                    <div>
                        <h2 className="type-label text-paper/45">
                            {t('footer.contact')}
                        </h2>
                        <ul className="type-body mt-5 space-y-2">
                            {settings.email && (
                                <li>
                                    <a
                                        href={`mailto:${settings.email}`}
                                        className="text-paper/75 hover:text-paper underline-offset-4 transition-colors hover:underline"
                                    >
                                        {settings.email}
                                    </a>
                                </li>
                            )}
                            {/* Each number is its own dialable link — one
                                `tel:` holding both would dial neither. */}
                            {[settings.phone, settings.phone_secondary]
                                .filter((n): n is string => Boolean(n))
                                .map((number) => (
                                    <li key={number}>
                                        <a
                                            href={`tel:${number.replace(/[\s-]+/g, '')}`}
                                            className="numeric text-paper/75 hover:text-paper underline-offset-4 transition-colors hover:underline"
                                        >
                                            {number}
                                        </a>
                                    </li>
                                ))}
                        </ul>
                    </div>

                    <div>
                        <h2 className="type-label text-paper/45">
                            {t('footer.navigate')}
                        </h2>
                        <ul className="type-body mt-5 space-y-2">
                            {NAV.map((item) => (
                                <li key={item.href}>
                                    <Link
                                        href={path(item.href)}
                                        className="text-paper/75 hover:text-paper underline-offset-4 transition-colors hover:underline"
                                    >
                                        {t(item.key)}
                                    </Link>
                                </li>
                            ))}
                        </ul>
                    </div>

                    <div>
                        <h2 className="type-label text-paper/45">
                            {t('footer.follow')}
                        </h2>
                        <ul className="type-body mt-5 space-y-2">
                            {Object.entries(settings.socials ?? {}).map(
                                ([name, href]) => (
                                    <li key={name}>
                                        <a
                                            href={href}
                                            target="_blank"
                                            rel="noreferrer noopener"
                                            className="text-paper/75 hover:text-paper underline-offset-4 transition-colors hover:underline"
                                        >
                                            {name}
                                        </a>
                                    </li>
                                ),
                            )}
                        </ul>
                    </div>
                </div>

                <div className="border-paper/12 type-micro text-paper/45 mt-20 flex flex-col gap-4 border-t pt-8 sm:flex-row sm:items-center sm:justify-between">
                    <div className="flex flex-col gap-1">
                        <p>
                            © {year} {settings.studio_name}
                            {settings.founded_year
                                ? ` — ${t('footer.established', { year: settings.founded_year })}`
                                : ''}
                        </p>

                        {/* Trade register and taxpayer numbers. Both are
                            identifiers rather than prose, so they keep their
                            Cameroonian labels in either language. */}
                        {(settings.registration_number ||
                            settings.tax_number) && (
                            <p className="numeric text-paper/35">
                                {[
                                    settings.registration_number &&
                                        `${t('footer.registration_number')} ${settings.registration_number}`,
                                    settings.tax_number &&
                                        `${t('footer.tax_number')} ${settings.tax_number}`,
                                ]
                                    .filter(Boolean)
                                    .join(' · ')}
                            </p>
                        )}
                    </div>

                    {/* A second, spelled-out switcher at the foot of the page:
                        someone who has read to the bottom in the wrong language
                        shouldn't have to scroll back up to change it. Styled for
                        the inverted block rather than reusing the light one. */}
                    {locales.length > 1 &&
                        Object.keys(alternates).length > 0 && (
                            <nav
                                className="flex items-center gap-3"
                                aria-label={t('header.language')}
                            >
                                {locales.map((option, i) => (
                                    <span
                                        key={option.code}
                                        className="flex items-center gap-3"
                                    >
                                        {i > 0 && (
                                            <span
                                                className="bg-paper/20 h-3 w-px"
                                                aria-hidden="true"
                                            />
                                        )}
                                        {option.code === locale ||
                                        !alternates[option.code] ? (
                                            <span
                                                aria-current="true"
                                                className="text-paper/80"
                                            >
                                                {option.native}
                                            </span>
                                        ) : (
                                            <Link
                                                href={alternates[option.code]}
                                                preserveScroll={false}
                                                preserveState={false}
                                                hrefLang={option.code}
                                                lang={option.code}
                                                className="hover:text-paper underline-offset-4 transition-colors hover:underline"
                                            >
                                                {option.native}
                                            </Link>
                                        )}
                                    </span>
                                ))}
                            </nav>
                        )}

                    <p className="font-display text-paper/70 italic">
                        {settings.tagline}
                    </p>
                </div>
            </div>
        </footer>
    );
}
