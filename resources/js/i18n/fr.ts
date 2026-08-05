import type { Messages } from './en';

/**
 * Catalogue français.
 *
 * Typed as `Messages`, so this file must mirror `en.ts` key for key — a missing
 * or misspelled key fails `npm run typecheck`.
 *
 * Notes on the translation rather than the mechanism:
 *   - The firm is in Yaoundé, so this is the register a Cameroonian bureau
 *     d'études would actually publish in: "le bureau" rather than "l'atelier",
 *     BTP and génie civil vocabulary for the process ("levé", "réception des
 *     travaux"), typographic apostrophes throughout.
 *   - Headline halves are rewritten, not translated word-for-word, because the
 *     accent half carries the italic and has to land on a noun that works
 *     alone: "News from / the field" becomes "Nouvelles du / terrain".
 *   - Counted messages keep the French rule that zero takes the singular; the
 *     engine's plural selector handles the choice.
 */
const fr: Messages = {
    nav: {
        projects: 'Réalisations',
        about: 'Le bureau',
        services: 'Services',
        news: 'Actualités',
        contact: 'Contact',
        admin: 'Admin',
    },

    header: {
        enquire: 'Nous écrire',
        menu: 'Menu',
        close: 'Fermer',
        home_aria: '{studio} — accueil',
        local_time: 'Heure locale {time}',
        primary_nav: 'Principale',
        mobile_nav: 'Mobile',
        studio_fallback: 'Le bureau',
        language: 'Langue',
        language_switch: 'Voir cette page en {language}',
    },

    logo: {
        descriptor: 'Bâtiment & Génie Civil',
    },

    lightbox: {
        label: '{title} — visionneuse',
        close: 'Fermer',
        previous: 'Image précédente',
        next: 'Image suivante',
        zoom_in: 'Agrandir',
        zoom_out: 'Ajuster',
        pause: 'Pause',
        play: 'Lecture',
        thumbnails: 'Choisir une image',
        go_to: "Aller à l'image {number}",
    },

    footer: {
        start_conversation: 'Engagez la conversation',
        build_lead: 'Construisons',
        build_accent: 'ensemble',
        studio: 'Bureau',
        contact: 'Contact',
        navigate: 'Navigation',
        follow: 'Suivre',
        established: 'fondé en {year}',
        registration_number: 'NRCCM',
        tax_number: 'NUI',
    },

    common: {
        view: 'Voir',
        select: 'Choisir…',
        scroll: 'Défiler',
        previous_projects: 'Projets précédents',
        more_projects: 'Projets suivants',
        placeholder_alt: 'Étude de construction',
        min_read: '{count} min de lecture',
        skip_to_content: 'Aller au contenu',
    },

    errors: {
        label: 'Erreur {status}',
        back_home: 'Retour à l’accueil',
        view_work: 'Voir les projets',
        get_in_touch: 'Nous contacter',
        '404': {
            title: 'Cette page a fait son temps',
            body: 'L’adresse que vous avez suivie ne mène nulle part sur ce site. Elle a peut-être été renommée, ou le lien qui vous a amené ici n’est plus à jour.',
        },
        '403': {
            title: 'Espace non ouvert au public',
            body: 'Cette partie du site est privée. Si vous pensez devoir y accéder, écrivez-nous et nous arrangerons cela.',
        },
        '419': {
            title: 'Votre session a expiré',
            body: 'La page est restée ouverte assez longtemps pour que son jeton de sécurité expire. Revenez en arrière, rechargez, et renvoyez le formulaire — rien n’a été perdu.',
        },
        '429': {
            title: 'Un instant',
            body: 'Cela fait plus de requêtes que nous n’en autorisons sur un court intervalle. Patientez une minute et réessayez.',
        },
        '500': {
            title: 'Quelque chose a cédé de notre côté',
            body: 'L’erreur vient de nous, pas de vous. Le bureau a été prévenu. Merci de réessayer dans un instant.',
        },
        '503': {
            title: 'Fermé pour travaux, brièvement',
            body: 'Le site est en maintenance et sera de retour très vite. Merci de votre patience.',
        },
        generic: {
            title: 'Une erreur est survenue',
            body: 'Nous n’avons pas pu traiter cette demande. Réessayez, ou revenez à la page d’accueil.',
        },
    },

    home: {
        seo_title: 'Bâtiment & génie civil',
        hero_line_one: 'Bâtir',
        hero_line_two: 'pour durer',
        hero_accent: 'sous la pluie',
        tagline_fallback:
            'Bureau d’études en bâtiment, travaux publics et génie civil, de la première étude à la réception des travaux.',
        projects: 'Réalisations',
        since: 'Depuis {year}',
        the_studio: 'Le bureau',
        manifesto_fallback:
            'Nous étudions le sol, dimensionnons la structure avec justesse, et restons sur le chantier jusqu’à la réception.',
        about_studio: 'À propos du bureau',
        selected_work: 'Réalisations choisies',
        work_title_lead: 'Des ouvrages qui répondent au',
        work_title_accent: 'terrain',
        all_projects: 'Tous les projets',
        what_we_do: 'Notre métier',
        services_title: 'De la première étude à la réception des travaux',
        services_intro:
            'Une seule équipe accompagne le projet à chaque étape, pour que ce qui a été calculé soit ce qui est construit.',
        all_services: 'Tous les services',
        in_their_words: 'Leurs mots',
        recognition: 'Distinctions',
        journal_label: 'Actualités',
        journal_title: 'Notes de chantier',
        read_journal: 'Lire les actualités',
    },

    projects: {
        index: {
            count: '{count} projet|{count} projets',
            title_lead: 'Réalisations',
            title_accent: 'choisies',
            intro: 'Chaque projet commence par le sol qui l’accueille — sa nature, sa pente, le trajet des eaux — et aboutit à un ouvrage bâti pour supporter ce que ce climat lui inflige.',
            all_filter: 'Tous',
            empty_title: 'Rien ici pour l’instant',
            empty_body: 'Aucun projet publié dans cette catégorie.',
            clear_filter: 'Effacer le filtre',
        },
        show: {
            fact_client: 'Maître d’ouvrage',
            fact_type: 'Catégorie',
            fact_typology: 'Typologie',
            fact_location: 'Lieu',
            fact_year: 'Année',
            fact_area: 'Surface',
            fact_status: 'État',
            credits: 'Crédits',
            recognition: 'Distinctions',
            brief: 'Le programme',
            approach: 'Notre approche',
            gallery_alt: '{title} — vue {number}',
            open_image: "Ouvrir l'image {number} sur {total}",
            nav_label: 'Navigation entre projets',
            next_project: 'Projet suivant',
            previous_project: 'Projet précédent',
            all_projects: 'Tous les projets',
        },
    },

    studio: {
        established: 'Fondé en {year}',
        the_studio: 'Le bureau',
        title_lead: 'Une pratique de la',
        title_accent: 'mesure',
        count_projects: 'Projets',
        count_awards: 'Distinctions',
        count_people: 'Collaborateurs',
        people_label: 'L’équipe',
        people_title: 'Petits par choix',
        people_intro:
            'Chaque projet est porté par un ingénieur, du premier levé à la réception des travaux. Nous restons peu nombreux pour ne rien déléguer.',
        recognition_label: 'Distinctions',
        awards_title: 'Prix & distinctions',
        undated: 'Sans date',
        email: 'E-mail',
        linkedin: 'LinkedIn',
    },

    services: {
        stage_count: '{count} étape|{count} étapes',
        title_lead: 'Notre',
        title_accent: 'méthode',
        intro: 'Nous accompagnons les projets du premier levé à la réception des travaux — et souvent bien après. Une seule équipe porte chaque étape, pour que ce qui a été calculé soit ce qui est construit.',
        the_process: 'Le processus',
        deliverables: 'Livrables',
        empty: 'Services à venir',
        close_title: 'Vous ne savez pas où situer votre projet ?',
        close_body:
            'La plupart des projets commencent par un terrain et une question. Dites-nous ce que vous avez en tête et nous vous dirons honnêtement si nous sommes le bon bureau pour le mener.',
        close_cta: 'Engagez la conversation',
    },

    journal: {
        index: {
            count: '{count} entrée|{count} entrées',
            title_lead: 'Nouvelles du',
            title_accent: 'terrain',
            intro: 'Notes sur la méthode et les matériaux, nouvelles des chantiers en cours, et quelques distinctions.',
            empty_title: 'Aucune entrée pour l’instant',
            empty_body: 'La première entrée est en cours de rédaction.',
        },
        show: {
            keep_reading: 'Continuer la lecture',
            all_entries: 'Toutes les actualités',
        },
    },

    contact: {
        label: 'Nous contacter',
        title_lead: 'Parlez-nous de',
        title_accent: 'votre projet',
        email: 'E-mail',
        telephone: 'Téléphone',
        studio: 'Bureau',
        hours: 'Horaires',
        reassurance:
            'Nous lisons nous-mêmes chaque demande et répondons sous deux jours ouvrés.',
        success_title: 'Message reçu',
        form: {
            name: 'Nom',
            email: 'E-mail',
            telephone: 'Téléphone',
            company: 'Société',
            project_type: 'Type de projet',
            budget: 'Budget',
            location: 'Lieu du projet',
            message: 'Parlez-nous du projet',
            website: 'Site web',
            submit: 'Envoyer la demande',
            submitting: 'Envoi…',
            required: 'obligatoire',
            required_note: '* Obligatoire',
        },
    },
};

export default fr;
