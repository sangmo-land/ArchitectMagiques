<?php

/*
|--------------------------------------------------------------------------
| Chaînes du site rendues côté serveur
|--------------------------------------------------------------------------
|
| Voir lang/en/site.php pour la structure. Les textes rendus par React se
| trouvent dans resources/js/i18n.
|
*/

return [

    'seo' => [
        'home' => [
            'title' => 'Bâtiment & génie civil',
            'description' => 'Bureau d’études à Yaoundé pour les projets de bâtiment, de travaux publics et de génie civil — études techniques, suivi de chantier et réalisation.',
        ],
        'projects' => [
            'title' => 'Réalisations',
            'description' => 'Réalisations choisies de :studio — bâtiment, travaux publics et génie civil au Cameroun.',
        ],
        'studio' => [
            'title' => 'Le bureau',
            'description' => 'Les personnes, la méthode et les distinctions derrière :studio.',
        ],
        'services' => [
            'title' => 'Services',
            'description' => 'Des études de faisabilité et des études techniques jusqu’au suivi de chantier et à la réception.',
        ],
        'journal' => [
            'title' => 'Actualités',
            'description' => 'Notes de chantier, distinctions et actualités de :studio.',
        ],
        'contact' => [
            'title' => 'Contact',
            'description' => 'Engagez la conversation avec :studio au sujet de votre projet.',
        ],
        'fallback_tagline' => 'Bâtiment & génie civil',
    ],

    'contact' => [
        'success' => 'Merci — votre demande est bien arrivée à l’atelier. Nous répondons sous deux jours ouvrés.',
    ],

    'project_status' => [
        'concept' => 'Concept',
        'in_progress' => 'En cours',
        'completed' => 'Livré',
    ],

    'project_types' => [
        'new_build' => 'Construction neuve',
        'extension' => 'Extension',
        'renovation' => 'Rénovation',
        'interiors' => 'Intérieurs',
        'masterplan' => 'Plan directeur',
        'other' => 'Autre',
    ],

    'budget_ranges' => [
        'under_50m' => 'Moins de 50 M FCFA',
        '50m_150m' => '50 M – 150 M FCFA',
        '150m_500m' => '150 M – 500 M FCFA',
        'over_500m' => 'Plus de 500 M FCFA',
        'undefined' => 'Pas encore défini',
    ],

];
