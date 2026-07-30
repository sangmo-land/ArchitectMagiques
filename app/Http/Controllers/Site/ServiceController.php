<?php

namespace App\Http\Controllers\Site;

use App\Http\Controllers\Controller;
use App\Models\Service;
use Inertia\Inertia;
use Inertia\Response;

class ServiceController extends Controller
{
    public function index(): Response
    {
        return Inertia::render('Services', [
            'services' => Service::query()
                ->published()
                ->orderBy('sort_order')
                ->get()
                ->map(fn (Service $service) => [
                    'id' => $service->id,
                    'slug' => $service->slug,
                    'image' => $service->image,
                    // Editorial numbering ("01"), not language.
                    'number' => $service->number,

                    'title' => $service->tr('title'),
                    'summary' => $service->tr('summary'),
                    'description' => $service->tr('description'),
                    'deliverables' => $service->tr('deliverables'),
                ]),

            'seo' => [
                'title' => __('site.seo.services.title'),
                'description' => __('site.seo.services.description'),
            ],
        ]);
    }
}
