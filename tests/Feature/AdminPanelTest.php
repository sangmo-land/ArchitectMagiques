<?php

namespace Tests\Feature;

use App\Models\User;
use Illuminate\Foundation\Testing\RefreshDatabase;
use PHPUnit\Framework\Attributes\DataProvider;
use Tests\TestCase;

class AdminPanelTest extends TestCase
{
    use RefreshDatabase;

    private function admin(): User
    {
        return User::factory()->create(['is_admin' => true]);
    }

    public function test_login_page_is_reachable(): void
    {
        $this->get('/admin/login')->assertOk();
    }

    /**
     * Renders every admin screen. This is the cheapest way to catch a
     * mis-typed Filament schema component, which otherwise only blows up
     * the first time someone opens the page.
     */
    #[DataProvider('adminPages')]
    public function test_admin_pages_render(string $path): void
    {
        $this->actingAs($this->admin())
            ->get($path)
            ->assertOk();
    }

    /** @return array<string, array{string}> */
    public static function adminPages(): array
    {
        return [
            'dashboard' => ['/admin'],
            'projects index' => ['/admin/projects'],
            'projects create' => ['/admin/projects/create'],
            'categories' => ['/admin/categories'],
            'services index' => ['/admin/services'],
            'services create' => ['/admin/services/create'],
            'team index' => ['/admin/team-members'],
            'team create' => ['/admin/team-members/create'],
            'journal index' => ['/admin/journal-posts'],
            'journal create' => ['/admin/journal-posts/create'],
            'awards' => ['/admin/awards'],
            'testimonials' => ['/admin/testimonials'],
            'enquiries' => ['/admin/inquiries'],
            'site settings' => ['/admin/manage-site-settings'],
        ];
    }
}
