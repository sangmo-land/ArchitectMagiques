<?php

return [

    /*
    |--------------------------------------------------------------------------
    | Default locale
    |--------------------------------------------------------------------------
    |
    | The locale served at the bare domain, without a path prefix. Every other
    | supported locale is served under its own prefix — so with a default of
    | 'en' the portfolio lives at /projects and /fr/projects.
    |
    | Changing this changes the site's URL structure: whichever locale is
    | default loses its prefix and the previous default gains one. Redirect the
    | old URLs if the site is already indexed.
    |
    */

    'default' => env('APP_LOCALE', 'en'),

    /*
    |--------------------------------------------------------------------------
    | Supported locales
    |--------------------------------------------------------------------------
    |
    | Keyed by the code used in URLs, route names and the `translations` JSON
    | column on content models.
    |
    |   native   the language's own name, for the switcher — a French reader
    |            looking for their language scans for "Français", not "French"
    |   short    the two-letter form shown in the compact header switcher
    |   html     the `lang` attribute and hreflang value
    |   formats  passed to Intl on the client for dates and numbers
    |
    */

    'supported' => [
        'en' => [
            'name' => 'English',
            'native' => 'English',
            'short' => 'EN',
            'html' => 'en',
            'intl' => 'en-GB',
        ],
        'fr' => [
            'name' => 'French',
            'native' => 'Français',
            'short' => 'FR',
            'html' => 'fr',
            'intl' => 'fr-FR',
        ],
    ],

];
