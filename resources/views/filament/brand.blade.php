{{--
    The studio mark for the admin panel's brand slot.

    Same geometry and same two colours as Components/site/Logo.tsx and
    public/favicon.svg — the header, the tab and the panel have to be one logo,
    so all of them move together. Logo.tsx holds the copy of record; this is the
    six-floor cut it generates with buildSlabs(6, 0.72), because the panel draws
    the mark at 1.75rem and the eight-floor stack greys out below about 40px.

    Rendered inline rather than as an <img> so the wordmark beside it is real
    text in the site's own Newsreader, and so the mark can invert. It does not
    take currentColor: a monochrome cut of a two-colour logo is a different
    logo, so dark mode swaps the custom properties the theme sets instead.
--}}
<span class="fi-brand-lockup">
    <svg
        class="fi-brand-mark"
        viewBox="3 3 28 28"
        aria-hidden="true"
        focusable="false"
    >
        {{-- The gold spine down the left edge; its foot runs under the swoosh. --}}
        <path d="M4.2 5.4 L6.9 3.9 L6.9 24.6 L4.2 25.6 Z" fill="var(--mark-gold)" />

        {{-- The tower: floor slabs fanning open like pages from a binding. --}}
        <path d="M7.6 2.9Q16.58 3.04 21.2 5.2L21.2 7.59Q16.58 5.43 7.6 5.29Z" fill="var(--mark-metal)" />
        <path d="M8.04 6.22Q17.83 6.34 22.87 8.3L22.87 10.69Q17.83 8.74 8.04 8.61Z" fill="var(--mark-metal)" />
        <path d="M8.48 9.54Q18.97 9.65 24.37 11.4L24.37 13.79Q18.97 12.04 8.48 11.93Z" fill="var(--mark-metal)" />
        <path d="M8.92 12.86Q19.91 12.96 25.57 14.5L25.57 16.89Q19.91 15.35 8.92 15.25Z" fill="var(--mark-metal)" />
        <path d="M9.36 16.18Q20.56 16.27 26.34 17.6L26.34 19.99Q20.56 18.66 9.36 18.57Z" fill="var(--mark-metal)" />
        <path d="M9.8 19.5Q20.89 19.57 26.6 20.7L26.6 23.09Q20.89 21.96 9.8 21.89Z" fill="var(--mark-metal)" />

        {{-- Painted last: the swoosh passes in front of the tower's base. --}}
        <path
            d="M4 25.5 C7.4 29.5 13.2 29.9 19 27.6 C23.6 25.8 27.2 22.9 29.8 19.6 L28.6 19.2 C26 22.2 22.7 24.7 18.5 26.3 C13.2 28.3 8 27.7 5.5 24.4 Z"
            fill="var(--mark-gold)"
        />
    </svg>

    <span class="fi-brand-text">
        <span class="fi-brand-name">{{ $name }}</span>
        <span class="fi-brand-descriptor">{{ $descriptor }}</span>
    </span>
</span>
