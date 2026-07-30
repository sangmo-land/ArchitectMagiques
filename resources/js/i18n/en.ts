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
 *     the second half is set in italic clay and animates on its own line. Word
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
        studio: 'Studio',
        services: 'Services',
        journal: 'Journal',
        contact: 'Contact',
    },

    header: {
        enquire: 'Enquire',
        menu: 'Menu',
        close: 'Close',
        home_aria: '{studio} — home',
        local_time: 'Local time {time}',
        primary_nav: 'Primary',
        mobile_nav: 'Mobile',
        studio_fallback: 'Studio',
        language: 'Language',
        language_switch: 'View this page in {language}',
    },

    logo: {
        descriptor: 'Architecture & Interiors',
    },

    footer: {
        start_conversation: 'Start a conversation',
        build_lead: "Let's build",
        build_accent: 'something',
        studio: 'Studio',
        contact: 'Contact',
        navigate: 'Navigate',
        follow: 'Follow',
        established: 'established {year}',
    },

    common: {
        view: 'View',
        select: 'Select…',
        scroll: 'Scroll',
        previous_projects: 'Previous projects',
        more_projects: 'More projects',
        placeholder_alt: 'Architectural study',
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
            body: 'This is our fault, not yours. The studio has been notified. Please try again shortly.',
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
        seo_title: 'Architecture Studio',
        hero_line_one: 'Architecture',
        hero_line_two: 'that holds',
        hero_accent: 'its silence',
        tagline_fallback:
            'An architecture and interiors studio working between landscape, light and material.',
        view_work: 'View the work',
        start_project: 'Start a project',
        since: 'Since {year}',
        the_studio: 'The studio',
        manifesto_fallback:
            'We design buildings that age well — quiet, durable, and specific to the ground they stand on.',
        about_studio: 'About the studio',
        selected_work: 'Selected work',
        work_title_lead: 'Projects shaped by',
        work_title_accent: 'place',
        all_projects: 'All projects',
        what_we_do: 'What we do',
        services_title: 'From first sketch to handover',
        services_intro:
            'A single team carries a project through every stage, so intent survives the journey from drawing to building.',
        all_services: 'All services',
        in_their_words: 'In their words',
        recognition: 'Recognition',
        journal_label: 'Journal',
        journal_title: 'Notes from the studio',
        read_journal: 'Read the journal',
    },

    projects: {
        index: {
            count: '{count} project|{count} projects',
            title_lead: 'Selected',
            title_accent: 'works',
            intro: 'Each project begins with the ground it sits on — its light, its climate, its history — and ends with a building that could not have been placed anywhere else.',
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
            nav_label: 'Project navigation',
            next_project: 'Next project',
            previous_project: 'Previous project',
            all_projects: 'All projects',
        },
    },

    studio: {
        established: 'Established {year}',
        the_studio: 'The studio',
        title_lead: 'A practice of',
        title_accent: 'patience',
        count_projects: 'Projects',
        count_awards: 'Awards',
        count_people: 'People',
        people_label: 'The people',
        people_title: 'Small by intention',
        people_intro:
            'Every project is led by a partner from first sketch to final handover. We stay small so nothing is delegated away.',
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
        intro: 'We take projects from the first conversation to the day the doors open — and often stay involved long after. One team carries every stage, so intent survives the journey from drawing to building.',
        the_process: 'The process',
        deliverables: 'Deliverables',
        empty: 'Services coming soon',
        close_title: 'Not sure where your project fits?',
        close_body:
            "Most conversations start with a sketch on a napkin. Tell us what you have in mind and we'll tell you honestly whether we're the right studio.",
        close_cta: 'Start a conversation',
    },

    journal: {
        index: {
            count: '{count} entry|{count} entries',
            title_lead: 'The',
            title_accent: 'journal',
            intro: 'Essays on material and light, notes on projects in progress, and the occasional award.',
            empty_title: 'No entries yet',
            empty_body: 'The first essay is being written.',
        },
        show: {
            keep_reading: 'Keep reading',
            all_entries: 'All journal entries',
        },
    },

    contact: {
        label: 'Get in touch',
        title_lead: 'Tell us about',
        title_accent: 'your project',
        email: 'Email',
        telephone: 'Telephone',
        studio: 'Studio',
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
        },
    },
};

/**
 * The catalog shape every locale must satisfy. Declared here, next to the
 * source of truth, so `fr.ts` never has to import from the engine module.
 */
export type Messages = typeof en;

export default en;
