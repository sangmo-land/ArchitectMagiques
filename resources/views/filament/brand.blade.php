{{--
    The studio mark for the admin panel's brand slot.

    The artwork itself — public/images/mark.webp, the same file the site header
    carries — rather than a redraw of it, so the panel, the tab and the header
    are one logo with one file behind them. It used to be an inline SVG traced
    from the painted original and recoloured per theme; that existed because the
    public page was near-white, where the mark's brushed silver had nothing to
    reflect and its gold fell under 3:1. The page is dark now and the artwork is
    simply placed, so there is nothing left for a trace to solve.

    It carries Icons::url() for the same reason the tab icons do: replace the
    file and browsers that have it cached would otherwise keep showing the old
    one. The wordmark beside it stays real text so it can be selected, searched
    and translated.
--}}
<span class="fi-brand-lockup">
    <img
        class="fi-brand-mark"
        src="{{ \App\Support\Icons::url('/images/mark.webp') }}"
        width="560"
        height="380"
        alt=""
        aria-hidden="true"
    >

    <span class="fi-brand-text">
        <span class="fi-brand-name">{{ $name }}</span>
        <span class="fi-brand-descriptor">{{ $descriptor }}</span>
    </span>
</span>
