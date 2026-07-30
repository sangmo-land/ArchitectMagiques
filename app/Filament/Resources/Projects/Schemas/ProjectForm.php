<?php

namespace App\Filament\Resources\Projects\Schemas;

use App\Filament\Support\Translations;
use Filament\Forms\Components\DateTimePicker;
use Filament\Forms\Components\FileUpload;
use Filament\Forms\Components\Repeater;
use Filament\Forms\Components\RichEditor;
use Filament\Forms\Components\Select;
use Filament\Forms\Components\Textarea;
use Filament\Forms\Components\TextInput;
use Filament\Forms\Components\Toggle;
use Filament\Schemas\Components\Grid;
use Filament\Schemas\Components\Section;
use Filament\Schemas\Components\Tabs;
use Filament\Schemas\Components\Utilities\Set;
use Filament\Schemas\Schema;
use Illuminate\Support\Str;

class ProjectForm
{
    public static function configure(Schema $schema): Schema
    {
        return $schema->components([
            Tabs::make('Project')
                ->columnSpanFull()
                ->persistTabInQueryString()
                ->tabs([
                    Tabs\Tab::make('Overview')->schema(self::overview()),
                    Tabs\Tab::make('Story')->schema(self::story()),
                    Tabs\Tab::make('Fact sheet')->schema(self::factSheet()),
                    Tabs\Tab::make('Media')->schema(self::media()),
                    // One tab per additional language, built from the same
                    // field list. See App\Filament\Support\Translations.
                    ...Translations::tabs(self::translated(...)),
                    Tabs\Tab::make('Publishing')->schema(self::publishing()),
                    Tabs\Tab::make('SEO')->schema(self::seo()),
                ]),
        ]);
    }

    /**
     * The project's copy in one non-default language.
     *
     * The title, client, city, country and year are absent on purpose: a
     * building's name and its factual record are the same in every language.
     *
     * @return array<int, mixed>
     */
    protected static function translated(string $locale): array
    {
        $path = fn (string $attribute) => Translations::path($locale, $attribute);

        return [
            Section::make('Overview')
                ->description('Anything left empty falls back to the English field of the same name.')
                ->schema([
                    TextInput::make($path('subtitle'))
                        ->label('Subtitle')
                        ->maxLength(255),

                    TextInput::make($path('typology'))
                        ->label('Typology')
                        ->maxLength(255),

                    Textarea::make($path('excerpt'))
                        ->label('Excerpt')
                        ->rows(3)
                        ->maxLength(400)
                        ->columnSpanFull(),
                ])
                ->columns(2),

            Section::make('Story')->schema([
                RichEditor::make($path('description'))
                    ->label('Project description')
                    ->columnSpanFull(),

                RichEditor::make($path('brief'))
                    ->label('The brief')
                    ->columnSpanFull(),

                RichEditor::make($path('approach'))
                    ->label('Our approach')
                    ->columnSpanFull(),
            ]),

            Section::make('Fact sheet')
                ->description('Translate the labels and roles. Names of people and firms stay as they are.')
                ->collapsed()
                ->schema([
                    Repeater::make($path('credits'))
                        ->label('Credits')
                        ->schema([
                            TextInput::make('role')->required()->placeholder('Photographie'),
                            TextInput::make('name')->required(),
                        ])
                        ->columns(2)
                        ->defaultItems(0)
                        ->reorderable()
                        ->collapsed()
                        ->itemLabel(fn (array $state): ?string => $state['role'] ?? null)
                        ->columnSpanFull(),

                    Repeater::make($path('facts'))
                        ->label('Additional facts')
                        ->schema([
                            TextInput::make('label')->required(),
                            TextInput::make('value')->required(),
                        ])
                        ->columns(2)
                        ->defaultItems(0)
                        ->reorderable()
                        ->collapsed()
                        ->itemLabel(fn (array $state): ?string => $state['label'] ?? null)
                        ->columnSpanFull(),
                ]),

            Section::make('SEO')
                ->collapsed()
                ->schema([
                    TextInput::make($path('meta_title'))
                        ->label('Meta title')
                        ->maxLength(60)
                        ->columnSpanFull(),

                    Textarea::make($path('meta_description'))
                        ->label('Meta description')
                        ->rows(3)
                        ->maxLength(160)
                        ->columnSpanFull(),
                ]),
        ];
    }

