import Footer from '@/Components/site/Footer';
import Header from '@/Components/site/Header';
import { useTranslation } from '@/i18n';
import { ReactLenis } from 'lenis/react';
import { useReducedMotion } from 'motion/react';
import type { ReactNode } from 'react';

interface SiteLayoutProps {
    children: ReactNode;
    /** Set on pages that open with a full-bleed photograph behind the header. */
    heroImage?: boolean;
}

/**
 * Persistent shell for the public site. Kept as a layout function on each page
 * so Inertia preserves the header and smooth-scroll instance across visits
 * instead of remounting them.
 */
export default function SiteLayout({
    children,
    heroImage = false,
}: SiteLayoutProps) {
    const reduced = useReducedMotion();
    const { t } = useTranslation();

    const content = (
        <div className="bg-obsidian flex min-h-screen flex-col">
            {/* Hidden until focused. The nav is long and the header is fixed,
                so a keyboard visitor would otherwise tab through all of it on
                every page before reaching what they came for. */}
            <a
                href="#main"
                className="type-label border-line-strong bg-obsidian text-chalk sr-only focus:not-sr-only focus:fixed focus:top-4 focus:left-4 focus:z-200 focus:border focus:px-5 focus:py-3"
            >
                {t('common.skip_to_content')}
            </a>

            <Header overImage={heroImage} />
            {/* tabIndex -1 so the skip link moves focus here rather than only
                scrolling to it. */}
            <main id="main" tabIndex={-1} className="flex-1 focus:outline-none">
                {children}
            </main>
            <Footer />
        </div>
    );

    // Momentum scrolling is a motion effect; users who opt out get the native
    // scroller instead.
    if (reduced) {
        return content;
    }

    return (
        <ReactLenis
            root
            options={{ lerp: 0.09, duration: 1.1, smoothWheel: true }}
        >
            {content}
        </ReactLenis>
    );
}
