<?php

namespace Tests\Feature\Dashboard;

use App\Models\Admin;
use App\Models\City;
use App\Models\User;
use Illuminate\Foundation\Testing\RefreshDatabase;
use Illuminate\Support\Facades\DB;
use Illuminate\Support\Facades\Hash;
use RuntimeException;
use Spatie\Permission\Models\Role;
use Tests\Concerns\ActingAsAdmin;
use Tests\Concerns\IsolatesImageUploads;
use Tests\TestCase;

class AdminTest extends TestCase
{
    use RefreshDatabase, ActingAsAdmin, IsolatesImageUploads;

    private function admin(string $image = 'default.png'): Admin
    {
        $role = Role::findOrCreate('Editor', 'admin');
        $admin = Admin::factory()->create([
            'first_name' => 'Mona', 'roles_name' => 'Editor', 'image' => $image,
            'email' => 'target-admin@example.test', 'mobile_number' => '11112222', 'code' => 'CODE1234',
        ]);
        $admin->assignRole($role);

        return $admin;
    }

    private function storeData(): array
    {
        Role::findOrCreate('Editor', 'admin');

        return [
            'first_name' => 'Mona', 'last_name' => 'Ali', 'email' => 'new-admin@example.test',
            'mobile_number' => '12345678', 'password' => 'admin-password', 'confirm-password' => 'admin-password',
            'roles_name' => 'Editor', 'city_id' => City::firstOrFail()->id, 'code' => '87654321', 'address' => 'Doha',
        ];
    }

    private function imageAdmin(): Admin
    {
        mkdir('img/admins', 0777, true);
        $this->pngUpload()->move('img/admins', 'existing.png');

        return $this->admin('existing.png');
    }

    public function test_index_lists_admins_and_requires_permission(): void
    {
        $admin = $this->admin();
        $this->actingAs($this->actingAsAdmin(['view_user']), 'admin')->get(route('users.index'))
            ->assertOk()->assertViewHas('users', fn ($rows) => $rows->contains($admin));
        $this->actingAs($this->actingAsAdmin([]), 'admin')->get(route('users.index'))->assertForbidden();
    }

    public function test_create_and_edit_restore_existing_state_choices(): void
    {
        $admin = $this->admin();
        $this->actingAs($this->actingAsAdmin(['add_user', 'edit_user']), 'admin')->get(route('users.create'))
            ->assertOk()->assertViewHas('states')->assertViewHas('roles');
        $this->get(route('users.edit', $admin->id))->assertOk()->assertViewHas('states')->assertViewHas('userRole', 'Editor');
        $this->get(route('users.edit', Admin::where('email', 'admin@admin.com')->firstOrFail()->id))->assertForbidden();
    }

    public function test_store_hashes_password_assigns_role_and_keeps_default_image(): void
    {
        $this->actingAs($this->actingAsAdmin(['add_user']), 'admin')->post(route('users.store'), $this->storeData() + ['limit_state' => '0'])
            ->assertRedirect(route('users.index'))->assertSessionHas('add-success');

        $admin = Admin::where('email', 'new-admin@example.test')->firstOrFail();
        $this->assertTrue(Hash::check('admin-password', $admin->password));
        $this->assertSame(['Editor'], $admin->roles->pluck('name')->all());
        $this->assertSame('default.png', $admin->image);
        $this->assertDatabaseHas('admins', ['id' => $admin->id, 'limit_state' => 1, 'address' => 'Doha']);
    }

    public function test_store_uploads_to_the_existing_admin_directory(): void
    {
        $this->actingAs($this->actingAsAdmin(['add_user']), 'admin')->post(route('users.store'), $this->storeData() + ['pic' => $this->pngUpload()])
            ->assertRedirect(route('users.index'))->assertSessionHas('add-success');

        $admin = Admin::where('email', 'new-admin@example.test')->firstOrFail();
        $this->assertFileExists('img/admins/'.$admin->image);
        $this->assertDatabaseHas('admins', ['id' => $admin->id, 'limit_state' => 0]);
    }

    public function test_store_accepts_an_omitted_optional_address(): void
    {
        $data = $this->storeData();
        unset($data['address']);
        $this->actingAs($this->actingAsAdmin(['add_user']), 'admin')->post(route('users.store'), $data)
            ->assertRedirect(route('users.index'))->assertSessionHas('add-success');

        $this->assertDatabaseHas('admins', ['email' => 'new-admin@example.test', 'address' => null]);
    }

