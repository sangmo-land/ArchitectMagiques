<?php

/*
|--------------------------------------------------------------------------
| Messages de validation
|--------------------------------------------------------------------------
|
| Seules les règles réellement utilisées par les formulaires du site sont
| traduites ici ; toute règle absente retombe sur `fallback_locale`.
|
*/

return [

    'required' => 'Le champ :attribute est obligatoire.',
    'email' => 'Le champ :attribute doit être une adresse e-mail valide.',
    'prohibited' => 'Le champ :attribute est interdit.',
    'in' => 'Le champ :attribute sélectionné est invalide.',
    'string' => 'Le champ :attribute doit être une chaîne de caractères.',
    'url' => 'Le champ :attribute doit être une URL valide.',
    'confirmed' => 'Le champ de confirmation :attribute ne correspond pas.',

    'min' => [
        'string' => 'Le champ :attribute doit contenir au moins :min caractères.',
        'numeric' => 'Le champ :attribute doit être au moins :min.',
        'array' => 'Le champ :attribute doit contenir au moins :min éléments.',
        'file' => 'Le champ :attribute doit peser au moins :min kilo-octets.',
    ],

    'max' => [
        'string' => 'Le champ :attribute ne peut pas dépasser :max caractères.',
        'numeric' => 'Le champ :attribute ne peut pas être supérieur à :max.',
        'array' => 'Le champ :attribute ne peut pas contenir plus de :max éléments.',
        'file' => 'Le champ :attribute ne peut pas peser plus de :max kilo-octets.',
    ],

    'custom' => [
        'message' => [
            'min' => 'Dites-nous en un peu plus — au moins :min caractères.',
        ],
        'website' => [
            'prohibited' => 'Cet envoi a été signalé comme automatisé.',
        ],
    ],

    'attributes' => [
        'name' => 'nom',
        'email' => 'adresse e-mail',
        'phone' => 'téléphone',
        'company' => 'société',
        'location' => 'lieu du projet',
        'project_type' => 'type de projet',
        'budget_range' => 'budget',
        'message' => 'message',
        'password' => 'mot de passe',
    ],

];
