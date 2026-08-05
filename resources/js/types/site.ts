export interface Category {
    name: string;
    slug: string;
}

export interface ProjectCard {
    id: number;
    title: string;
    slug: string;
    subtitle: string | null;
    excerpt: string | null;
    year: number | null;
    city: string | null;
    country: string | null;
    typology: string | null;
    status?: string;
    cover_image: string | null;
    hero_image?: string | null;
    category: Category | null;
}

export interface ProjectImage {
    id: number;
    path: string;
    caption: string | null;
    alt: string | null;
    layout: 'full' | 'half' | 'third' | 'tall';
}

export interface Credit {
    role: string;
    name: string;
}

export interface Fact {
    label: string;
    value: string;
}

export interface AwardEntry {
    title: string;
    organisation: string | null;
    year: number | null;
    result: string | null;
    description?: string | null;
    project?: { title: string; slug: string } | null;
}

export interface TestimonialEntry {
    quote: string;
    author: string;
    author_role: string | null;
    author_company: string | null;
}

export interface Project extends ProjectCard {
    description: string | null;
    brief: string | null;
    approach: string | null;
    client: string | null;
    location: string | null;
    status_label: string;
    area_sqm: number | null;
    hero_image: string | null;
    credits: Credit[];
    facts: Fact[];
    images: ProjectImage[];
    awards: AwardEntry[];
    testimonials: TestimonialEntry[];
}

export interface Service {
    id: number;
    title: string;
    slug: string;
    number: string | null;
    summary: string | null;
    description?: string | null;
    deliverables?: string[] | null;
    image?: string | null;
}

export interface TeamMember {
    id: number;
    name: string;
    slug: string;
    role: string | null;
    bio: string | null;
    photo: string | null;
    email: string | null;
    linkedin_url: string | null;
    qualifications: string[] | null;
}

export interface JournalCard {
    id: number;
    title: string;
    slug: string;
    excerpt: string | null;
    cover_image: string | null;
    category: string | null;
    published_at: string | null;
    read_minutes?: number | null;
    tags?: string[];
    is_featured?: boolean;
    author?: { name: string; role: string | null } | null;
}

export interface Stat {
    value: string;
    label: string;
}

export interface SiteSettings {
    studio_name: string;
    tagline: string | null;
    email: string | null;
    phone: string | null;
    phone_secondary: string | null;
    address: string | null;
    city: string | null;
    country: string | null;
    opening_hours: string | null;
    founded_year: string | null;
    /** Trade register (NRCCM) and taxpayer (NUI) numbers, for the footer. */
    registration_number: string | null;
    tax_number: string | null;
    socials: Record<string, string>;
}

export interface LocaleOption {
    /** URL and catalog key — 'en', 'fr'. */
    code: string;
    /** English name, for `hreflang` tooling and aria labels. */
    name: string;
    /** The language's own name, shown in the switcher. */
    native: string;
    /** Two-letter form for the compact header control. */
    short: string;
    /** BCP 47 tag for Intl formatting. */
    intl: string;
}

/**
 * Locale state for the current response. Mirrors App\Support\Locales.
 */
export interface I18nProps {
    /** The locale this response was rendered in. */
    locale: string;
    /** The unprefixed locale, and the per-key fallback for the catalogs. */
    default: string;
    locales: LocaleOption[];
    /** This page's URL in every locale, keyed by locale code. */
    alternates: Record<string, string>;
}

import type { User } from '.';

/**
 * Props shared with every Inertia response by HandleInertiaRequests. Shaped to
 * satisfy Breeze's PageProps constraint, which always carries `auth`.
 */
export interface SharedProps {
    auth: { user: User | null };
    settings: SiteSettings;
    i18n: I18nProps;
    flash: { success: string | null };
    [key: string]: unknown;
}
