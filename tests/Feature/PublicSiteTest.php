<?php

namespace Tests\Feature;

use App\Models\Category;
use App\Models\Inquiry;
use App\Models\JournalPost;
use App\Models\Project;
use Illuminate\Foundation\Testing\RefreshDatabase;
use Tests\TestCase;

class PublicSiteTest extends TestCase
{
    use RefreshDatabase;

    private function project(array $attributes = []): Project
    {
        return Project::create([
            'category_id' => Category::firstOrCreate(
                ['slug' => 'residential'],
                ['name' => 'Residential'],
            )->id,
            'title' => 'Maison Lauze',
            'slug' => 'maison-lauze',
            'excerpt' => 'A stone farmhouse reopened to its valley.',
            'year' => 2024,
            'city' => 'Hérault',
            'country' => 'France',
            'status' => 'completed',
            'is_published' => true,
            'published_at' => now()->subDay(),
            ...$attributes,
        ]);
    }

    public function test_home_page_renders(): void
    {
        $this->get('/')->assertOk();
    }

    public function test_static_pages_render(): void
    {
        foreach (['/projects', '/studio', '/services', '/journal', '/contact'] as $path) {
            $this->get($path)->assertOk();
        }
    }

    public function test_published_project_is_visible(): void
    {
        $project = $this->project();

        $this->get("/projects/{$project->slug}")
            ->assertOk()
            ->assertSee('Maison Lauze');
    }

    public function test_unpublished_project_is_hidden(): void
    {
        $project = $this->project(['is_published' => false]);

        $this->get("/projects/{$project->slug}")->assertNotFound();
    }

    public function test_projects_can_be_filtered_by_category(): void
    {
        $this->project();

        $this->get('/projects?category=residential')->assertOk();
        $this->get('/projects?category=does-not-exist')->assertOk();
    }

    public function test_unpublished_journal_post_is_hidden(): void
    {
        $post = JournalPost::create([
            'title' => 'Draft essay',
            'slug' => 'draft-essay',
            'is_published' => false,
        ]);

        $this->get("/journal/{$post->slug}")->assertNotFound();
    }

    public function test_sitemap_lists_published_content_only(): void
    {
        $this->project();
        $this->project(['title' => 'Hidden', 'slug' => 'hidden', 'is_published' => false]);

        $this->get('/sitemap.xml')
            ->assertOk()
            ->assertHeader('Content-Type', 'application/xml')
            ->assertSee('maison-lauze')
            ->assertDontSee('/projects/hidden');
    }

    public function test_contact_form_stores_an_enquiry(): void
    {
        // Options travel as language-neutral keys, not display labels, so a
        // French visitor's enquiry is stored identically to an English one.
        $response = $this->post('/contact', [
            'name' => 'Marianne Dufour',
            'email' => 'marianne@example.com',
            'project_type' => 'new_build',
            'budget_range' => 'over_500m',
            'message' => 'We are considering a new civic building in Yaoundé and would like to talk.',
        ]);

        $response->assertRedirect();
        $response->assertSessionHas('success');

        $this->assertDatabaseHas('inquiries', [
            'email' => 'marianne@example.com',
            'status' => 'new',
            'project_type' => 'new_build',
            'budget_range' => 'over_500m',
        ]);
    }

    public function test_contact_form_validates_input(): void
    {
        $this->post('/contact', ['name' => '', 'email' => 'nope', 'message' => 'too short'])
            ->assertSessionHasErrors(['name', 'email', 'message']);

        $this->assertSame(0, Inquiry::count());
    }

    public function test_honeypot_blocks_automated_submissions(): void
    {
        $this->post('/contact', [
            'name' => 'Bot',
            'email' => 'bot@example.com',
            'message' => 'Cheap backlinks for your website, please click here now.',
            'website' => 'http://spam.example',
        ])->assertSessionHasErrors('website');

        $this->assertSame(0, Inquiry::count());
    }

    public function test_guests_cannot_reach_the_admin_panel(): void
    {
        $this->get('/admin')->assertRedirect();
    }

    public function test_non_admin_users_cannot_reach_the_admin_panel(): void
    {
        $user = \App\Models\User::factory()->create(['is_admin' => false]);

        $this->actingAs($user)->get('/admin')->assertForbidden();
    }
}
