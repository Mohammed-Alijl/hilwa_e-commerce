<?php

namespace Tests\Feature\Dashboard;

use App\Http\Controllers\Dashboard\ProfileController;
use App\Models\Admin;
use App\Services\ProfileService;
use Illuminate\Contracts\Http\Kernel;
use Illuminate\Foundation\Testing\RefreshDatabase;
use Illuminate\Support\Facades\Hash;
use Illuminate\Support\Facades\Route;
use Illuminate\Validation\ValidationException;
use Tests\Concerns\ActingAsAdmin;
use Tests\TestCase;

class ProfileUpdateTest extends TestCase
{
    use RefreshDatabase, ActingAsAdmin;

    protected function setUp(): void
    {
        parent::setUp();
        $this->app->make(Kernel::class)->bootstrap();

        Route::middleware(['web', 'auth:admin'])->group(function () {
            Route::get('/__test/profile/edit', fn () => 'profile')->name('profile.edit');
            Route::put('/__test/profile', [ProfileController::class, 'update']);
            Route::delete('/__test/profile', [ProfileController::class, 'destroy']);
        });

        Route::getRoutes()->refreshNameLookups();
    }

    private function authenticatedAdmin(): Admin
    {
        $admin = $this->actingAsAdmin([]);
        $this->actingAs($admin, 'admin');

        return $admin;
    }

    public function test_profile_update_changes_email_clears_verification_and_keeps_status(): void
    {
        $admin = $this->authenticatedAdmin();
        $firstName = $admin->first_name;

        $this->put('/__test/profile', ['email' => 'new-profile@example.test', 'name' => 'Ignored'])
            ->assertRedirect(url('/__test/profile/edit'))
            ->assertSessionHas('status', 'profile-updated');

        $admin->refresh();
        $this->assertSame('new-profile@example.test', $admin->email);
        $this->assertNull($admin->email_verified_at);
        $this->assertSame($firstName, $admin->first_name);
    }

    public function test_profile_update_rejects_another_admins_email(): void
    {
        $other = Admin::factory()->create();
        $this->authenticatedAdmin();

        $this->put('/__test/profile', ['email' => $other->email])
            ->assertSessionHasErrors('email');
    }

    public function test_password_change_hashes_the_new_password_and_keeps_status(): void
    {
        $admin = $this->authenticatedAdmin();
        $url = url('admin/password');

        $this->from($url)->put($url, [
            'current_password' => 'password',
            'password' => 'new-password',
            'password_confirmation' => 'new-password',
        ])->assertRedirect($url)->assertSessionHas('status', 'password-updated');

        $this->assertTrue(Hash::check('new-password', $admin->refresh()->password));
    }

    public function test_password_change_rejects_wrong_current_password_in_updatePassword_bag(): void
    {
        $admin = $this->authenticatedAdmin();
        $url = url('admin/password');

        $this->from($url)->put($url, [
            'current_password' => 'wrong-password',
            'password' => 'new-password',
            'password_confirmation' => 'new-password',
        ])->assertRedirect($url)->assertSessionHasErrors(['current_password'], null, 'updatePassword');

        $this->assertFalse(Hash::check('new-password', $admin->refresh()->password));
    }

    public function test_profile_service_update_rejects_wrong_current_password_for_password_change(): void
    {
        $admin = $this->authenticatedAdmin();

        try {
            app(ProfileService::class)->update($admin->id, [
                'current_password' => 'wrong-password', 'password' => 'new-password',
            ]);
            $this->fail('Expected a password validation exception.');
        } catch (ValidationException $e) {
            $this->assertArrayHasKey('current_password', $e->errors());
        }

        $this->assertFalse(Hash::check('new-password', $admin->refresh()->password));
    }

    public function test_profile_service_update_hashes_password_without_touching_account_fields(): void
    {
        $admin = $this->authenticatedAdmin();
        $firstName = $admin->first_name;
        $email = $admin->email;

        app(ProfileService::class)->update($admin->id, [
            'current_password' => 'password', 'password' => 'new-password',
        ]);

        $admin->refresh();
        $this->assertTrue(Hash::check('new-password', $admin->password));
        $this->assertSame($firstName, $admin->first_name);
        $this->assertSame($email, $admin->email);
    }

    public function test_profile_service_delete_rejects_wrong_current_password(): void
    {
        $admin = $this->authenticatedAdmin();

        try {
            app(ProfileService::class)->delete($admin->id, 'wrong-password');
            $this->fail('Expected a password validation exception.');
        } catch (ValidationException $e) {
            $this->assertArrayHasKey('password', $e->errors());
        }

        $this->assertModelExists($admin);
    }

    public function test_profile_service_delete_removes_the_admin(): void
    {
        $admin = $this->authenticatedAdmin();

        $this->assertTrue(app(ProfileService::class)->delete($admin->id, 'password'));

        $this->assertModelMissing($admin);
    }

    public function test_profile_destroy_keeps_logout_and_redirect_after_service_delete(): void
    {
        $admin = $this->authenticatedAdmin();

        $this->delete('/__test/profile', ['password' => 'password'])
            ->assertRedirect('/');

        $this->assertModelMissing($admin);
        $this->assertGuest('admin');
    }
}
