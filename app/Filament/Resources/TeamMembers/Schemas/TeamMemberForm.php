<?php

namespace App\Filament\Resources\TeamMembers\Schemas;

use App\Filament\Support\Translations;
use Filament\Forms\Components\FileUpload;
use Filament\Forms\Components\Repeater;
use Filament\Forms\Components\Textarea;
use Filament\Forms\Components\TextInput;
use Filament\Forms\Components\Toggle;
use Filament\Schemas\Components\Section;
use Filament\Schemas\Components\Utilities\Set;
use Filament\Schemas\Schema;
use Illuminate\Support\Str;

class TeamMemberForm
{
    public static function configure(Schema $schema): Schema
    {
        return $schema->components([
            Section::make('Person')
                ->columns(2)
                ->schema([
                    TextInput::make('name')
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

                    TextInput::make('role')
                        ->placeholder('Founding Partner')
                        ->maxLength(255),

                    TextInput::make('sort_order')
                        ->numeric()
                        ->default(0),

                    Textarea::make('bio')
                        ->rows(5)
                        ->columnSpanFull(),
                ]),

            // The person's name is not translated — only what is written about
            // them and the title they hold.
            ...Translations::sections(fn (string $locale) => [
                TextInput::make(Translations::path($locale, 'role'))
                    ->label('Role')
                    ->maxLength(255)
                    ->columnSpanFull(),

                Textarea::make(Translations::path($locale, 'bio'))
                    ->label('Biography')
                    ->rows(5)
                    ->columnSpanFull(),

                Repeater::make(Translations::path($locale, 'qualifications'))
                    ->label('Qualifications')
                    ->simple(TextInput::make('item')->required())
                    ->defaultItems(0)
                    ->reorderable()
                    ->addActionLabel('Add qualification')
                    ->columnSpanFull(),
            ]),

            Section::make('Portrait')
                ->schema([
                    FileUpload::make('photo')
                        ->image()
                        ->disk('public')
                        ->directory('team')
                        ->visibility('public')
                        ->imageEditor()
                        ->imageResizeMode('cover')
                        ->maxSize(8192),
                ]),

            Section::make('Contact & credentials')
                ->columns(2)
                ->schema([
                    TextInput::make('email')
                        ->label('Email address')
                        ->email()
                        ->maxLength(255),

                    TextInput::make('linkedin_url')
                        ->label('LinkedIn')
                        ->url()
                        ->maxLength(255),

                    Repeater::make('qualifications')
                        ->hiddenLabel()
                        ->simple(
                            TextInput::make('item')->required()->placeholder('RIBA Chartered Architect'),
                        )
                        ->defaultItems(0)
                        ->reorderable()
                        ->addActionLabel('Add qualification')
                        ->columnSpanFull(),

                    Toggle::make('is_published')
                        ->label('Published')
                        ->default(true),
                ]),
        ]);
    }
}
