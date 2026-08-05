<?php

/*
|--------------------------------------------------------------------------
| Server-rendered site strings
|--------------------------------------------------------------------------
|
| Only copy Laravel itself has to produce lives here: SEO metadata (rendered
| into app.blade.php before any JavaScript runs), flash messages, and the
| labels for values stored in the database.
|
| Everything the React components render is in resources/js/i18n instead —
| one catalog per locale, type-checked against each other.
|
*/

return [

    'seo' => [
        'home' => [
            'title' => 'Building & Civil Engineering',
            'description' => 'A design office in Yaoundé for building, public works and civil engineering projects — technical studies, site supervision and delivery.',
        ],
        'projects' => [
            'title' => 'Projects',
            'description' => 'Selected works by :studio — buildings, public works and civil engineering across Cameroon.',
        ],
        'studio' => [
            'title' => 'The firm',
            'description' => 'The people, method and recognition behind :studio.',
        ],
        'services' => [
            'title' => 'Services',
            'description' => 'From feasibility and technical studies through to site supervision and handover.',
        ],
        'journal' => [
            'title' => 'News',
            'description' => 'Notes from site, awards and news from :studio.',
        ],
        'contact' => [
            'title' => 'Contact',
            'description' => 'Start a conversation with :studio about your project.',
        ],
        'fallback_tagline' => 'Building & Civil Engineering',
    ],

    'contact' => [
        'success' => 'Thank you — your enquiry has reached the studio. We reply within two working days.',
    ],

    'project_status' => [
        'concept' => 'Concept',
        'in_progress' => 'In progress',
        'completed' => 'Completed',
    ],

    'project_types' => [
        'new_build' => 'New build',
        'extension' => 'Extension',
        'renovation' => 'Renovation',
        'interiors' => 'Interiors',
        'masterplan' => 'Masterplan',
        'other' => 'Other',
    ],

    // Bands are in FCFA — the studio is in Yaoundé and quotes in local currency.
    'budget_ranges' => [
        'under_50m' => 'Under 50M FCFA',
        '50m_150m' => '50M – 150M FCFA',
        '150m_500m' => '150M – 500M FCFA',
        'over_500m' => 'Over 500M FCFA',
        'undefined' => 'Not yet defined',
    ],

];
