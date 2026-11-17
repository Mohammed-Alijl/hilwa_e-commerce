<?php

namespace App\Repositories;

use App\Interfaces\PermissionRepositoryInterface;
use Illuminate\Support\Collection;
use Spatie\Permission\Models\Permission;

class PermissionRepository implements PermissionRepositoryInterface
{
    public function list(): Collection
    {
        return Permission::get();
    }

    public function byNames(array $names): Collection
    {
        return Permission::whereIn('name', $names)->get();
    }
}