    /** @return array<int, mixed> */
    protected static function overview(): array
    {
        return [
            Grid::make(2)->schema([
                TextInput::make('title')
                    ->required()
                    ->maxLength(255)
                    ->live(onBlur: true)
                    ->afterStateUpdated(function (Set $set, ?string $state, string $operation) {
                        // Only auto-slug on create so published URLs stay stable.
                        if ($operation === 'create' && filled($state)) {
                            $set('slug', Str::slug($state));
                        }
                    }),

                TextInput::make('slug')
                    ->required()
                    ->maxLength(255)
                    ->unique(ignoreRecord: true)
                    ->helperText('Used in the public URL: /projects/{slug}'),

                TextInput::make('subtitle')
                    ->maxLength(255)
                    ->placeholder('A single evocative line shown under the title')
                    ->columnSpanFull(),

                Select::make('category_id')
                    ->label('Category')
                    ->relationship('category', 'name')
                    ->searchable()
                    ->preload()
                    ->createOptionForm([
                        TextInput::make('name')
                            ->required()
                            ->live(onBlur: true)
                            ->afterStateUpdated(fn (Set $set, ?string $state) => $set('slug', Str::slug($state))),
                        TextInput::make('slug')->required(),
                    ]),

                TextInput::make('typology')
                    ->placeholder('Private residence, Museum, Mixed-use…'),

                Textarea::make('excerpt')
                    ->rows(3)
                    ->maxLength(400)
                    ->helperText('Shown on project cards and in search results.')
                    ->columnSpanFull(),
            ]),
        ];
    }

    /** @return array<int, mixed> */
    protected static function story(): array
    {
        return [
            RichEditor::make('description')
                ->label('Project description')
                ->columnSpanFull(),

            RichEditor::make('brief')
                ->label('The brief')
                ->helperText('What the client asked for, and the constraints of the site.')
                ->columnSpanFull(),

            RichEditor::make('approach')
                ->label('Our approach')
                ->helperText('How the studio answered the brief.')
                ->columnSpanFull(),
        ];
    }

    /** @return array<int, mixed> */
    protected static function factSheet(): array
    {
        return [
            Grid::make(3)->schema([
                TextInput::make('client'),
                TextInput::make('location')->placeholder('Rue Saint-Antoine'),
                TextInput::make('city'),
                TextInput::make('country'),

                TextInput::make('year')
                    ->numeric()
                    ->minValue(1900)
                    ->maxValue((int) date('Y') + 10),

                Select::make('status')
                    ->required()
                    ->default('completed')
                    ->options([
                        'concept' => 'Concept',
                        'in_progress' => 'In progress',
                        'completed' => 'Completed',
                    ]),

                TextInput::make('area_sqm')
                    ->label('Area (m²)')
                    ->numeric()
                    ->suffix('m²'),

                TextInput::make('latitude')->numeric()->step(0.0000001),
                TextInput::make('longitude')->numeric()->step(0.0000001),
            ]),

            Repeater::make('credits')
                ->label('Credits')
                ->helperText('Photography, engineering, landscape, contractors…')
                ->schema([
                    TextInput::make('role')->required()->placeholder('Photography'),
                    TextInput::make('name')->required()->placeholder('Studio name'),
                ])
                ->columns(2)
                ->defaultItems(0)
                ->reorderable()
                ->collapsed()
                ->itemLabel(fn (array $state): ?string => $state['role'] ?? null)
                ->columnSpanFull(),

            Repeater::make('facts')
                ->label('Additional facts')
                ->helperText('Free-form rows rendered in the project fact sheet.')
                ->schema([
                    TextInput::make('label')->required()->placeholder('Certification'),
                    TextInput::make('value')->required()->placeholder('BREEAM Outstanding'),
                ])
                ->columns(2)
                ->defaultItems(0)
                ->reorderable()
                ->collapsed()
                ->itemLabel(fn (array $state): ?string => $state['label'] ?? null)
                ->columnSpanFull(),
        ];
    }

