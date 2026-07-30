<?php

/*
|--------------------------------------------------------------------------
| Validation overrides
|--------------------------------------------------------------------------
|
| Laravel ships the full English rule set, so this file only carries what the
| studio's own forms need on top of it. `attributes` is what turns
| ":attribute is required" into "Name is required".
|
*/

return [

    'custom' => [
        'message' => [
            'min' => 'Please tell us a little more — at least :min characters.',
        ],
        'website' => [
            'prohibited' => 'This submission was flagged as automated.',
        ],
    ],

    'attributes' => [
        'name' => 'name',
        'email' => 'email address',
        'phone' => 'telephone',
        'company' => 'company',
        'location' => 'project location',
        'project_type' => 'project type',
        'budget_range' => 'budget',
        'message' => 'message',
    ],

];
