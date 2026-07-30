<?php

namespace App\Filament\Resources\Projects\Tables;

use Filament\Actions\BulkActionGroup;
use Filament\Actions\DeleteBulkAction;
use Filament\Actions\EditAction;
use Filament\Actions\ViewAction;
use App\Filament\Support\Translations;
use Filament\Tables\Columns\IconColumn;
use Filament\Tables\Columns\ImageColumn;
use Filament\Tables\Columns\TextColumn;
use Filament\Tables\Filters\SelectFilter;
use Filament\Tables\Filters\TernaryFilter;
use Filament\Tables\Table;

class ProjectsTable
{
    public static function configure(Table $table): Table
    {
        return $table
            ->reorderable('sort_order')
            ->defaultSort('sort_order')
            ->columns([
                ImageColumn::make('cover_image')
                    ->label('')
                    ->disk('public')
                    ->height(48)
                    ->width(72),

                TextColumn::make('title')
                    ->searchable()
                    ->sortable()
                    ->weight('semibold')
                    ->description(fn ($record) => $record->subtitle),

                TextColumn::make('category.name')
                    ->label('Category')
                    ->badge()
                    ->sortable()
                    ->toggleable(),

                TextColumn::make('city')
                    ->label('Location')
                    ->formatStateUsing(fn ($record) => collect([$record->city, $record->country])->filter()->join(', '))
                    ->searchable(['city', 'country'])
                    ->toggleable(),

                TextColumn::make('year')
                    ->sortable()
                    ->toggleable(),

                TextColumn::make('status')
                    ->badge()
                    ->formatStateUsing(fn (string $state) => match ($state) {
                        'concept' => 'Concept',
                        'in_progress' => 'In progress',
                        default => 'Completed',
                    })
                    ->color(fn (string $state) => match ($state) {
                        'concept' => 'gray',
                        'in_progress' => 'warning',
                        default => 'success',
                    })
                    ->toggleable(),

                IconColumn::make('is_featured')
                    ->label('Featured')
                    ->boolean()
                    ->sortable(),

                IconColumn::make('is_published')
                    ->label('Live')
                    ->boolean()
                    ->sortable(),

                TextColumn::make('images_count')
                    ->label('Images')
                    ->counts('images')
                    ->toggleable(isToggledHiddenByDefault: true),

                // Which records still need French. Otherwise a gap is invisible
                // until someone browses the public site in that language.
                Translations::column(),

                TextColumn::make('updated_at')
                    ->dateTime('j M Y')
                    ->sortable()
                    ->toggleable(isToggledHiddenByDefault: true),
            ])
            ->filters([
                SelectFilter::make('category_id')
                    ->label('Category')
                    ->relationship('category', 'name')
                    ->preload(),

                SelectFilter::make('status')
                    ->options([
                        'concept' => 'Concept',
                        'in_progress' => 'In progress',
                        'completed' => 'Completed',
                    ]),

                TernaryFilter::make('is_published')->label('Published'),
                TernaryFilter::make('is_featured')->label('Featured'),
            ])
            ->recordActions([
                ViewAction::make(),
                EditAction::make(),
            ])
            ->toolbarActions([
                BulkActionGroup::make([
                    DeleteBulkAction::make(),
                ]),
            ]);
    }
}
