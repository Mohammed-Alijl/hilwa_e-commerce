<?php

namespace App\Repositories;

use App\Interfaces\RoleRepositoryInterface;
use Illuminate\Contracts\Pagination\LengthAwarePaginator;
use Illuminate\Database\Eloquent\Builder;
use Illuminate\Support\Collection;
use Spatie\Permission\Models\Role;

class RoleRepository implements RoleRepositoryInterface
{
    public function getAll(): Collection
    {
        return Role::orderBy('id', 'Asc')->get();
    }

    public function paginate(array $filters): LengthAwarePaginator
    {
        return Role::with('permissions')
            ->withCount('permissions')
            ->when($filters['search'] ?? null, function (Builder $query, string $search) {
                $query->where('name', 'like', '%'.$search.'%');
            })
            ->orderBy('id')
            ->paginate((int) ($filters['per_page'] ?? 15))
            ->through(fn (Role $role): array => $this->row($role));
    }

    /** @return array<string, mixed> */
    private function row(Role $role): array
    {
        return [
            'id' => $role->id,
            'name' => $role->name,
            'guard_name' => $role->guard_name,
            'permissions_count' => $role->permissions_count,
            'permissions' => $role->permissions->pluck('name')->all(),
        ];
    }

    public function find(int $id): Role
    {
        return Role::with('permissions')->findOrFail($id);
    }

    public function create(array $data): Role
    {
        return Role::create($data);
    }

    public function update(int $id, array $data): Role
    {
        $role = $this->find($id);
        $role->update($data);

        return $role;
    }

    public function syncPermissions(Role $role, array $permissions): Role
    {
        $role->syncPermissions($permissions);

        return $role;
    }

    public function delete(int $id): bool
    {
        return (bool) $this->find($id)->delete();
    }
}
