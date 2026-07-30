<?php

namespace App\Filament\Resources\JournalPosts\Schemas;

use App\Filament\Support\Translations;
use Filament\Forms\Components\DateTimePicker;
use Filament\Forms\Components\FileUpload;
use Filament\Forms\Components\RichEditor;
use Filament\Forms\Components\Select;
use Filament\Forms\Components\TagsInput;
use Filament\Forms\Components\Textarea;
use Filament\Forms\Components\TextInput;
use Filament\Forms\Components\Toggle;
use Filament\Schemas\Components\Section;
use Filament\Schemas\Components\Utilities\Set;
use Filament\Schemas\Schema;
use Illuminate\Support\Str;

class JournalPostForm
{
    public static function configure(Schema $schema): Schema
    {
        return $schema->components([
            Section::make('Article')
                ->columns(2)
                ->schema([
                    TextInput::make('title')
                        ->required()
                        ->maxLength(255)
                        ->live(onBlur: true)
                        ->afterStateUpdated(function (Set $set, ?string $state, string $operation) {
                            if ($operation === 'create' && filled($state)) {
                                $set('slug', Str::slug($state));
                            }
                        }),

                    TextInput::make('slug')
                        ->required()
                        ->maxLength(255)
                        ->unique(ignoreRecord: true),

                    Select::make('category')
                        ->options([
                            'Essay' => 'Essay',
                            'Award' => 'Award',
                            'Press' => 'Press',
                            'Studio' => 'Studio',
                        ])
                        ->native(false),

                    Select::make('team_member_id')
                        ->label('Author')
                        ->relationship('author', 'name')
                        ->searchable()
                        ->preload(),

                    Textarea::make('excerpt')
                        ->rows(3)
                        ->maxLength(400)
                        ->columnSpanFull(),

                    RichEditor::make('body')
                        ->columnSpanFull(),
                ]),

            // A journal post translates in full — headline, standfirst and body.
            ...Translations::sections(fn (string $locale) => [
                TextInput::make(Translations::path($locale, 'title'))
                    ->label('Title')
                    ->maxLength(255)
                    ->columnSpanFull(),

                TextInput::make(Translations::path($locale, 'category'))
                    ->label('Category')
                    ->maxLength(255)
                    ->helperText('The label shown above the headline — Essai, Distinction, Presse, Atelier.'),

                TagsInput::make(Translations::path($locale, 'tags'))
                    ->label('Tags')
                    ->placeholder('Add a tag'),

                Textarea::make(Translations::path($locale, 'excerpt'))
                    ->label('Excerpt')
                    ->rows(3)
                    ->maxLength(400)
                    ->columnSpanFull(),

                RichEditor::make(Translations::path($locale, 'body'))
                    ->label('Body')
                    ->columnSpanFull(),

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

            Section::make('Presentation')
                ->columns(2)
                ->schema([
                    FileUpload::make('cover_image')
                        ->image()
                        ->disk('public')
                        ->directory('journal')
                        ->visibility('public')
                        ->imageEditor()
                        ->maxSize(8192)
                        ->columnSpanFull(),

                    TagsInput::make('tags')
                        ->placeholder('Add a tag')
                        ->columnSpanFull(),

                    TextInput::make('read_minutes')
                        ->label('Read time (minutes)')
                        ->numeric()
                        ->minValue(1),
                ]),

            Section::make('Publishing')
                ->columns(2)
                ->schema([
                    Toggle::make('is_published')
                        ->label('Published')
                        ->default(false),

                    Toggle::make('is_featured')
                        ->label('Featured')
                        ->default(false),

                    DateTimePicker::make('published_at')
                        ->label('Publish date')
                        ->seconds(false)
                        ->helperText('Leave empty to publish immediately.'),
                ]),

            Section::make('SEO')
                ->collapsed()
                ->schema([
                    TextInput::make('meta_title')
                        ->maxLength(60)
                        ->columnSpanFull(),

                    Textarea::make('meta_description')
                        ->rows(3)
                        ->maxLength(160)
                        ->columnSpanFull(),
                ]),
        ]);
    }
}
