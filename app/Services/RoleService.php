<?php

namespace App\Services;

use App\Interfaces\PermissionRepositoryInterface;
use App\Interfaces\RoleRepositoryInterface;
use Illuminate\Auth\Access\AuthorizationException;
use Illuminate\Support\Collection;
use Illuminate\Support\Facades\DB;
use Illuminate\Support\Facades\Log;
use Spatie\Permission\Models\Role;
use Throwable;

class RoleService
{
    private const METHODS = ['view', 'add', 'edit', 'delete'];

    private const MODELS = ['dashboard', 'order', 'customer', 'driver', 'contact-request', 'review', 'category', 'product',
        'attribute', 'return', 'comment', 'advertisement', 'marketing', 'coupon', 'unit', 'store', 'setting', 'timeslot', 'user',
        'role', 'city', 'zone', 'log', 'reward', 'cms-page', 'holiday', 'chat', 'order-status', 'pre-sales-customer', 'payment-services'];

    public function __construct(
        private RoleRepositoryInterface $roles,
        private PermissionRepositoryInterface $permissions,
    ) {
    }

    public function list(): Collection
    {
        try {
            return $this->roles->getAll();
        } catch (Throwable $e) {
            Log::error('Role listing failed', ['error' => $e->getMessage()]);
            throw $e;
        }
    }

    public function find(int $id): Role
    {
        try {
            return $this->roles->find($id);
        } catch (Throwable $e) {
            Log::error('Role lookup failed', ['error' => $e->getMessage(), 'id' => $id]);
            throw $e;
        }
    }

    public function permissionMetadata(): array
    {
        try {
            return ['permission' => $this->permissions->list(), 'methods' => $this->methods(), 'models' => $this->models()];
        } catch (Throwable $e) {
            Log::error('Role permission metadata failed', ['error' => $e->getMessage()]);
            throw $e;
        }
    }

    public function methods(): array
    {
        try {
            return self::METHODS;
        } catch (Throwable $e) {
            Log::error('Role methods lookup failed', ['error' => $e->getMessage()]);
            throw $e;
        }
    }

    public function models(): array
    {
        try {
            return self::MODELS;
        } catch (Throwable $e) {
            Log::error('Role models lookup failed', ['error' => $e->getMessage()]);
            throw $e;
        }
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
            ];
        } catch (Throwable $e) {
            Log::error('Role index failed', ['error' => $e->getMessage()]);
            throw $e;
        }
    }

    public function formData(): array
    {
        try {
            return [
                'permissions' => $this->permissions->list()->map(fn (\Spatie\Permission\Models\Permission $p): array => [
                    'id' => $p->id,
                    'name' => $p->name,
                    'guard_name' => $p->guard_name,
                ])->all(),
                'methods' => self::METHODS,
                'models' => self::MODELS,
            ];
        } catch (Throwable $e) {
            Log::error('Role form data failed', ['error' => $e->getMessage()]);
            throw $e;
        }
    }

    public function showData(int $id): array
    {
        try {
            return $this->roleData($this->roles->find($id));
        } catch (Throwable $e) {
            Log::error('Role show lookup failed', ['error' => $e->getMessage(), 'id' => $id]);
            throw $e;
        }
    }

    public function editData(int $id): array
    {
        try {
            $role = $this->roles->find($id);
            if ($role->name === 'Admin') {
                throw new AuthorizationException('The Admin role cannot be edited.');
            }

            return $this->roleData($role) + ['permissions' => $this->permissions->list()->map(fn (\Spatie\Permission\Models\Permission $p): array => [
                'id' => $p->id,
                'name' => $p->name,
                'guard_name' => $p->guard_name,
            ])->all()];
        } catch (Throwable $e) {
            Log::error('Role edit lookup failed', ['error' => $e->getMessage(), 'id' => $id]);
            throw $e;
        }
    }

    public function create(array $data): Role
    {
        try {
            return DB::transaction(function () use ($data) {
                $role = $this->roles->create(['name' => $data['name'], 'guard_name' => 'admin']);

                return $this->roles->syncPermissions($role, $this->permissions->byNames($data['permission'])->all());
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
                $role = $this->roles->update($id, ['name' => $data['name']]);

                return $this->roles->syncPermissions($role, $this->permissions->byNames($data['permission'])->all());
            });
        } catch (Throwable $e) {
            Log::error('Role update failed', ['error' => $e->getMessage(), 'id' => $id]);
            throw $e;
        }
    }

    public function delete(int $id): bool
    {
        try {
            return DB::transaction(fn () => $this->roles->delete($id));
        } catch (Throwable $e) {
            Log::error('Role deletion failed', ['error' => $e->getMessage(), 'id' => $id]);
            throw $e;
        }
    }

    private function roleData(Role $role): array
    {
        return [
            'role' => [
                'id' => $role->id,
                'name' => $role->name,
                'guard_name' => $role->guard_name,
                'permissions' => $role->permissions->pluck('name')->all(),
            ],
            'rolePermissions' => $role->permissions->pluck('name')->all(),
            'methods' => $this->methods(),
            'models' => $this->models(),
        ];
    }
}
