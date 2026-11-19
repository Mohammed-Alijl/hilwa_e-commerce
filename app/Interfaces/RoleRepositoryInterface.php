<?php

namespace App\Interfaces;

use Illuminate\Support\Collection;
use Spatie\Permission\Models\Role;

interface RoleRepositoryInterface
{
    /** Get roles in their existing display order. */
    public function getAll(): Collection;

    /** Find a role with its permissions or fail. */
    public function find(int $id): Role;

    /** Persist a prepared role. */
    public function create(array $data): Role;

    /** Update a role or fail. */
    public function update(int $id, array $data): Role;

    /** Replace a role's permission associations. */
    public function syncPermissions(Role $role, array $permissions): Role;

    /** Delete a role or fail. */
    public function delete(int $id): bool;
}
