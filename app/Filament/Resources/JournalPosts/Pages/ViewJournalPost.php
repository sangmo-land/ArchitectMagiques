<?php

namespace App\Filament\Resources\JournalPosts\Pages;

use App\Filament\Resources\JournalPosts\JournalPostResource;
use Filament\Actions\EditAction;
use Filament\Resources\Pages\ViewRecord;

class ViewJournalPost extends ViewRecord
{
    protected static string $resource = JournalPostResource::class;

    protected function getHeaderActions(): array
    {
        return [
            EditAction::make(),
        ];
    }
}