    public function test_account_update_changes_supplied_roles_and_replaces_image(): void
    {
        $admin = $this->imageAdmin();
        Role::findOrCreate('Manager', 'admin');
        $password = $admin->password;
        $this->actingAs($this->actingAsAdmin(['edit_user']), 'admin')->put(route('users.update', $admin->id), [
            'first_name' => 'Updated', 'roles_name' => 'Manager', 'pic' => $this->pngUpload(),
        ])->assertRedirect(route('users.index'))->assertSessionHas('edit-success');

        $admin->refresh();
        $this->assertSame('Updated', $admin->first_name);
        $this->assertSame($password, $admin->password);
        $this->assertSame(['Manager'], $admin->roles->pluck('name')->all());
        $this->assertFileExists('img/admins/'.$admin->image);
        $this->assertFileDoesNotExist('img/admins/existing.png');
    }

    public function test_password_update_does_not_change_account_fields_roles_or_image(): void
    {
        $admin = $this->admin();
        Role::findOrCreate('Manager', 'admin');
        $this->actingAs($this->actingAsAdmin(['edit_user']), 'admin')->put(route('users.update', $admin->id), [
            'password' => 'new-password', 'confirm-password' => 'new-password', 'first_name' => 'Ignored',
            'roles_name' => 'Manager', 'pic' => $this->pngUpload(),
        ])->assertRedirect(route('users.index'))->assertSessionHas('edit-success');

        $admin->refresh();
        $this->assertTrue(Hash::check('new-password', $admin->password));
        $this->assertSame('Mona', $admin->first_name);
        $this->assertSame(['Editor'], $admin->roles->pluck('name')->all());
        $this->assertSame('default.png', $admin->image);
        $this->assertDirectoryDoesNotExist('img/admins');
    }

    public function test_account_update_without_roles_keeps_existing_assignments(): void
    {
        $admin = $this->admin();
        $this->actingAs($this->actingAsAdmin(['edit_user']), 'admin')->put(route('users.update', $admin->id), ['first_name' => 'Updated'])
            ->assertRedirect(route('users.index'))->assertSessionHas('edit-success');

        $this->assertSame(['Editor'], $admin->refresh()->roles->pluck('name')->all());
    }

    public function test_role_sync_does_not_delete_another_model_types_assignments(): void
    {
        $admin = $this->admin();
        $role = $admin->roles->first();
        DB::table('model_has_roles')->insert(['model_type' => User::class, 'model_id' => $admin->id, 'role_id' => $role->id]);
        $this->actingAs($this->actingAsAdmin(['edit_user']), 'admin')->put(route('users.update', $admin->id), ['roles_name' => 'Editor'])
            ->assertRedirect(route('users.index'));

        $this->assertDatabaseHas('model_has_roles', ['model_type' => User::class, 'model_id' => $admin->id, 'role_id' => $role->id]);
    }

    public function test_show_keeps_role_map_and_missing_admin_redirect(): void
    {
        $admin = $this->admin();
        $this->actingAs($this->actingAsAdmin(['view_user']), 'admin')->get(route('users.show', $admin->id))
            ->assertOk()->assertViewHas('userRole', ['Editor' => 'Editor']);
        $this->from(route('users.index'))->get(route('users.show', 999999999))->assertRedirect(route('users.index'))->assertSessionHasErrors();
    }

    public function test_destroy_uses_posted_id_keeps_default_image_and_flash_key(): void
    {
        $admin = $this->admin();
        mkdir('img/admins', 0777, true);
        $this->pngUpload()->move('img/admins', 'default.png');
        $actor = $this->actingAsAdmin(['delete_user']);
        $this->actingAs($actor, 'admin')->from(route('users.index'))->delete(route('users.destroy', $actor->id), ['id' => $admin->id])
            ->assertRedirect(route('users.index'))->assertSessionHas('delete-message');

        $this->assertModelMissing($admin);
        $this->assertModelExists($actor);
        $this->assertFileExists('img/admins/default.png');
    }

    public function test_role_assignment_failure_rolls_back_created_admin_and_upload(): void
    {
        Role::create(['name' => 'Web Only', 'guard_name' => 'web']);
        $data = array_replace($this->storeData(), ['roles_name' => 'Web Only', 'pic' => $this->pngUpload()]);
        $this->actingAs($this->actingAsAdmin(['add_user']), 'admin')->post(route('users.store'), $data)->assertServerError();

        $this->assertDatabaseMissing('admins', ['email' => 'new-admin@example.test']);
        $this->assertSame([], glob('img/admins/*'));
    }

