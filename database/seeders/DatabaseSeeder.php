<?php

namespace Database\Seeders;

use App\Models\User;
use Illuminate\Database\Seeder;
use Illuminate\Support\Facades\Cache;

class DatabaseSeeder extends Seeder
{
    /**
     * Seed the application's database.
     */
    public function run(): void
    {
        User::updateOrCreate(
            ['email' => 'admin@rockentreprisepartners.test'],
            [
                'name' => 'Studio Admin',
                'password' => 'password',
                'is_admin' => true,
            ],
        );

        $this->call(StudioSeeder::class);

        // Settings are cached for the shared Inertia props.
        Cache::forget('site.settings');
    }
}
