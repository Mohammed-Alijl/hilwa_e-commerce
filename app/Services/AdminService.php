<?php

namespace App\Services;

use App\Interfaces\AdminRepositoryInterface;
use App\Interfaces\ImageServiceInterface;
use App\Interfaces\RoleRepositoryInterface;
use App\Interfaces\StateRepositoryInterface;
use App\Models\Admin;
use Illuminate\Auth\Access\AuthorizationException;
use Illuminate\Database\Eloquent\ModelNotFoundException;
use Illuminate\Http\UploadedFile;
use Illuminate\Support\Arr;
use Illuminate\Support\Collection;
use Illuminate\Support\Facades\DB;
use Illuminate\Support\Facades\Hash;
use Illuminate\Support\Facades\Log;
use Illuminate\Validation\ValidationException;
use Throwable;

class AdminService
{
    public function __construct(
        private AdminRepositoryInterface $admins,
        private RoleRepositoryInterface $roles,
        private StateRepositoryInterface $states,
        private ImageServiceInterface $images,
    ) {
    }

    public function list(): Collection
    {
        try {
            return $this->admins->list();
        } catch (Throwable $e) {
            Log::error('Admin listing failed', ['error' => $e->getMessage()]);
            throw $e;
        }
    }

    public function find(int $id): Admin
    {
        try {
            return $this->admins->find($id);
        } catch (Throwable $e) {
            Log::error('Admin lookup failed', ['error' => $e->getMessage(), 'id' => $id]);
            throw $e;
        }
    }

    public function indexData(array $filters = []): array
    {
        try {
            $page = $this->admins->paginate($filters);

            return [
                'users' => $page->appends($filters)->toArray(),
                'filters' => [
                    'search' => $filters['search'] ?? '',
                    'per_page' => $page->perPage(),
                    'page' => $page->currentPage(),
                ],
            ];
        } catch (Throwable $e) {
            Log::error('Admin index failed', ['error' => $e->getMessage()]);
            throw $e;
        }
    }

    public function formData(): array
    {
        try {
            return $this->createData();
        } catch (Throwable $e) {
            Log::error('Admin form data failed', ['error' => $e->getMessage()]);
            throw $e;
        }
    }

    public function createData(): array
    {
        try {
            return ['roles' => $this->roles->getAll(), 'states' => $this->states->list()];
        } catch (Throwable $e) {
            Log::error('Admin form lookup failed', ['error' => $e->getMessage()]);
            throw $e;
        }
    }

    public function showData(int $id): array
    {
        try {
            $admin = $this->admins->find($id);

            return [
                'user' => $this->userRow($admin),
                'userRole' => $admin->roles->pluck('name', 'name')->all(),
            ];
        } catch (ModelNotFoundException $e) {
            Log::error('Admin show lookup failed', ['error' => $e->getMessage(), 'id' => $id]);
            throw ValidationException::withMessages([$e->getMessage()]);
        } catch (Throwable $e) {
            Log::error('Admin show failed', ['error' => $e->getMessage(), 'id' => $id]);
            throw $e;
        }
    }

    public function editData(int $id): array
    {
        try {
            $admin = $this->admins->find($id);
            $role = $admin->roles->pluck('name', 'name')->first();
            if ($role === 'Admin') {
                throw new AuthorizationException('The Admin account cannot be edited.');
            }

            return [
                'user' => $this->userRow($admin),
                'userRole' => $role,
                'roles' => $this->roles->getAll()->map(fn ($role): array => [
                    'id' => $role->id,
                    'name' => $role->name,
                ])->values()->all(),
                'states' => $this->states->list()->map(fn ($state): array => [
                    'id' => $state->id,
                    'name' => $state->name,
                ])->values()->all(),
            ];
        } catch (Throwable $e) {
            Log::error('Admin edit lookup failed', ['error' => $e->getMessage(), 'id' => $id]);
            throw $e;
        }
    }

