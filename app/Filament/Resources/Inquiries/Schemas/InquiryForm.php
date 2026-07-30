<?php

namespace App\Filament\Resources\Inquiries\Schemas;

use Filament\Forms\Components\DateTimePicker;
use Filament\Forms\Components\Select;
use Filament\Forms\Components\Textarea;
use Filament\Forms\Components\TextInput;
use Filament\Schemas\Components\Section;
use Filament\Schemas\Schema;

class InquiryForm
{
    public static function configure(Schema $schema): Schema
    {
        return $schema->components([
            Section::make('Enquiry')
                ->description('Submitted from the public contact form.')
                ->columns(2)
                ->schema([
                    TextInput::make('name')->required()->maxLength(255),
                    TextInput::make('email')->label('Email address')->email()->required(),
                    TextInput::make('phone')->tel(),
                    TextInput::make('company'),
                    TextInput::make('project_type'),
                    TextInput::make('budget_range'),
                    TextInput::make('location'),
                    Textarea::make('message')->required()->rows(6)->columnSpanFull(),
                ]),

            Section::make('Triage')
                ->columns(2)
                ->schema([
                    Select::make('status')
                        ->required()
                        ->default('new')
                        ->native(false)
                        ->options([
                            'new' => 'New',
                            'read' => 'Read',
                            'replied' => 'Replied',
                            'archived' => 'Archived',
                        ]),

                    DateTimePicker::make('replied_at')
                        ->label('Replied at')
                        ->seconds(false),

                    Textarea::make('internal_notes')
                        ->rows(4)
                        ->helperText('Never shown to the sender.')
                        ->columnSpanFull(),
                ]),

            Section::make('Provenance')
                ->collapsed()
                ->columns(2)
                ->schema([
                    TextInput::make('ip_address')->disabled(),
                    TextInput::make('referrer')->disabled(),
                ]),
        ]);
    }
}
