<?php

namespace Tests\Feature\Dashboard;

use App\Models\Admin;
use Illuminate\Foundation\Testing\RefreshDatabase;
use Inertia\Testing\AssertableInertia as Assert;
use PHPUnit\Framework\Attributes\DataProvider;
use Spatie\Permission\Models\Permission;
use Spatie\Permission\Models\Role;
use Tests\Concerns\ActingAsAdmin;
use Tests\TestCase;

class RoleTest extends TestCase
{
    use RefreshDatabase, ActingAsAdmin;

    private function role(array $overrides = []): Role
    {
        $role = new Role();
        $role->forceFill(array_merge([
            'name' => 'Existing Role',
            'guard_name' => 'admin',
        ], $overrides))->save();
        $role->syncPermissions(Permission::whereIn('name', ['view_order', 'edit_order'])->get());

        return $role;
    }

    private function rolePayload(): array
    {
        return [
            'name' => 'New Role',
            'permissions' => ['view_order', 'add_order'],
        ];
    }

    public function test_index_lists_roles_and_requires_permission(): void
    {
        Role::where('name', 'Admin')->delete();
        $role = $this->role();

        $this->actingAs($this->actingAsAdmin(['view_role']), 'admin')->get(route('roles.index'))
            ->assertOk()
            ->assertInertia(fn (Assert $page) => $page
                ->component('Dashboard/Roles/Index')
                ->has('roles.data')
                ->where('roles.data.0.id', $role->id)
                ->where('roles.data.0.name', 'Existing Role')
                ->where('roles.data.0.permissions_count', 2)
                ->has('groupedPermissions')
                ->where('filters.search', '')
                ->where('filters.per_page', 15)
                ->where('filters.page', 1));

        $this->actingAs($this->actingAsAdmin([]), 'admin')->get(route('roles.index'))->assertForbidden();
    }

    public function test_create_shows_grouped_permissions(): void
    {
        $this->actingAs($this->actingAsAdmin(['add_role']), 'admin')->get(route('roles.create'))
            ->assertOk()
            ->assertInertia(fn (Assert $page) => $page
                ->component('Dashboard/Roles/Create')
                ->has('groupedPermissions.order')
                ->missing('permissions'));
    }

    public function test_store_creates_role_and_returns_success(): void
    {
        $this->actingAs($this->actingAsAdmin(['add_role']), 'admin')->post(route('roles.store'), $this->rolePayload())
            ->assertRedirect(route('roles.index'))->assertSessionHas('add-success');

        $role = Role::where('name', 'New Role')->firstOrFail();
        $this->assertSame(['view_order', 'add_order'], $role->permissions->pluck('name')->all());
    }

    public function test_store_rejects_missing_permissions(): void
    {
        $this->actingAs($this->actingAsAdmin(['add_role']), 'admin')
            ->post(route('roles.store'), ['name' => 'Empty Role', 'permissions' => []])
            ->assertRedirect()
            ->assertSessionHasErrors('permissions');
    }

    public function test_show_and_edit_display_role_and_grouped_permissions(): void
    {
        $role = $this->role();
        $admin = $this->actingAs($this->actingAsAdmin(['view_role', 'edit_role']), 'admin');

        $admin->get(route('roles.show', $role->id))
            ->assertOk()
            ->assertInertia(fn (Assert $page) => $page
                ->component('Dashboard/Roles/Show')
                ->where('role.id', $role->id)
                ->where('role.permissions_count', 2)
                ->has('groupedPermissions'));
        $admin->get(route('roles.edit', $role->id))
            ->assertOk()
            ->assertInertia(fn (Assert $page) => $page
                ->component('Dashboard/Roles/Edit')
                ->where('role.id', $role->id)
                ->has('groupedPermissions'));
    }

    public function test_update_changes_role_fields(): void
    {
        $role = $this->role();
        Permission::firstOrCreate(['name' => 'view_order-status', 'guard_name' => 'admin']);

        $this->actingAs($this->actingAsAdmin(['edit_role']), 'admin')->put(route('roles.update', $role->id), [
            'name' => 'Updated Role',
            'permissions' => ['view_order', 'edit_order', 'view_order-status'],
        ])->assertRedirect(route('roles.index'))->assertSessionHas('edit-success');

        $role->refresh();
        $this->assertSame('Updated Role', $role->name);
        $this->assertCount(3, $role->permissions);
    }

    public function test_update_cannot_modify_admin_role(): void
    {
        $adminRole = Role::where('name', 'Admin')->firstOrFail();

        $this->actingAs($this->actingAsAdmin(['edit_role']), 'admin')
            ->put(route('roles.update', $adminRole->id), [
                'name' => 'Renamed',
                'permissions' => ['view_order'],
            ])->assertForbidden();
    }

    public function test_destroy_removes_unused_role(): void
    {
        $role = $this->role();

        $this->actingAs($this->actingAsAdmin(['delete_role']), 'admin')->delete(route('roles.destroy', $role->id))
            ->assertRedirect(route('roles.index'))->assertSessionHas('delete-success');

        $this->assertModelMissing($role);
    }

    public function test_destroy_rejects_role_assigned_to_users(): void
    {
        $role = $this->role();
        $admin = Admin::factory()->create();
        $admin->assignRole($role);

        $this->actingAs($this->actingAsAdmin(['delete_role']), 'admin')->delete(route('roles.destroy', $role->id))
            ->assertRedirect(route('roles.index'))->assertSessionHas('error');

        $this->assertModelExists($role);
    }

    public static function protectedEndpoints(): array
    {
        return [
            ['get', 'roles.index'],
            ['get', 'roles.create'],
            ['get', 'roles.show'],
            ['get', 'roles.edit'],
            ['post', 'roles.store'],
            ['put', 'roles.update'],
            ['delete', 'roles.destroy'],
        ];
    }

    #[\PHPUnit\Framework\Attributes\DataProvider('protectedEndpoints')]
    public function test_each_endpoint_denies_an_admin_without_its_permission(string $verb, string $name): void
    {
        $role = $this->role();
        $this->actingAs($this->actingAsAdmin(), 'admin')
            ->{$verb}(route($name, in_array($name, ['roles.show', 'roles.edit', 'roles.update', 'roles.destroy'], true) ? $role->id : []))
            ->assertForbidden();
    }
}
