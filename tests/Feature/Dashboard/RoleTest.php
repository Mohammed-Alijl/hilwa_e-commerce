<?php

namespace Tests\Feature\Dashboard;

use Illuminate\Foundation\Testing\RefreshDatabase;
use RuntimeException;
use Spatie\Permission\Models\Permission;
use Spatie\Permission\Models\Role;
use Tests\Concerns\ActingAsAdmin;
use Tests\TestCase;

class RoleTest extends TestCase
{
    use RefreshDatabase, ActingAsAdmin;

    private function role(string $name = 'Editor'): Role
    {
        return Role::create(['name' => $name, 'guard_name' => 'admin']);
    }

    public function test_index_lists_roles_and_requires_permission(): void
    {
        $role = $this->role();
        $this->actingAs($this->actingAsAdmin(['view_role']), 'admin')->get(route('roles.index'))
            ->assertOk()->assertViewHas('roles', fn ($rows) => $rows->contains($role));

        $this->actingAs($this->actingAsAdmin([]), 'admin')->get(route('roles.index'))->assertForbidden();
    }

    public function test_create_renders_the_existing_permission_choices(): void
    {
        $this->actingAs($this->actingAsAdmin(['add_role']), 'admin')->get(route('roles.create'))
            ->assertOk()->assertViewHas('permission')->assertSee('value="view_unit"', false)->assertSee('value="edit_category"', false);
    }

    public function test_store_creates_admin_role_and_ignores_unknown_permission_names(): void
    {
        $this->actingAs($this->actingAsAdmin(['add_role']), 'admin')->post(route('roles.store'), [
            'name' => 'Editor', 'permission' => ['view_unit', 'edit_unit', 'unknown-permission'],
        ])->assertRedirect(route('roles.index'))->assertSessionHas('add-success');

        $role = Role::where('name', 'Editor')->firstOrFail();
        $this->assertSame('admin', $role->guard_name);
        $this->assertEqualsCanonicalizing(['view_unit', 'edit_unit'], $role->permissions->pluck('name')->all());
    }

    public function test_update_renames_role_and_replaces_permissions(): void
    {
        $role = $this->role();
        $role->givePermissionTo('view_unit');
        $this->actingAs($this->actingAsAdmin(['edit_role']), 'admin')->put(route('roles.update', $role->id), [
            'name' => 'Manager', 'permission' => ['edit_unit'],
        ])->assertRedirect(route('roles.index'))->assertSessionHas('edit-success');

        $this->assertSame('Manager', $role->refresh()->name);
        $this->assertSame(['edit_unit'], $role->permissions->pluck('name')->all());
    }

    public function test_show_displays_selected_permissions(): void
    {
        $role = $this->role();
        $role->givePermissionTo('view_unit');
        $this->actingAs($this->actingAsAdmin(['view_role']), 'admin')->get(route('roles.show', $role->id))
            ->assertOk()->assertViewIs('dashboard.roles.show')->assertViewHas('rolePermissions', ['view_unit']);
    }

    public function test_edit_displays_role_permissions_and_denies_the_admin_role(): void
    {
        $role = $this->role();
        $role->givePermissionTo('view_unit');
        $this->actingAs($this->actingAsAdmin(['edit_role']), 'admin')->get(route('roles.edit', $role->id))
            ->assertOk()->assertViewHas('permissions')->assertViewHas('rolePermissions', ['view_unit']);
        $this->get(route('roles.edit', Role::where('name', 'Admin')->firstOrFail()->id))->assertForbidden();
    }

    public function test_destroy_uses_posted_id_instead_of_route_id(): void
    {
        $routeRole = $this->role('Route Role');
        $postedRole = $this->role('Posted Role');
        $this->actingAs($this->actingAsAdmin(['delete_role']), 'admin')->delete(route('roles.destroy', $routeRole->id), ['id' => $postedRole->id])
            ->assertRedirect(route('roles.index'))->assertSessionHas('delete-success');

        $this->assertModelExists($routeRole);
        $this->assertModelMissing($postedRole);
    }

    public function test_permission_guard_failure_does_not_leave_a_created_role(): void
    {
        Permission::create(['name' => 'web-only', 'guard_name' => 'web']);
        $this->actingAs($this->actingAsAdmin(['add_role']), 'admin')->postJson(route('roles.store'), [
            'name' => 'Failed Role', 'permission' => ['web-only'],
        ])->assertServerError();

        $this->assertDatabaseMissing('roles', ['name' => 'Failed Role']);
    }

    public function test_permission_guard_failure_rolls_back_role_rename(): void
    {
        $role = $this->role();
        $role->givePermissionTo('view_unit');
        Permission::create(['name' => 'web-only', 'guard_name' => 'web']);
        $this->actingAs($this->actingAsAdmin(['edit_role']), 'admin')->putJson(route('roles.update', $role->id), [
            'name' => 'Changed', 'permission' => ['web-only'],
        ])->assertServerError();

        $this->assertSame('Editor', $role->refresh()->name);
        $this->assertSame(['view_unit'], $role->permissions->pluck('name')->all());
    }

    public function test_permission_entries_are_validated_before_role_creation(): void
    {
        $this->actingAs($this->actingAsAdmin(['add_role']), 'admin')->postJson(route('roles.store'), [
            'name' => 'Invalid Role', 'permission' => [['view_unit']],
        ])->assertUnprocessable()->assertJsonValidationErrors('permission.0');

        $this->assertDatabaseMissing('roles', ['name' => 'Invalid Role']);
    }

    public function test_destroy_requires_the_posted_id(): void
    {
        $role = $this->role();
        $this->actingAs($this->actingAsAdmin(['delete_role']), 'admin')->deleteJson(route('roles.destroy', $role->id))
            ->assertUnprocessable()->assertJsonValidationErrors('id');

        $this->assertModelExists($role);
    }

    public function test_failed_delete_keeps_role_permissions(): void
    {
        $role = $this->role();
        $role->givePermissionTo('view_unit');
        Role::deleting(function (Role $deleting) use ($role) {
            if ($deleting->id === $role->id) {
                throw new RuntimeException('Simulated role delete failure');
            }
        });
        $this->actingAs($this->actingAsAdmin(['delete_role']), 'admin')->deleteJson(route('roles.destroy', $role->id), ['id' => $role->id])
            ->assertServerError();

        $this->assertModelExists($role);
        $this->assertSame(['view_unit'], $role->refresh()->permissions->pluck('name')->all());
    }
}
