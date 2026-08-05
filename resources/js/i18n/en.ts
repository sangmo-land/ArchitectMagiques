/**
 * English UI catalog — the source of truth for the site's own copy.
 *
 * `fr.ts` is typed as `typeof en`, so adding a key here makes the build fail
 * until French has it too. That is deliberate: a missing translation should
 * stop a deploy, not quietly ship as English.
 *
 * Conventions:
 *   - Values are strings only. Nested objects group them; arrays are avoided so
 *     every key is a typed dot-path.
 *   - `{name}` marks an interpolated value.
 *   - `singular|plural` marks a counted message, selected by a `count`
 *     replacement using the locale's own plural rule.
 *   - Headline halves are separate keys (`title_lead` / `title_accent`) because
 *     the second half is set in italic royal and animates on its own line. Word
 *     order differs between languages, so they cannot be concatenated blindly —
 *     each locale writes both halves to suit its own grammar.
 *
 * Editorial content — project titles, service copy, bios, journal posts — is
 * not here. That lives in the database with per-locale overrides; see
 * App\Models\Concerns\HasTranslations.
 *
 * Deliberately not `as const`: the values need to widen to `string` so that
 * `fr.ts` can satisfy this shape with different text. The keys stay exact
 * either way, which is what the completeness check relies on.
 */