    /** @return array<int, mixed> */
    protected static function media(): array
    {
        return [
            Section::make('Key images')
                ->description('The cover drives listing cards; the hero fills the top of the project page.')
                ->columns(2)
                ->schema([
                    FileUpload::make('cover_image')
                        ->image()
                        ->disk('public')
                        ->directory('projects/covers')
                        ->visibility('public')
                        ->imageEditor()
                        ->imageResizeMode('cover')
                        ->maxSize(8192),

                    FileUpload::make('hero_image')
                        ->image()
                        ->disk('public')
                        ->directory('projects/heroes')
                        ->visibility('public')
                        ->imageEditor()
                        ->maxSize(12288)
                        ->helperText('Falls back to the cover image when empty.'),
                ]),

            Section::make('Gallery')
                ->description('Ordered image sequence for the project page. Layout controls how wide each image sits in the editorial grid.')
                ->schema([
                    Repeater::make('images')
                        ->relationship()
                        ->hiddenLabel()
                        ->schema([
                            FileUpload::make('path')
                                ->label('Image')
                                ->image()
                                ->required()
                                ->disk('public')
                                ->directory('projects/gallery')
                                ->visibility('public')
                                ->maxSize(12288)
                                ->columnSpanFull(),

                            TextInput::make('caption')->maxLength(255),
                            TextInput::make('alt')
                                ->label('Alt text')
                                ->maxLength(255)
                                ->helperText('Describe the image for screen readers.'),

                            // Captions are printed under the plate and alt text
                            // is read aloud, so both need every language.
                            ...Translations::inline(fn (string $locale) => [
                                TextInput::make(Translations::path($locale, 'caption'))
                                    ->label(ucfirst($locale).' caption')
                                    ->maxLength(255),
                                TextInput::make(Translations::path($locale, 'alt'))
                                    ->label(ucfirst($locale).' alt text')
                                    ->maxLength(255),
                            ]),

                            Select::make('layout')
                                ->required()
                                ->default('full')
                                ->options([
                                    'full' => 'Full width',
                                    'half' => 'Half width',
                                    'third' => 'One third',
                                    'tall' => 'Tall portrait',
                                ]),

                            TextInput::make('sort_order')->numeric()->default(0),
                        ])
                        ->columns(2)
                        ->defaultItems(0)
                        ->reorderable()
                        ->orderColumn('sort_order')
                        ->collapsed()
                        ->itemLabel(fn (array $state): ?string => $state['caption'] ?? 'Image')
                        ->addActionLabel('Add image'),
                ]),
        ];
    }

    /** @return array<int, mixed> */
    protected static function publishing(): array
    {
        return [
            Grid::make(2)->schema([
                Toggle::make('is_published')
                    ->label('Published')
                    ->helperText('Visible on the public site.')
                    ->default(false),

                Toggle::make('is_featured')
                    ->label('Featured')
                    ->helperText('Featured projects lead the home page.')
                    ->default(false),

                DateTimePicker::make('published_at')
                    ->label('Publish date')
                    ->helperText('Leave empty to publish immediately.')
                    ->seconds(false),

                TextInput::make('sort_order')
                    ->numeric()
                    ->default(0)
                    ->helperText('Lower numbers appear first.'),
            ]),
        ];
    }

    /** @return array<int, mixed> */
    protected static function seo(): array
    {
        return [
            TextInput::make('meta_title')
                ->maxLength(60)
                ->helperText('Up to 60 characters. Falls back to the project title.')
                ->columnSpanFull(),

            Textarea::make('meta_description')
                ->rows(3)
                ->maxLength(160)
                ->helperText('Up to 160 characters. Falls back to the excerpt.')
                ->columnSpanFull(),
        ];
    }
}
