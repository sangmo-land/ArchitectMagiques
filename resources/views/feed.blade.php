<?php echo '<?xml version="1.0" encoding="UTF-8"?>'."\n"; ?>
{{-- Namespaces are declared once on the root rather than repeated per item:
     dc: for the author, media: for the cover image. `enclosure` is deliberately
     not used — it requires a byte length we do not have, and length="0" fails a
     strict validator. --}}
<rss version="2.0"
    xmlns:atom="http://www.w3.org/2005/Atom"
    xmlns:dc="http://purl.org/dc/elements/1.1/"
    xmlns:media="http://search.yahoo.com/mrss/">
    <channel>
        <title>{{ $title }}</title>
        <link>{{ $link }}</link>
        <description>{{ $description }}</description>
        <language>{{ $language }}</language>
        <lastBuildDate>{{ $updated->toRfc2822String() }}</lastBuildDate>
        {{-- Required by the spec so a reader can tell where it fetched this
             from — and, with one feed per language, which one it followed. --}}
        <atom:link href="{{ $self }}" rel="self" type="application/rss+xml" />
@foreach ($posts as $post)
        <item>
            <title>{{ $post['title'] }}</title>
            <link>{{ $post['link'] }}</link>
            {{-- The URL is the stable identifier: a slug never changes once
                 published, so an edited post is not re-shown as new. --}}
            <guid isPermaLink="true">{{ $post['link'] }}</guid>
@if ($post['excerpt'])
            <description>{{ $post['excerpt'] }}</description>
@endif
@if ($post['published_at'])
            <pubDate>{{ $post['published_at']->toRfc2822String() }}</pubDate>
@endif
@if ($post['author'])
            <dc:creator>{{ $post['author'] }}</dc:creator>
@endif
@if ($post['category'])
            <category>{{ $post['category'] }}</category>
@endif
@if ($post['image'])
            <media:thumbnail url="{{ $post['image'] }}" />
@endif
        </item>
@endforeach
    </channel>
</rss>