const en = {
    nav: {
        projects: 'Projects',
        about: 'The firm',
        services: 'Services',
        news: 'News',
        contact: 'Contact',
        admin: 'Admin',
    },

    header: {
        enquire: 'Enquire',
        menu: 'Menu',
        close: 'Close',
        home_aria: '{studio} — home',
        local_time: 'Local time {time}',
        primary_nav: 'Primary',
        mobile_nav: 'Mobile',
        studio_fallback: 'The firm',
        language: 'Language',
        language_switch: 'View this page in {language}',
    },

    logo: {
        descriptor: 'Building & Civil Engineering',
    },

    lightbox: {
        label: '{title} — image viewer',
        close: 'Close',
        previous: 'Previous image',
        next: 'Next image',
        zoom_in: 'Zoom',
        zoom_out: 'Fit',
        pause: 'Pause',
        play: 'Play',
        thumbnails: 'Choose an image',
        go_to: 'Go to image {number}',
    },

    footer: {
        start_conversation: 'Start a conversation',
        build_lead: "Let's build",
        build_accent: 'something',
        studio: 'Office',
        contact: 'Contact',
        navigate: 'Navigate',
        follow: 'Follow',
        established: 'established {year}',
        registration_number: 'NRCCM',
        tax_number: 'NUI',
    },

    common: {
        view: 'View',
        select: 'Select…',
        scroll: 'Scroll',
        previous_projects: 'Previous projects',
        more_projects: 'More projects',
        placeholder_alt: 'Construction study',
        min_read: '{count} min read',
        skip_to_content: 'Skip to content',
    },

    /*
     * Error pages. Each status gets its own explanation rather than a shared
     * "something went wrong" — a visitor who mistyped a URL and one who hit a
     * rate limit need different information and different next steps.
     */
    errors: {
        label: 'Error {status}',
        back_home: 'Back to the home page',
        view_work: 'View the work',
        get_in_touch: 'Get in touch',
        '404': {
            title: 'This page has moved on',
            body: 'The address you followed does not lead anywhere on this site. It may have been renamed, or the link that brought you here may be out of date.',
        },
        '403': {
            title: 'Not open to visitors',
            body: 'This part of the site is private. If you believe you should have access, get in touch and we will sort it out.',
        },
        '419': {
            title: 'Your session expired',
            body: 'The page sat open long enough for its security token to lapse. Go back, reload, and send the form again — nothing was lost.',
        },
        '429': {
            title: 'One moment',
            body: 'That is more requests than we allow in a short window. Wait a minute and try again.',
        },
        '500': {
            title: 'Something broke at our end',
            body: 'This is our fault, not yours. The office has been notified. Please try again shortly.',
        },
        '503': {
            title: 'Briefly closed for works',
            body: 'The site is down for maintenance and will be back very soon. Thank you for your patience.',
        },
        generic: {
            title: 'Something went wrong',
            body: 'We could not complete that request. Please try again, or head back to the home page.',
        },
    },

    home: {
        seo_title: 'Building & Civil Engineering',
        hero_line_one: 'Built to',
        hero_line_two: 'outlast',
        hero_accent: 'the rain',
        tagline_fallback:
            'A design office for building, public works and civil engineering, from the first study to reception of works.',
        projects: 'Projects',
        since: 'Since {year}',
        the_studio: 'The firm',
        manifesto_fallback:
            'We study the ground, size the structure honestly, and stay on site until the work is signed off.',
        about_studio: 'About the firm',
        selected_work: 'Selected work',
        work_title_lead: 'Work that answers',
        work_title_accent: 'the ground',
        all_projects: 'All projects',
        what_we_do: 'What we do',
        services_title: 'From first study to reception of works',
        services_intro:
            'One team carries a project through every stage, so what was calculated is what gets built.',
        all_services: 'All services',
        in_their_words: 'In their words',
        recognition: 'Recognition',
        journal_label: 'News',
        journal_title: 'Notes from site',
        read_journal: 'Read all news',
    },

    projects: {
        index: {
            count: '{count} project|{count} projects',
            title_lead: 'Selected',
            title_accent: 'works',
            intro: 'Each project begins with the ground it sits on — its soil, its slope, where the water goes — and ends with something built to survive what this climate does to it.',
            all_filter: 'All',
            empty_title: 'Nothing here yet',
            empty_body: 'No published projects in this category.',
            clear_filter: 'Clear filter',
        },
        show: {
            fact_client: 'Client',
            fact_type: 'Type',
            fact_typology: 'Typology',
            fact_location: 'Location',
            fact_year: 'Year',
            fact_area: 'Area',
            fact_status: 'Status',
            credits: 'Credits',
            recognition: 'Recognition',
            brief: 'The brief',
            approach: 'Our approach',
            gallery_alt: '{title} — view {number}',
            open_image: 'Open image {number} of {total}',
            nav_label: 'Project navigation',
            next_project: 'Next project',
            previous_project: 'Previous project',
            all_projects: 'All projects',
        },
    },

    studio: {
        established: 'Established {year}',
        the_studio: 'The firm',
        title_lead: 'A practice of',
        title_accent: 'measurement',
        count_projects: 'Projects',
        count_awards: 'Awards',
        count_people: 'People',
        people_label: 'The people',
        people_title: 'Small by intention',
        people_intro:
            'Every project is led by one engineer from the first survey to reception of works. We stay small so nothing is delegated away.',
        recognition_label: 'Recognition',
        awards_title: 'Awards & honours',
        undated: 'Undated',
        email: 'Email',
        linkedin: 'LinkedIn',
    },

    services: {
        stage_count: '{count} stage|{count} stages',
        title_lead: 'How we',
        title_accent: 'work',
        intro: 'We take projects from the first survey to reception of works — and often stay involved long after. One team carries every stage, so what was calculated is what gets built.',
        the_process: 'The process',
        deliverables: 'Deliverables',
        empty: 'Services coming soon',
        close_title: 'Not sure where your project fits?',
        close_body:
            "Most projects start with a site and a question. Tell us what you have in mind and we'll tell you honestly whether we're the right office for it.",
        close_cta: 'Start a conversation',
    },

    journal: {
        index: {
            count: '{count} entry|{count} entries',
            title_lead: 'News from',
            title_accent: 'the field',
            intro: 'Notes on method and materials, updates from sites in progress, and the occasional award.',
            empty_title: 'No entries yet',
            empty_body: 'The first entry is being written.',
        },
        show: {
            keep_reading: 'Keep reading',
            all_entries: 'All news',
        },
    },

    contact: {
        label: 'Get in touch',
        title_lead: 'Tell us about',
        title_accent: 'your project',
        email: 'Email',
        telephone: 'Telephone',
        studio: 'Office',
        hours: 'Hours',
        reassurance:
            'We read every enquiry ourselves and reply within two working days.',
        success_title: 'Message received',
        form: {
            name: 'Name',
            email: 'Email',
            telephone: 'Telephone',
            company: 'Company',
            project_type: 'Project type',
            budget: 'Budget',
            location: 'Project location',
            message: 'Tell us about the project',
            website: 'Website',
            submit: 'Send enquiry',
            submitting: 'Sending…',
            required: 'required',
            required_note: '* Required',
        },
    },
};

/**
 * The catalog shape every locale must satisfy. Declared here, next to the
 * source of truth, so `fr.ts` never has to import from the engine module.
 */
export type Messages = typeof en;

export default en;
