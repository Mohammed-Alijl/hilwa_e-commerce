<?php

namespace Tests\Concerns;

use App\Models\Admin;
use Spatie\Permission\Models\Permission;
use Spatie\Permission\Models\Role;
use Spatie\Permission\PermissionRegistrar;

trait ActingAsAdmin
{
    /**
     * Create an admin holding exactly the given permissions and authenticate
     * them on the `admin` guard. Returns the admin for ->actingAs($admin, 'admin').
     *
     * @param  array<int, string>  $permissions
     */
    protected function actingAsAdmin(array $permissions = []): Admin
    {
        app(PermissionRegistrar::class)->forgetCachedPermissions();

        $admin = Admin::factory()->create();

        if ($permissions !== []) {
            $role = Role::create(['name' => 'test-'.uniqid(), 'guard_name' => 'admin']);
            foreach ($permissions as $name) {
                Permission::findOrCreate($name, 'admin');
            }
            $role->syncPermissions($permissions);
            $admin->assignRole($role);
        }

        return $admin;
    }
}
