<?php

namespace App\Filament\Resources\JournalPosts;

use App\Filament\Resources\JournalPosts\Pages\CreateJournalPost;
use App\Filament\Resources\JournalPosts\Pages\EditJournalPost;
use App\Filament\Resources\JournalPosts\Pages\ListJournalPosts;
use App\Filament\Resources\JournalPosts\Pages\ViewJournalPost;
use App\Filament\Resources\JournalPosts\Schemas\JournalPostForm;
use App\Filament\Resources\JournalPosts\Schemas\JournalPostInfolist;
use App\Filament\Resources\JournalPosts\Tables\JournalPostsTable;
use App\Models\JournalPost;
use BackedEnum;
use Filament\Resources\Resource;
use Filament\Schemas\Schema;
use Filament\Support\Icons\Heroicon;
use Filament\Tables\Table;

class JournalPostResource extends Resource
{
    protected static ?string $model = JournalPost::class;

    protected static string|BackedEnum|null $navigationIcon = Heroicon::OutlinedNewspaper;

    protected static ?string $recordTitleAttribute = 'title';

    protected static ?string $navigationLabel = 'Journal';

    protected static string|\UnitEnum|null $navigationGroup = 'Content';

    protected static ?int $navigationSort = 1;

    public static function form(Schema $schema): Schema
    {
        return JournalPostForm::configure($schema);
    }

    public static function infolist(Schema $schema): Schema
    {
        return JournalPostInfolist::configure($schema);
    }

    public static function table(Table $table): Table
    {
        return JournalPostsTable::configure($table);
    }

    public static function getRelations(): array
    {
        return [
            //
        ];
    }

    public static function getPages(): array
    {
        return [
            'index' => ListJournalPosts::route('/'),
            'create' => CreateJournalPost::route('/create'),
            'view' => ViewJournalPost::route('/{record}'),
            'edit' => EditJournalPost::route('/{record}/edit'),
        ];
    }
}
