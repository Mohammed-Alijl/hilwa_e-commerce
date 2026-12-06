<?php

namespace App\Services;

use App\Interfaces\PermissionRepositoryInterface;
use App\Interfaces\RoleRepositoryInterface;
use Illuminate\Auth\Access\AuthorizationException;
use Illuminate\Support\Facades\DB;
use Illuminate\Support\Facades\Log;
use Spatie\Permission\Models\Role;
use Throwable;

class RoleService
{
    public const PROTECTED_ROLE = 'Admin';

    public function __construct(
        private RoleRepositoryInterface $roles,
        private PermissionRepositoryInterface $permissions,
    ) {
    }

    public function indexData(array $filters = []): array
    {
        try {
            $page = $this->roles->paginate($filters);

            return [
                'roles' => $page->appends($filters)->toArray(),
                'filters' => [
                    'search' => $filters['search'] ?? '',
                    'per_page' => $page->perPage(),
                    'page' => $page->currentPage(),
                ],
                'groupedPermissions' => $this->groupedPermissions(),
            ];
        } catch (Throwable $e) {
            Log::error('Role index failed', ['error' => $e->getMessage()]);
            throw $e;
        }
    }

    public function formData(): array
    {
        try {
            return ['groupedPermissions' => $this->groupedPermissions()];
        } catch (Throwable $e) {
            Log::error('Role form data failed', ['error' => $e->getMessage()]);
            throw $e;
        }
    }

    public function showData(int $id): array
    {
        try {
            $role = $this->roles->find($id);

            return [
                'role' => $this->rolePayload($role),
                'groupedPermissions' => $this->groupedPermissions(),
            ];
        } catch (Throwable $e) {
            Log::error('Role show lookup failed', ['error' => $e->getMessage(), 'id' => $id]);
            throw $e;
        }
    }

    public function editData(int $id): array
    {
        try {
            $role = $this->roles->find($id);
            $this->guardProtected($role);

            return [
                'role' => $this->rolePayload($role),
                'groupedPermissions' => $this->groupedPermissions(),
            ];
        } catch (Throwable $e) {
            Log::error('Role edit lookup failed', ['error' => $e->getMessage(), 'id' => $id]);
            throw $e;
        }
    }

    public function create(array $data): Role
    {
        try {
            if ($this->isProtectedName($data['name'])) {
                throw new AuthorizationException('The Admin role cannot be created.');
            }

            return DB::transaction(function () use ($data) {
                $role = $this->roles->create(['name' => $data['name'], 'guard_name' => 'admin']);

                return $this->roles->syncPermissions(
                    $role,
                    $this->permissions->byNames($data['permissions'] ?? [])->all(),
                );
            });
        } catch (Throwable $e) {
            Log::error('Role creation failed', ['error' => $e->getMessage()]);
            throw $e;
        }
    }

    public function update(int $id, array $data): Role
    {
        try {
            return DB::transaction(function () use ($id, $data) {
                $role = $this->roles->find($id);
                $this->guardProtected($role);

                $role = $this->roles->update($id, ['name' => $data['name']]);

                return $this->roles->syncPermissions(
                    $role,
                    $this->permissions->byNames($data['permissions'] ?? [])->all(),
                );
            });
        } catch (Throwable $e) {
            Log::error('Role update failed', ['error' => $e->getMessage(), 'id' => $id]);
            throw $e;
        }
    }

    public function delete(int $id): bool
    {
        try {
            return DB::transaction(function () use ($id) {
                $role = $this->roles->find($id);
                $this->guardProtected($role);

                if ($role->users()->exists()) {
                    return false;
                }

                return $this->roles->delete($id);
            });
        } catch (Throwable $e) {
            Log::error('Role deletion failed', ['error' => $e->getMessage(), 'id' => $id]);
            throw $e;
        }
    }

    /** @return array<string, array<int, array{id:int,name:string}>> */
    private function groupedPermissions(): array
    {
        $grouped = [];

        foreach ($this->permissions->list() as $permission) {
            [$group] = $this->splitPermission($permission->name);
            $grouped[$group][] = ['id' => $permission->id, 'name' => $permission->name];
        }

        ksort($grouped);

        return $grouped;
    }

    /** @return array{0:string,1:string} */
    private function splitPermission(string $name): array
    {
        $parts = explode('_', $name, 2);

        return [$parts[1] ?? 'other', $parts[0] ?? $name];
    }

    /** @return array<string, mixed> */
    private function rolePayload(Role $role): array
    {
        return [
            'id' => $role->id,
            'name' => $role->name,
            'guard_name' => $role->guard_name,
            'permissions_count' => $role->permissions->count(),
            'permissions' => $role->permissions->pluck('name')->all(),
        ];
    }

    private function guardProtected(Role $role): void
    {
        if ($this->isProtectedName($role->name)) {
            throw new AuthorizationException('The Admin role cannot be modified.');
        }
    }

    private function isProtectedName(string $name): bool
    {
        return strcasecmp($name, self::PROTECTED_ROLE) === 0;
    }
}