    public function create(array $data, ?UploadedFile $image): Admin
    {
        $imageName = null;
        try {
            $data['limit_state'] = array_key_exists('limit_state', $data);
            $data['address'] ??= null;
            $data['password'] = Hash::make($data['password']);
            $data['image'] = $image ? $imageName = $this->images->save($image, 'img/admins') : 'default.png';
            unset($data['pic']);

            return DB::transaction(function () use ($data) {
                $admin = $this->admins->create($data);

                return $this->admins->syncRoles($admin, $data['roles_name']);
            });
        } catch (Throwable $e) {
            Log::error('Admin creation failed', ['error' => $e->getMessage()]);
            $this->discardImage($imageName);
            throw $e;
        }
    }

    public function update(int $id, array $data, ?UploadedFile $image): Admin
    {
        $imageName = null;
        $persisted = false;
        try {
            if (isset($data['password']) && trim($data['password']) !== '') {
                return $this->admins->update($id, ['password' => Hash::make($data['password'])]);
            }
            $admin = $this->admins->find($id);
            $fields = array_filter(Arr::only($data, ['first_name', 'last_name', 'email', 'mobile_number', 'city_id', 'roles_name']),
                fn ($value) => $value !== null && $value !== '');
            if ($image) {
                $fields['image'] = $imageName = $this->images->save($image, 'img/admins');
            }
            $updated = DB::transaction(fn () => $this->updateAccount($id, $fields));
            $persisted = true;
            if ($imageName !== null && $admin->image !== 'default.png') {
                $this->images->delete('img/admins/'.$admin->image);
            }

            return $updated;
        } catch (Throwable $e) {
            Log::error('Admin update failed', ['error' => $e->getMessage(), 'id' => $id]);
            if (! $persisted) {
                $this->discardImage($imageName);
            }
            throw $e;
        }
    }

    public function delete(int $id): bool
    {
        try {
            $admin = $this->admins->find($id);
            $deleted = DB::transaction(fn () => $this->admins->delete($id));
            if ($deleted && $admin->image !== 'default.png') {
                $this->images->delete('img/admins/'.$admin->image);
            }

            return $deleted;
        } catch (Throwable $e) {
            Log::error('Admin deletion failed', ['error' => $e->getMessage(), 'id' => $id]);
            throw $e;
        }
    }

    public function emailExists(string $email): bool
    {
        try {
            return $this->admins->emailExists($email);
        } catch (Throwable $e) {
            Log::error('Admin email lookup failed', ['error' => $e->getMessage()]);
            throw $e;
        }
    }

    public function mobileExists(string $mobile): bool
    {
        try {
            return $this->admins->mobileExists($mobile);
        } catch (Throwable $e) {
            Log::error('Admin mobile lookup failed', ['error' => $e->getMessage()]);
            throw $e;
        }
    }

    public function codeExists(string $code): bool
    {
        try {
            return $this->admins->codeExists($code);
        } catch (Throwable $e) {
            Log::error('Admin code lookup failed', ['error' => $e->getMessage()]);
            throw $e;
        }
    }

    /** @return array<string, mixed> */
    private function userRow(Admin $admin): array
    {
        return [
            'id' => $admin->id,
            'name' => trim("{$admin->first_name} {$admin->last_name}"),
            'first_name' => $admin->first_name,
            'last_name' => $admin->last_name,
            'email' => $admin->email,
            'mobile_number' => $admin->mobile_number,
            'image' => $admin->image,
            'role' => $admin->roles->pluck('name', 'name')->first(),
            'code' => $admin->code,
            'city_id' => $admin->city_id,
            'address' => $admin->address,
            'limit_state' => (bool) $admin->limit_state,
        ];
    }

    private function updateAccount(int $id, array $data): Admin
    {
        $admin = $this->admins->update($id, $data);
        if (array_key_exists('roles_name', $data)) {
            $this->admins->syncRoles($admin, $data['roles_name']);
        }

        return $admin;
    }

    private function discardImage(?string $imageName): void
    {
        if ($imageName === null) {
            return;
        }
        try {
            $this->images->delete('img/admins/'.$imageName);
        } catch (Throwable $e) {
            // Preserve the write failure if cleanup also fails.
            Log::error('Admin upload cleanup failed', ['error' => $e->getMessage(), 'image' => $imageName]);
        }
    }
}
