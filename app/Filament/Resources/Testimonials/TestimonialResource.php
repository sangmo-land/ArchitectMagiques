<?php

namespace App\Filament\Resources\Testimonials;

use App\Filament\Resources\Testimonials\Pages\ManageTestimonials;
use App\Filament\Support\Translations;
use App\Models\Testimonial;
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

class TestimonialResource extends Resource
{
    protected static ?string $model = Testimonial::class;

    protected static string|BackedEnum|null $navigationIcon = Heroicon::OutlinedChatBubbleBottomCenterText;

    protected static ?string $recordTitleAttribute = 'author';

    protected static string|\UnitEnum|null $navigationGroup = 'Studio';

    protected static ?int $navigationSort = 4;

    public static function form(Schema $schema): Schema
    {
        return $schema->components([
            Grid::make(2)->schema([
                Textarea::make('quote')
                    ->required()
                    ->rows(4)
                    ->maxLength(600)
                    ->columnSpanFull(),

                TextInput::make('author')
                    ->required()
                    ->maxLength(255),

                TextInput::make('author_role')
                    ->label('Role')
                    ->maxLength(255),

                TextInput::make('author_company')
                    ->label('Company')
                    ->maxLength(255),

                Select::make('project_id')
                    ->label('Project')
                    ->relationship('project', 'title')
                    ->searchable()
                    ->preload(),

                Toggle::make('is_published')
                    ->label('Published')
                    ->default(true),

                TextInput::make('sort_order')
                    ->numeric()
                    ->default(0),
            ]),

            // Translating a quotation is an editorial call. Leaving it empty is
            // a legitimate choice — the original words then stand in both
            // languages, which is sometimes exactly right.
            ...Translations::sections(fn (string $locale) => [
                Textarea::make(Translations::path($locale, 'quote'))
                    ->label('Quote')
                    ->rows(4)
                    ->maxLength(600)
                    ->columnSpanFull(),

                TextInput::make(Translations::path($locale, 'author_role'))
                    ->label('Role')
                    ->maxLength(255),

                TextInput::make(Translations::path($locale, 'author_company'))
                    ->label('Company')
                    ->maxLength(255),
            ]),
        ]);
    }

    public static function table(Table $table): Table
    {
        return $table
            ->recordTitleAttribute('author')
            ->reorderable('sort_order')
            ->defaultSort('sort_order')
            ->columns([
                TextColumn::make('quote')
                    ->limit(80)
                    ->wrap()
                    ->searchable(),

                TextColumn::make('author')
                    ->searchable()
                    ->weight('semibold')
                    ->description(fn ($record) => collect([$record->author_role, $record->author_company])->filter()->join(', ')),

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
            'index' => ManageTestimonials::route('/'),
        ];
    }
}
