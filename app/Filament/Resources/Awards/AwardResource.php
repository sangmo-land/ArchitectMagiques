<?php

namespace App\Filament\Resources\Awards;

use App\Filament\Resources\Awards\Pages\ManageAwards;
use App\Filament\Support\Translations;
use App\Models\Award;
use BackedEnum;
use Filament\Actions\BulkActionGroup;
use Filament\Actions\DeleteAction;
use Filament\Actions\DeleteBulkAction;
use Filament\Actions\EditAction;
use Filament\Forms\Components\Select;
use Filament\Forms\Components\Textarea;
use Filament\Forms\Components\TextInput;
use Filament\Forms\Components\Toggle;
use Filament\Resources\Resource;
use Filament\Schemas\Components\Grid;
use Filament\Schemas\Schema;
use Filament\Support\Icons\Heroicon;
use Filament\Tables\Columns\IconColumn;
use Filament\Tables\Columns\TextColumn;
use Filament\Tables\Filters\TernaryFilter;
use Filament\Tables\Table;

class AwardResource extends Resource
{
    protected static ?string $model = Award::class;

    protected static string|BackedEnum|null $navigationIcon = Heroicon::OutlinedTrophy;

    protected static ?string $recordTitleAttribute = 'title';

    protected static string|\UnitEnum|null $navigationGroup = 'Studio';

    protected static ?int $navigationSort = 3;

    public static function form(Schema $schema): Schema
    {
        return $schema->components([
            Grid::make(2)->schema([
                TextInput::make('title')
                    ->required()
                    ->maxLength(255)
                    ->columnSpanFull(),

                TextInput::make('organisation')
                    ->placeholder('RIBA, Dezeen Awards, AIA…')
                    ->maxLength(255),

                TextInput::make('year')
                    ->numeric()
                    ->minValue(1900)
                    ->maxValue((int) date('Y') + 5),

                Select::make('result')
                    ->options([
                        'Winner' => 'Winner',
                        'Finalist' => 'Finalist',
                        'Shortlisted' => 'Shortlisted',
                        'Honourable Mention' => 'Honourable Mention',
                    ])
                    ->native(false),

                Select::make('project_id')
                    ->label('Project')
                    ->relationship('project', 'title')
                    ->searchable()
                    ->preload()
                    ->helperText('Optional — links the award to a portfolio entry.'),

                Textarea::make('description')
                    ->rows(3)
                    ->columnSpanFull(),

                Toggle::make('is_published')
                    ->label('Published')
                    ->default(true),

                TextInput::make('sort_order')
                    ->numeric()
                    ->default(0),
            ]),

            // Prize names are often proper nouns that stay put, but the result
            // ("Winner", "Shortlisted") always needs translating.
            ...Translations::sections(fn (string $locale) => [
                TextInput::make(Translations::path($locale, 'title'))
                    ->label('Title')
                    ->maxLength(255)
                    ->columnSpanFull(),

                TextInput::make(Translations::path($locale, 'organisation'))
                    ->label('Organisation')
                    ->maxLength(255),

                TextInput::make(Translations::path($locale, 'result'))
                    ->label('Result')
                    ->placeholder('Lauréat, Finaliste, Présélectionné…')
                    ->maxLength(255),

                Textarea::make(Translations::path($locale, 'description'))
                    ->label('Description')
                    ->rows(3)
                    ->columnSpanFull(),
            ]),
        ]);
    }

    public static function table(Table $table): Table
    {
        return $table
            ->recordTitleAttribute('title')
            ->reorderable('sort_order')
            ->defaultSort('year', 'desc')
            ->columns([
                TextColumn::make('year')
                    ->sortable()
                    ->weight('semibold'),

                TextColumn::make('title')
                    ->searchable()
                    ->weight('semibold')
                    ->description(fn ($record) => $record->organisation),

                TextColumn::make('result')
                    ->badge()
                    ->color(fn (?string $state) => $state === 'Winner' ? 'success' : 'gray'),

                TextColumn::make('project.title')
                    ->label('Project')
                    ->placeholder('—')
                    ->toggleable(),

                IconColumn::make('is_published')
                    ->label('Live')
                    ->boolean(),
            ])
            ->filters([
                TernaryFilter::make('is_published')->label('Published'),
            ])
            ->recordActions([
                EditAction::make(),
                DeleteAction::make(),
            ])
            ->toolbarActions([
                BulkActionGroup::make([
                    DeleteBulkAction::make(),
                ]),
            ]);
    }

    public static function getPages(): array
    {
        return [
            'index' => ManageAwards::route('/'),
        ];
    }
}
