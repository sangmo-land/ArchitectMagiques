import { clsx, type ClassValue } from 'clsx';
import { twMerge } from 'tailwind-merge';

export function cn(...inputs: ClassValue[]) {
    return twMerge(clsx(inputs));
}

/**
 * Filament stores uploads as disk-relative paths; the public site serves them
 * through the storage symlink.
 */
export function media(path?: string | null): string | null {
    if (!path) return null;
    if (/^(https?:)?\/\//.test(path)) return path;

    return `/storage/${path.replace(/^\/+/, '')}`;
}

export function formatDate(value?: string | null): string {
    if (!value) return '';

    return new Date(value).toLocaleDateString('en-GB', {
        day: 'numeric',
        month: 'long',
        year: 'numeric',
    });
}

export function formatYear(value?: string | null): string {
    if (!value) return '';

    return new Date(value).getFullYear().toString();
}

/** Zero-pads an index for the editorial "01 / 02 / 03" numbering. */
export function pad(n: number): string {
    return n.toString().padStart(2, '0');
}

/**
 * Deterministic 0-1 value from a string, so generated placeholder artwork is
 * stable for a given project rather than reshuffling on every render.
 */
export function seedFrom(input: string): number {
    let hash = 0;
    for (let i = 0; i < input.length; i++) {
        hash = (hash << 5) - hash + input.charCodeAt(i);
        hash |= 0;
    }

    return Math.abs(hash % 1000) / 1000;
}
