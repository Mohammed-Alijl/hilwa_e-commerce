<?php

namespace App\Repositories;

use App\Interfaces\AdminRepositoryInterface;
use App\Models\Admin;
use Illuminate\Support\Collection;

class AdminRepository implements AdminRepositoryInterface
{
    public function list(): Collection
    {
        return Admin::get();
    }

    public function find(int $id): Admin
    {
        return Admin::with('roles')->findOrFail($id);
    }

    public function create(array $data): Admin
    {
        return Admin::create($data);
    }

    public function update(int $id, array $data): Admin
    {
        $admin = $this->find($id);
        $admin->update($data);

        return $admin;
    }

    public function syncRoles(Admin $admin, array|string $roles): Admin
    {
        $admin->syncRoles($roles);

        return $admin;
    }

    public function delete(int $id): bool
    {
        return (bool) $this->find($id)->delete();
    }

    public function emailExists(string $email): bool
    {
        return Admin::where('email', $email)->exists();
    }

    public function mobileExists(string $mobile): bool
    {
        return Admin::where('mobile_number', $mobile)->exists();
    }

    public function codeExists(string $code): bool
    {
        return Admin::where('code', $code)->exists();
    }
}
