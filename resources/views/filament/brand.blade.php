{{--
    The studio mark for the admin panel's brand slot.

    Same path data, same geometry and same two colours as
    Components/site/Logo.tsx and public/favicon.svg — the header, the tab and
    the panel have to be one logo, so all three move together. Logo.tsx holds
    the copy of record.

    Rendered inline rather than as an <img> so the wordmark beside it is real
    text in the site's own Newsreader, and so the mark can invert. It does not
    take currentColor: a monochrome cut of a two-colour logo is a different
    logo, so dark mode swaps to the -soft cuts instead, via the custom
    properties the theme sets.
--}}
<span class="fi-brand-lockup">
    <svg
        class="fi-brand-mark"
        viewBox="0 0 48 32"
        aria-hidden="true"
        focusable="false"
    >
        {{-- Peaks first: the gable is painted over them. --}}
        <path d="M27.5 5.5 L36 30 L31.6 30 L27.5 17.5 L23.4 30 L19 30 Z" fill="var(--mark-royal)" />
        <path d="M39.5 12 L46.5 30 L42.6 30 L39.5 20 L36.4 30 L32.5 30 Z" fill="var(--mark-royal)" />

        <path
            d="M13 3 L24.5 30 L18.5 30 L13 16.4 L7.5 30 L1.5 30 Z"
            fill="var(--mark-gold)"
            stroke="var(--mark-seam)"
            stroke-width="1"
            stroke-linejoin="miter"
        />

        {{-- Four panes, with the surface showing through as mullions. --}}
        <rect x="11.2" y="22.2" width="1.7" height="1.7" fill="var(--mark-gold)" />
        <rect x="13.3" y="22.2" width="1.7" height="1.7" fill="var(--mark-gold)" />
        <rect x="11.2" y="24.3" width="1.7" height="1.7" fill="var(--mark-gold)" />
        <rect x="13.3" y="24.3" width="1.7" height="1.7" fill="var(--mark-gold)" />
    </svg>

    <span class="fi-brand-text">
        <span class="fi-brand-name">{{ $name }}</span>
        <span class="fi-brand-descriptor">{{ $descriptor }}</span>
    </span>
</span>
