import { useEffect, useState } from 'react';

/**
 * Subscribes to a media query.
 *
 * Starts `false` and syncs in an effect rather than reading `matchMedia`
 * during render: the first paint has to be the same on every device, and the
 * narrow branch is the safe one to start from — a phone that briefly renders
 * the desktop treatment shows a badly cropped image, while a desktop that
 * briefly renders the phone treatment shows a correct one.
 */
export function useMediaQuery(query: string): boolean {
    const [matches, setMatches] = useState(false);

    useEffect(() => {
        const mq = window.matchMedia(query);
        const sync = () => setMatches(mq.matches);

        sync();
        mq.addEventListener('change', sync);

        return () => mq.removeEventListener('change', sync);
    }, [query]);

    return matches;
}
