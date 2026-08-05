<?php

namespace App\Filament\Pages;

use App\Filament\Support\Translations;
use App\Models\SiteSetting;
use BackedEnum;
use Filament\Actions\Action;
use Filament\Forms\Components\FileUpload;
use Filament\Forms\Components\Repeater;
use Filament\Forms\Components\Textarea;
use Filament\Forms\Components\TextInput;
use Filament\Notifications\Notification;
use Filament\Pages\Page;
use Filament\Schemas\Components\Section;
use Filament\Schemas\Components\Tabs;
use Filament\Schemas\Schema;
use Filament\Support\Icons\Heroicon;

/**
 * Edits the single site_settings row — everything the studio can change that
 * isn't a repeatable content entity.
 */
class ManageSiteSettings extends Page
{
    protected string $view = 'filament.pages.manage-site-settings';

    protected static string|BackedEnum|null $navigationIcon = Heroicon::OutlinedCog6Tooth;

    protected static ?string $title = 'Site settings';

    protected static ?string $navigationLabel = 'Site settings';

    protected static string|\UnitEnum|null $navigationGroup = 'Configuration';

    protected static ?int $navigationSort = 99;

    /** @var array<string, mixed>|null */
    public ?array $data = [];

    public function mount(): void
    {
        $this->form->fill(SiteSetting::current()->attributesToArray());
    }

