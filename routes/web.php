<?php

use App\Http\Controllers\ProfileController;
use App\Http\Controllers\Site\ContactController;
use App\Http\Controllers\Site\FallbackController;
use App\Http\Controllers\Site\FeedController;
use App\Http\Controllers\Site\HomeController;
use App\Http\Controllers\Site\JournalController;
use App\Http\Controllers\Site\ProjectController;
use App\Http\Controllers\Site\RobotsController;
use App\Http\Controllers\Site\ServiceController;
use App\Http\Controllers\Site\SitemapController;
use App\Http\Controllers\Site\StudioController;
use App\Support\Locales;
use Illuminate\Support\Facades\Route;
use Inertia\Inertia;

/*
|--------------------------------------------------------------------------
| Public site
|--------------------------------------------------------------------------
|
| Registered once per locale. The default locale keeps the bare paths
| (/projects); every other locale sits under its own prefix (/fr/projects).
| Route names are always locale-qualified — `en.projects.show`,
| `fr.projects.show` — so any page can be resolved in any language, which is
| what hreflang and the language switcher both need. Reach for
| Locales::route() rather than route() for anything in here.
|
*/

foreach (Locales::all() as $locale) {
    Route::prefix(Locales::prefix($locale))
        ->name("{$locale}.")
        ->middleware("locale:{$locale}")
        ->group(function () {
            Route::get('/', HomeController::class)->name('home');

            Route::get('/projects', [ProjectController::class, 'index'])->name('projects.index');
            Route::get('/projects/{project}', [ProjectController::class, 'show'])->name('projects.show');

            // Paths and route names diverge here on purpose. The public URLs
            // read as a bureau d'études would name them — /about, /news —
            // while the names stay `studio` and `journal.*`, matching the
            // controllers, the JournalPost model and the i18n namespaces that
            // every one of them is reached through.
            Route::get('/about', StudioController::class)->name('studio');

            Route::get('/services', [ServiceController::class, 'index'])->name('services.index');

            Route::get('/news', [JournalController::class, 'index'])->name('journal.index');
            // Registered before the {journalPost} route so 'feed.xml' is not
            // swallowed as a slug.
            Route::get('/news/feed.xml', FeedController::class)->name('journal.feed');
            Route::get('/news/{journalPost}', [JournalController::class, 'show'])->name('journal.show');

            Route::get('/contact', [ContactController::class, 'create'])->name('contact.create');
            // Named limiter, not `throttle:6,1` — the limit has to span every
            // locale's copy of this route. See AppServiceProvider.
            Route::post('/contact', [ContactController::class, 'store'])
                ->middleware('throttle:contact')
                ->name('contact.store');
        });
}

// One sitemap for the whole site; each URL carries its own locale alternates.
Route::get('/sitemap.xml', SitemapController::class)->name('sitemap');

// Served dynamically rather than from public/ so its Sitemap: line can be an
// absolute URL, which the spec requires and a static file cannot know.
Route::get('/robots.txt', RobotsController::class)->name('robots');

/*
|--------------------------------------------------------------------------
| Account (Breeze)
|--------------------------------------------------------------------------
|
| Not localised — the account area is scaffolding behind a login, not part of
| the public marketing site.
|
*/

Route::get('/dashboard', function () {
    return Inertia::render('Dashboard');
})->middleware(['auth', 'verified'])->name('dashboard');

Route::middleware('auth')->group(function () {
    Route::get('/profile', [ProfileController::class, 'edit'])->name('profile.edit');
    Route::patch('/profile', [ProfileController::class, 'update'])->name('profile.update');
    Route::delete('/profile', [ProfileController::class, 'destroy'])->name('profile.destroy');
});

require __DIR__.'/auth.php';

/*
|--------------------------------------------------------------------------
| Not found
|--------------------------------------------------------------------------
|
| Always last. A fallback route runs inside the `web` middleware group, which
| an unmatched URL otherwise never reaches — that is what gives the 404 page
| its shared props, and so its header, footer and language toggle.
|
*/

Route::fallback(FallbackController::class);
