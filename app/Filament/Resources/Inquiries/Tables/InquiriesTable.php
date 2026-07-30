<?php

namespace App\Filament\Resources\Inquiries\Tables;

use App\Models\Inquiry;
use Filament\Actions\Action;
use Filament\Actions\BulkAction;
use Filament\Actions\BulkActionGroup;
use Filament\Actions\DeleteBulkAction;
use Filament\Actions\EditAction;
use Filament\Actions\ViewAction;
use Filament\Support\Icons\Heroicon;
use Filament\Tables\Columns\TextColumn;
use Filament\Tables\Filters\SelectFilter;
use Filament\Tables\Table;
use Illuminate\Database\Eloquent\Collection;

class InquiriesTable
{
    public static function configure(Table $table): Table
    {
        return $table
            ->defaultSort('created_at', 'desc')
            ->columns([
                TextColumn::make('created_at')
                    ->label('Received')
                    ->dateTime('j M Y, H:i')
                    ->sortable(),

                TextColumn::make('name')
                    ->searchable()
                    ->weight(fn ($record) => $record->status === 'new' ? 'bold' : 'normal')
                    ->description(fn ($record) => $record->email),

                // Stored as language-neutral keys ('new_build'), so both are
                // rendered through Inquiry::label(), which falls back to the raw
                // value for anything it does not recognise.
                TextColumn::make('project_type')
                    ->label('Type')
                    ->badge()
                    ->formatStateUsing(fn (?string $state) => Inquiry::label($state, 'project_types'))
                    ->placeholder('—')
                    ->toggleable(),

                TextColumn::make('budget_range')
                    ->label('Budget')
                    ->formatStateUsing(fn (?string $state) => Inquiry::label($state, 'budget_ranges'))
                    ->placeholder('—')
                    ->toggleable(),

                TextColumn::make('message')
                    ->limit(60)
                    ->wrap()
                    ->searchable()
                    ->toggleable(),

                TextColumn::make('status')
                    ->badge()
                    ->sortable()
                    ->formatStateUsing(fn (string $state) => ucfirst($state))
                    ->color(fn (string $state) => match ($state) {
                        'new' => 'warning',
                        'replied' => 'success',
                        'archived' => 'gray',
                        default => 'info',
                    }),
            ])
            ->filters([
                SelectFilter::make('status')
                    ->options([
                        'new' => 'New',
                        'read' => 'Read',
                        'replied' => 'Replied',
                        'archived' => 'Archived',
                    ]),
            ])
            ->recordActions([
                ViewAction::make(),
                EditAction::make(),

                Action::make('markReplied')
                    ->label('Mark replied')
                    ->icon(Heroicon::OutlinedCheckCircle)
                    ->color('success')
                    ->visible(fn (Inquiry $record) => $record->status !== 'replied')
                    ->action(fn (Inquiry $record) => $record->update([
                        'status' => 'replied',
                        'replied_at' => now(),
                    ])),
            ])
            ->toolbarActions([
                BulkActionGroup::make([
                    BulkAction::make('archive')
                        ->label('Archive')
                        ->icon(Heroicon::OutlinedArchiveBox)
                        ->requiresConfirmation()
                        ->action(fn (Collection $records) => $records->each->update(['status' => 'archived']))
                        ->deselectRecordsAfterCompletion(),

                    DeleteBulkAction::make(),
                ]),
            ]);
    }
}