    public function form(Schema $schema): Schema
    {
        return $schema
            ->components([
                Tabs::make('Settings')
                    ->columnSpanFull()
                    ->persistTabInQueryString()
                    ->tabs([
                        Tabs\Tab::make('Studio')->schema([
                            Section::make()->columns(2)->schema([
                                TextInput::make('studio_name')->required()->maxLength(255),
                                TextInput::make('founded_year')->maxLength(4),
                                TextInput::make('tagline')
                                    ->maxLength(255)
                                    ->helperText('One line shown beneath the studio name.')
                                    ->columnSpanFull(),
                                Textarea::make('manifesto')
                                    ->rows(4)
                                    ->helperText('The short statement used on the home page.')
                                    ->columnSpanFull(),
                                Textarea::make('about')
                                    ->rows(8)
                                    ->helperText('Longer studio description used on the Studio page.')
                                    ->columnSpanFull(),
                            ]),

                            Section::make('Key figures')
                                ->description('Rendered as the counter strip on the home page.')
                                ->schema([
                                    Repeater::make('stats')
                                        ->hiddenLabel()
                                        ->schema([
                                            TextInput::make('value')->required()->placeholder('120+'),
                                            TextInput::make('label')->required()->placeholder('Projects delivered'),
                                        ])
                                        ->columns(2)
                                        ->defaultItems(0)
                                        ->reorderable()
                                        ->addActionLabel('Add figure'),
                                ]),
                        ]),

                        Tabs\Tab::make('Contact')->schema([
                            Section::make()->columns(2)->schema([
                                TextInput::make('email')->email()->maxLength(255),
                                TextInput::make('phone')->tel()->maxLength(255),
                                TextInput::make('phone_secondary')
                                    ->label('Second phone')
                                    ->tel()
                                    ->maxLength(255)
                                    ->helperText('Optional. Shown beneath the first, as its own dialable link.'),
                                TextInput::make('city')->maxLength(255),
                                TextInput::make('country')->maxLength(255),
                                TextInput::make('opening_hours')
                                    ->placeholder('Mon–Fri, 09:00–18:00')
                                    ->maxLength(255),
                                Textarea::make('address')->rows(3)->columnSpanFull(),
                            ]),

                            Section::make('Registration')
                                ->description('Shown as fine print in the footer.')
                                ->columns(2)
                                ->schema([
                                    TextInput::make('registration_number')
                                        ->label('NRCCM')
                                        ->placeholder('RC/YAO/2020/A/3680')
                                        ->maxLength(255),
                                    TextInput::make('tax_number')
                                        ->label('NUI')
                                        ->placeholder('P058715225683')
                                        ->maxLength(255),
                                ]),
                        ]),

                        // The studio's name, address, phone and email read the
                        // same in every language and stay on the Studio tab.
                        // Only the prose is repeated here.
                        ...Translations::tabs(fn (string $locale) => [
                            Section::make()->schema([
                                TextInput::make(Translations::path($locale, 'tagline'))
                                    ->label('Tagline')
                                    ->maxLength(255)
                                    ->columnSpanFull(),

                                Textarea::make(Translations::path($locale, 'manifesto'))
                                    ->label('Manifesto')
                                    ->rows(4)
                                    ->helperText('The short statement used on the home page.')
                                    ->columnSpanFull(),

                                Textarea::make(Translations::path($locale, 'about'))
                                    ->label('About')
                                    ->rows(8)
                                    ->columnSpanFull(),

                                TextInput::make(Translations::path($locale, 'opening_hours'))
                                    ->label('Opening hours')
                                    ->placeholder('Lundi–vendredi, 08h00–17h00 WAT')
                                    ->maxLength(255)
                                    ->columnSpanFull(),
                            ]),

                            Section::make('Key figures')
                                ->description('The numbers are the same; only their labels change.')
                                ->schema([
                                    Repeater::make(Translations::path($locale, 'stats'))
                                        ->hiddenLabel()
                                        ->schema([
                                            TextInput::make('value')->required()->placeholder('120+'),
                                            TextInput::make('label')->required()->placeholder('Projets livrés'),
                                        ])
                                        ->columns(2)
                                        ->defaultItems(0)
                                        ->reorderable()
                                        ->addActionLabel('Add figure'),
                                ]),

                            Section::make('SEO')
                                ->collapsed()
                                ->schema([
                                    TextInput::make(Translations::path($locale, 'meta_title'))
                                        ->label('Meta title')
                                        ->maxLength(60)
                                        ->columnSpanFull(),

                                    Textarea::make(Translations::path($locale, 'meta_description'))
                                        ->label('Meta description')
                                        ->rows(3)
                                        ->maxLength(160)
                                        ->columnSpanFull(),
                                ]),
                        ]),

                        Tabs\Tab::make('Social')->schema([
                            Section::make()->columns(2)->schema([
                                TextInput::make('facebook_url')
                                    ->label('Facebook')
                                    ->url()
                                    ->maxLength(255)
                                    ->placeholder('https://facebook.com/rockentreprisepartners'),
                                TextInput::make('instagram_url')->label('Instagram')->url()->maxLength(255),
                                TextInput::make('linkedin_url')->label('LinkedIn')->url()->maxLength(255),
                                TextInput::make('pinterest_url')->label('Pinterest')->url()->maxLength(255),
                                TextInput::make('behance_url')->label('Behance')->url()->maxLength(255),
                            ]),
                        ]),

                        Tabs\Tab::make('SEO')->schema([
                            Section::make()->schema([
                                TextInput::make('meta_title')
                                    ->maxLength(60)
                                    ->helperText('Default title for pages without their own.')
                                    ->columnSpanFull(),

                                Textarea::make('meta_description')
                                    ->rows(3)
                                    ->maxLength(160)
                                    ->columnSpanFull(),

                                FileUpload::make('og_image')
                                    ->label('Social share image')
                                    ->image()
                                    ->disk('public')
                                    ->directory('site')
                                    ->visibility('public')
                                    ->helperText('Recommended 1200 × 630px.'),
                            ]),
                        ]),
                    ]),
            ])
            ->statePath('data');
    }

    /** @return array<int, Action> */
    protected function getFormActions(): array
    {
        return [
            Action::make('save')
                ->label('Save changes')
                ->submit('save'),
        ];
    }

    public function save(): void
    {
        SiteSetting::current()->update($this->form->getState());

        Notification::make()
            ->title('Site settings saved')
            ->success()
            ->send();
    }
}
