<?php

namespace App\Filament\Resources\Services\Schemas;

use App\Filament\Support\Translations;
use Filament\Forms\Components\FileUpload;
use Filament\Forms\Components\Repeater;
use Filament\Forms\Components\RichEditor;
use Filament\Forms\Components\Textarea;
use Filament\Forms\Components\TextInput;
use Filament\Forms\Components\Toggle;
use Filament\Schemas\Components\Section;
use Filament\Schemas\Components\Utilities\Set;
use Filament\Schemas\Schema;
use Illuminate\Support\Str;

class ServiceForm
{
    public static function configure(Schema $schema): Schema
    {
        return $schema->components([
            Section::make('Service')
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

                    TextInput::make('number')
                        ->label('Index')
                        ->maxLength(4)
                        ->placeholder('01')
                        ->helperText('Editorial numbering shown beside the title.'),

                    TextInput::make('sort_order')
                        ->numeric()
                        ->default(0),

                    Textarea::make('summary')
                        ->rows(3)
                        ->maxLength(400)
                        ->columnSpanFull(),

                    RichEditor::make('description')
                        ->columnSpanFull(),
                ]),

            Section::make('Deliverables')
                ->description('The concrete outputs a client receives.')
                ->schema([
                    Repeater::make('deliverables')
                        ->hiddenLabel()
                        ->simple(
                            TextInput::make('item')->required()->placeholder('Concept design package'),
                        )
                        ->defaultItems(0)
                        ->reorderable()
                        ->addActionLabel('Add deliverable'),
                ]),

            // One panel per additional language, same fields as above.
            ...Translations::sections(fn (string $locale) => [
                TextInput::make(Translations::path($locale, 'title'))
                    ->label('Title')
                    ->maxLength(255)
                    ->columnSpanFull(),

                Textarea::make(Translations::path($locale, 'summary'))
                    ->label('Summary')
                    ->rows(3)
                    ->maxLength(400)
                    ->columnSpanFull(),

                RichEditor::make(Translations::path($locale, 'description'))
                    ->label('Description')
                    ->columnSpanFull(),

                Repeater::make(Translations::path($locale, 'deliverables'))
                    ->label('Deliverables')
                    ->simple(TextInput::make('item')->required())
                    ->defaultItems(0)
                    ->reorderable()
                    ->addActionLabel('Add deliverable')
                    ->columnSpanFull(),
            ]),

            Section::make('Media & visibility')
                ->columns(2)
                ->schema([
                    FileUpload::make('image')
                        ->image()
                        ->disk('public')
                        ->directory('services')
                        ->visibility('public')
                        ->imageEditor()
                        ->maxSize(8192),

                    Toggle::make('is_published')
                        ->label('Published')
                        ->default(true),
                ]),
        ]);
    }
}
