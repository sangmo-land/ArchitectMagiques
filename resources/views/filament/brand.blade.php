{{--
    The studio mark for the admin panel's brand slot.

    Same geometry and same two colours as Components/site/Logo.tsx and
    public/favicon.svg — the header, the tab and the panel have to be one logo,
    so all of them move together. Logo.tsx holds the copy of record; this is the
    six-floor cut it generates with buildSlabs(6, 0.86) and buildPageFan(4),
    because the panel draws the mark at 1.75rem and the nine-floor stack greys
    out below about 40px.

    Rendered inline rather than as an <img> so the wordmark beside it is real
    text in the site's own Newsreader, and so the mark can invert. It does not
    take currentColor: a monochrome cut of a two-colour logo is a different
    logo, so dark mode swaps the custom properties the theme sets instead.
--}}
<span class="fi-brand-lockup">
    <svg
        class="fi-brand-mark"
        viewBox="0 2 101 74"
        aria-hidden="true"
        focusable="false"
    >
        {{-- The brushed binding the slabs are nested into. --}}
        <path d="M15.7 12.6 L20 8.6 L21.9 58.6 L16.3 61.2 Z" fill="var(--mark-metal)" />

        {{-- The tower: floor slabs fanning open like pages, rising to the right. --}}
        <path d="M19.6 7.4Q45.02 6.9 60.6 3.2L60.6 10.97Q45.02 14.67 19.6 15.17Z" fill="var(--mark-metal)" />
        <path d="M20.02 16.44Q46.44 15.95 62.64 12.36L62.64 20.13Q46.44 23.72 20.02 24.21Z" fill="var(--mark-metal)" />
        <path d="M20.44 25.48Q47.62 25 64.27 21.52L64.27 29.29Q47.62 32.78 20.44 33.25Z" fill="var(--mark-metal)" />
        <path d="M20.86 34.52Q48.71 34.06 65.78 30.68L65.78 38.45Q48.71 41.83 20.86 42.29Z" fill="var(--mark-metal)" />
        <path d="M21.28 43.56Q49.76 43.11 67.22 39.84L67.22 47.61Q49.76 50.89 21.28 51.33Z" fill="var(--mark-metal)" />
        <path d="M21.7 52.6Q50.78 52.17 68.6 49L68.6 56.77Q50.78 59.94 21.7 60.37Z" fill="var(--mark-metal)" />

        {{-- The fanned page edges under the tower. --}}
        <path d="M22.4 58.4Q49.43 57.5 66 54.4L66 55.06Q49.43 58.16 22.4 59.06Z" fill="var(--mark-metal)" />
        <path d="M22.75 59.95Q49.22 59.05 65.45 55.86L65.45 56.52Q49.22 59.71 22.75 60.61Z" fill="var(--mark-metal)" />
        <path d="M23.1 61.5Q49.02 60.6 64.9 57.32L64.9 57.98Q49.02 61.26 23.1 62.16Z" fill="var(--mark-metal)" />
        <path d="M23.45 63.05Q48.81 62.15 64.35 58.78L64.35 59.44Q48.81 62.81 23.45 63.71Z" fill="var(--mark-metal)" />

        {{-- The gold cover blade down the left edge; its foot runs under the swoosh. --}}
        <path d="M8.4 15.4 L15.2 11.6 L15.2 60.6 L7.2 65.6 Z" fill="var(--mark-gold)" />

        {{-- Painted over the tower's base: the prow rides under the swoosh. --}}
        <path
            d="M2.6 61.4 C5.4 69.6 14.2 73.2 26 71.6 C16.4 74.6 5.6 71.6 1 63.2 Z"
            fill="var(--mark-metal)"
        />
        <path
            d="M2.6 61.4 C5.4 69.6 14.2 73.2 26 71.6 C42.6 69.2 60.4 62.4 74 53.6 L71.4 51.2 C57.6 59.4 41.4 64.6 25.8 65.6 C16 66.2 8.4 63.4 4.6 59.2 Z"
            fill="var(--mark-gold)"
        />

        {{-- The handshake roundel, last, so its rim covers the swoosh's tip. --}}
        <circle cx="84.7" cy="53.2" r="13.9" fill="none" stroke="var(--mark-metal)" stroke-width="2.6" />
        <path d="M73.99 49.3 A11.4 11.4 0 0 1 95.41 49.3" fill="none" stroke="var(--mark-metal)" stroke-width="1.2" stroke-linecap="round" />
        <path d="M95.41 57.1 A11.4 11.4 0 0 1 73.99 57.1" fill="none" stroke="var(--mark-metal)" stroke-width="1.2" stroke-linecap="round" />
        <circle cx="71.6" cy="50.6" r="1.3" fill="var(--mark-gold)" />
        <path d="M75.9 54.7 L85.3 53.1 L86.2 58.3 L76.8 59.9 Z" fill="var(--mark-gold)" />
        <path d="M92.7 46.6 L93.7 51.8 L84.3 53.4 L83.3 48.2 Z" fill="var(--mark-gold)" />
        <rect x="80.4" y="48.9" width="9.8" height="8.4" rx="3.5" transform="rotate(-12 85.3 53.1)" fill="var(--mark-gold)" />
        <path d="M83.1 50.1 L83.1 56.1" transform="rotate(-12 85.3 53.1)" fill="none" stroke="var(--mark-metal)" stroke-width="0.9" stroke-linecap="round" />
        <path d="M85.4 50.1 L85.4 56.1" transform="rotate(-12 85.3 53.1)" fill="none" stroke="var(--mark-metal)" stroke-width="0.9" stroke-linecap="round" />
        <path d="M87.7 50.1 L87.7 56.1" transform="rotate(-12 85.3 53.1)" fill="none" stroke="var(--mark-metal)" stroke-width="0.9" stroke-linecap="round" />
    </svg>

    <span class="fi-brand-text">
        <span class="fi-brand-name">{{ $name }}</span>
        <span class="fi-brand-descriptor">{{ $descriptor }}</span>
    </span>
</span>
