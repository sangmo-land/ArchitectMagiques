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
            'title' => 'Atelier d’architecture',
            'description' => 'Un atelier d’architecture et d’intérieurs à Yaoundé, à la rencontre du paysage, de la lumière et de la matière.',
        ],
        'projects' => [
            'title' => 'Projets',
            'description' => 'Œuvres choisies de :studio — architecture résidentielle, culturelle et civique.',
        ],
        'studio' => [
            'title' => 'L’atelier',
            'description' => 'Les personnes, les principes et les distinctions derrière :studio.',
        ],
        'services' => [
            'title' => 'Services',
            'description' => 'De la faisabilité et de l’esquisse jusqu’à la livraison du chantier et aux intérieurs.',
        ],
        'journal' => [
            'title' => 'Journal',
            'description' => 'Essais, distinctions et actualités de l’atelier :studio.',
        ],
        'contact' => [
            'title' => 'Contact',
            'description' => 'Engagez la conversation avec :studio au sujet de votre projet.',
        ],
        'fallback_tagline' => 'Atelier d’architecture',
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