    public function test_role_sync_failure_rolls_back_account_and_keeps_original_image(): void
    {
        $admin = $this->imageAdmin();
        Role::create(['name' => 'Web Only', 'guard_name' => 'web']);
        $this->actingAs($this->actingAsAdmin(['edit_user']), 'admin')->put(route('users.update', $admin->id), [
            'first_name' => 'Changed', 'roles_name' => 'Web Only', 'pic' => $this->pngUpload(),
        ])->assertServerError();

        $this->assertDatabaseHas('admins', ['id' => $admin->id, 'first_name' => 'Mona', 'image' => 'existing.png']);
        $this->assertSame(['Editor'], $admin->refresh()->roles->pluck('name')->all());
        $this->assertSame(['img/admins/existing.png'], glob('img/admins/*'));
    }

    public function test_failed_delete_preserves_roles_and_image(): void
    {
        $admin = $this->imageAdmin();
        Admin::deleting(function (Admin $deleting) use ($admin) {
            if ($deleting->id === $admin->id) {
                throw new RuntimeException('Simulated admin deletion failure');
            }
        });
        $this->actingAs($this->actingAsAdmin(['delete_user']), 'admin')->delete(route('users.destroy', $admin->id), ['id' => $admin->id])->assertServerError();

        $this->assertModelExists($admin);
        $this->assertSame(['Editor'], $admin->refresh()->roles->pluck('name')->all());
        $this->assertFileExists('img/admins/existing.png');
    }

    /** @dataProvider lookupFields */
    public function test_ajax_checks_admin_values(string $endpoint, string $field, string $value): void
    {
        $this->admin();
        $this->actingAs($this->actingAsAdmin([]), 'admin')->post('admin/'.$endpoint, [$field => $value])->assertOk()->assertExactJson(['exists' => true]);
        $this->post('admin/'.$endpoint, [$field => 'not-found'])->assertOk()->assertExactJson(['exists' => false]);
    }

    public static function lookupFields(): array
    {
        return [
            ['check-email', 'email', 'target-admin@example.test'],
            ['check-mobile', 'mobile_number', '11112222'],
            ['check-code', 'code', 'CODE1234'],
        ];
    }

    public function test_ajax_does_not_report_customer_accounts_as_duplicate_admins(): void
    {
        User::forceCreate(['name' => 'Customer', 'email' => 'customer@example.test', 'mobile_number' => '87654321', 'password' => 'unused', 'type' => 'customer']);
        $this->actingAs($this->actingAsAdmin([]), 'admin')->post('admin/check-email', ['email' => 'customer@example.test'])->assertOk()->assertExactJson(['exists' => false]);
        $this->post('admin/check-mobile', ['mobile_number' => '87654321'])->assertOk()->assertExactJson(['exists' => false]);
    }

    public function test_lookup_validates_malformed_input(): void
    {
        $this->actingAs($this->actingAsAdmin([]), 'admin')->postJson('admin/check-email', ['email' => ['bad']])
            ->assertUnprocessable()->assertJsonValidationErrors('email');
    }

    public function test_destroy_requires_posted_id(): void
    {
        $admin = $this->admin();
        $this->actingAs($this->actingAsAdmin(['delete_user']), 'admin');
        $this->deleteJson(route('users.destroy', $admin->id))->assertUnprocessable()->assertJsonValidationErrors('id');
        $this->assertModelExists($admin);
    }

    public function test_update_validates_code_in_the_admin_table(): void
    {
        $admin = $this->admin();
        $this->actingAs($this->actingAsAdmin(['edit_user']), 'admin')->put(route('users.update', $admin->id), ['code' => 'CODE1234', 'roles_name' => 'Editor'])
            ->assertRedirect(route('users.index'))->assertSessionHas('edit-success');
        $this->assertSame('CODE1234', $admin->refresh()->code);
    }

    public function test_password_arrays_are_rejected_before_hashing(): void
    {
        $admin = $this->admin();
        $this->actingAs($this->actingAsAdmin(['edit_user']), 'admin')->putJson(route('users.update', $admin->id), [
            'password' => ['bad'], 'confirm-password' => ['bad'],
        ])->assertUnprocessable()->assertJsonValidationErrors('password');
        $this->assertTrue(Hash::check('password', $admin->refresh()->password));
    }
}
