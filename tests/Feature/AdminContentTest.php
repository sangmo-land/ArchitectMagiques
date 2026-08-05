<?php

namespace Tests\Feature;

use App\Filament\Pages\ManageSiteSettings;
use App\Filament\Resources\Projects\Pages\CreateProject;
use App\Filament\Resources\Projects\Pages\ListProjects;
use App\Models\Category;
use App\Models\Project;
use App\Models\SiteSetting;
use App\Models\User;
use Illuminate\Foundation\Testing\RefreshDatabase;
use Livewire\Livewire;
use Tests\TestCase;

/**
 * Exercises the admin forms end to end. Rendering a Filament page proves the
 * schema is valid; these tests prove it actually round-trips data.
 */
class AdminContentTest extends TestCase
{
    use RefreshDatabase;

    protected function setUp(): void
    {
        parent::setUp();

        $this->actingAs(User::factory()->create(['is_admin' => true]));
    }

    public function test_a_project_can_be_created_through_the_admin(): void
    {
        $category = Category::create(['name' => 'Cultural', 'slug' => 'cultural']);

        Livewire::test(CreateProject::class)
            ->fillForm([
                'title' => 'Halle Tissot',
                'slug' => 'halle-tissot',
                'subtitle' => 'A covered market becomes an art hall',
                'category_id' => $category->id,
                'excerpt' => 'Cast iron stripped back to its structure.',
                'city' => 'Nancy',
                'country' => 'France',
                'year' => 2023,
                'status' => 'completed',
                'area_sqm' => 2400,
                'is_published' => true,
                'is_featured' => true,
                'credits' => [
                    ['role' => 'Photography', 'name' => 'Iwan Baan'],
                ],
            ])
            ->call('create')
            ->assertHasNoFormErrors();

        $project = Project::firstWhere('slug', 'halle-tissot');

        $this->assertNotNull($project);
        $this->assertSame('Nancy', $project->city);
        $this->assertTrue($project->is_published);
        $this->assertSame([['role' => 'Photography', 'name' => 'Iwan Baan']], $project->credits);
    }

    public function test_project_slugs_must_be_unique(): void
    {
        Category::create(['name' => 'Cultural', 'slug' => 'cultural']);
        Project::create(['title' => 'Existing', 'slug' => 'halle-tissot', 'status' => 'completed']);

        Livewire::test(CreateProject::class)
            ->fillForm([
                'title' => 'Halle Tissot',
                'slug' => 'halle-tissot',
                'status' => 'completed',
            ])
            ->call('create')
            ->assertHasFormErrors(['slug']);
    }

    public function test_the_projects_table_lists_records(): void
    {
        $project = Project::create([
            'title' => 'Maison Lauze',
            'slug' => 'maison-lauze',
            'status' => 'completed',
        ]);

        Livewire::test(ListProjects::class)
            ->assertCanSeeTableRecords([$project]);
    }

    public function test_site_settings_can_be_saved(): void
    {
        Livewire::test(ManageSiteSettings::class)
            ->fillForm([
                'studio_name' => 'Rock Entreprise and Partners',
                'tagline' => 'Between landscape, light and material.',
                'email' => 'studio@architectmagiques.test',
                'city' => 'Paris',
                'stats' => [
                    ['value' => '120+', 'label' => 'Projects delivered'],
                ],
            ])
            ->call('save')
            ->assertHasNoFormErrors();

        $settings = SiteSetting::current()->fresh();

        $this->assertSame('Between landscape, light and material.', $settings->tagline);
        $this->assertSame('Paris', $settings->city);
        $this->assertSame([['value' => '120+', 'label' => 'Projects delivered']], $settings->stats);
    }
}
