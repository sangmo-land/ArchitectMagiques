<?php

namespace App\Providers\Filament;

use App\Support\Icons;
use Filament\Http\Middleware\Authenticate;
use Filament\Http\Middleware\AuthenticateSession;
use Filament\Http\Middleware\DisableBladeIconComponents;
use Filament\Http\Middleware\DispatchServingFilamentEvent;
use Filament\Pages\Dashboard;
use Filament\Panel;
use Filament\PanelProvider;
use Filament\Support\Colors\Color;
use Filament\View\PanelsRenderHook;
use Filament\Widgets\AccountWidget;
use Filament\Widgets\FilamentInfoWidget;
use Illuminate\Contracts\View\View;
use Illuminate\Cookie\Middleware\AddQueuedCookiesToResponse;
use Illuminate\Cookie\Middleware\EncryptCookies;
use Illuminate\Foundation\Http\Middleware\PreventRequestForgery;
use Illuminate\Routing\Middleware\SubstituteBindings;
use Illuminate\Session\Middleware\StartSession;
use Illuminate\View\Middleware\ShareErrorsFromSession;

class AdminPanelProvider extends PanelProvider
{
    public function panel(Panel $panel): Panel
    {
        return $panel
            ->default()
            ->id('admin')
            ->path('admin')
            ->viteTheme('resources/css/filament/admin/theme.css')
            ->login()

            // The panel wears the studio's identity. The mark is drawn inline
            // by our own brand partial rather than linked as an <img>, so the
            // wordmark beside it is real text in Newsreader and the mark can
            // invert with the theme. Height is left to the stylesheet, which
            // sizes the mark itself.
            ->brandName(config('app.name'))
            ->brandLogo(fn () => view('filament.brand', [
                'name' => config('app.name'),
                'descriptor' => 'Building & Civil Engineering',
            ]))
            ->brandLogoHeight('auto')
            ->favicon(Icons::url(asset('favicon.svg')))

            // Royal is the accent that carries meaning, so it is the primary.
            // Gold is ornament and never carries meaning — it cannot, at ~3:1
            // on paper — so it is not mapped to a semantic slot.
            ->colors([
                'primary' => Color::hex('#3b3aa8'),
                'gray' => Color::Stone,
            ])
            ->font('Archivo')

            // `font()` loads Archivo only. The wordmark and the page headings
            // are set in Newsreader, which has to come from somewhere — the
            // theme names it but a stylesheet cannot fetch it.
            ->renderHook(
                PanelsRenderHook::HEAD_END,
                fn (): View => view('filament.fonts'),
            )

            // A way back out to the public site. A render hook rather than a
            // published view: Filament's own Blade stays untouched.
            ->renderHook(
                PanelsRenderHook::AUTH_LOGIN_FORM_AFTER,
                fn (): View => view('filament.login-footnote'),
            )
            ->discoverResources(in: app_path('Filament/Resources'), for: 'App\Filament\Resources')
            ->discoverPages(in: app_path('Filament/Pages'), for: 'App\Filament\Pages')
            ->pages([
                Dashboard::class,
            ])
            ->discoverWidgets(in: app_path('Filament/Widgets'), for: 'App\Filament\Widgets')
            ->widgets([
                AccountWidget::class,
                FilamentInfoWidget::class,
            ])
            ->middleware([
                EncryptCookies::class,
                AddQueuedCookiesToResponse::class,
                StartSession::class,
                AuthenticateSession::class,
                ShareErrorsFromSession::class,
                PreventRequestForgery::class,
                SubstituteBindings::class,
                DisableBladeIconComponents::class,
                DispatchServingFilamentEvent::class,
            ])
            ->authMiddleware([
                Authenticate::class,
            ]);
    }
}
