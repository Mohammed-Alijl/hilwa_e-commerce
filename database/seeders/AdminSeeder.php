<?php

namespace Database\Seeders;

use App\Models\Admin;
use App\Models\City;
use Illuminate\Database\Console\Seeds\WithoutModelEvents;
use Illuminate\Database\Seeder;
use Spatie\Permission\Models\Permission;
use Spatie\Permission\Models\Role;

class AdminSeeder extends Seeder
{
    /**
     * Run the database seeds.
     */
    public function run(): void
    {
        $role = Role::firstOrCreate(['name' => 'Admin', 'guard_name' => 'admin']);

        $permissions = Permission::where('guard_name', 'admin')->pluck('id')->all();
        $role->syncPermissions($permissions);

        $admin = Admin::firstOrCreate(
            ['email' => 'admin@admin.com'],
            [
                'first_name' => 'Mohammed',
                'last_name' => ' Alajel',
                'mobile_number' => '69997391',
                'password' => bcrypt('123456789'),
                'image' => 'default.png',
                'code' => 'Mohammed',
                'address' => 'Aljala',
                'roles_name' => ['Admin'],
                'city_id' => City::query()->first()->id,
                'limit_state' => true,
            ]
        );

        $admin->assignRole([$role->id]);
    }
}
