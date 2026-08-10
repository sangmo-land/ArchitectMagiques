<?php

namespace App\Filament\Support;

use Filament\Forms\Components\Textarea;
use Filament\Forms\Components\TextInput;

/**
 * The two SEO fields, declared once.
 *
 * The lengths are the whole point of this class. 60 and 160 characters are
 * where a search result starts truncating a title and a description — they
 * describe how a result will *look*, not what may be stored. Enforced as
 * `maxLength()` they became validation rules, and a validation rule on a field
 * nobody is editing can veto the whole form: the seeded settings row shipped
 * with a 68-character English title and a 184-character French description, so
 * changing the studio's email on the Contact tab failed validation over on the
 * Français tab and the email never saved. The studio's report was simply that
 * the contact details could not be changed.
 *
 * So the guidance lives in helper text now, and the only hard caps left are the
 * ones the columns genuinely impose. If a limit here ever becomes a rule again,
 * it has to be one the stored content can actually satisfy.
 */
final class Seo
{
    /** Where search results begin to truncate. Advice, not a constraint. */
    public const TITLE_TARGET = 60;

    public const DESCRIPTION_TARGET = 160;

    /** The real ceilings: `meta_title` is a string column, the other is text. */
    private const TITLE_MAX = 255;

    private const DESCRIPTION_MAX = 500;

    public static function title(string $name = 'meta_title', ?string $note = null): TextInput
    {
        return TextInput::make($name)
            ->label('Meta title')
            ->maxLength(self::TITLE_MAX)
            ->helperText(self::helper(self::TITLE_TARGET, 'title', $note))
            ->columnSpanFull();
    }

    public static function description(string $name = 'meta_description', ?string $note = null): Textarea
    {
        return Textarea::make($name)
            ->label('Meta description')
            ->rows(3)
            ->maxLength(self::DESCRIPTION_MAX)
            ->helperText(self::helper(self::DESCRIPTION_TARGET, 'description', $note))
            ->columnSpanFull();
    }

    /** Keeps the per-field note first and the shared guidance after it. */
    private static function helper(int $target, string $noun, ?string $note): string
    {
        $guidance = "Around {$target} characters reads best — a longer {$noun} still saves, search results just cut it off.";

        return $note === null ? $guidance : "{$note} {$guidance}";
    }
}
