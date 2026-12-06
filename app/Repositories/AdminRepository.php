<?php

namespace App\Repositories;

use App\Interfaces\AdminRepositoryInterface;
use App\Models\Admin;
use Illuminate\Contracts\Pagination\LengthAwarePaginator;
use Illuminate\Database\Eloquent\Builder;
use Illuminate\Support\Collection;

class AdminRepository implements AdminRepositoryInterface
{
    public function list(): Collection
    {
        return Admin::get();
    }

    public function paginate(array $filters): LengthAwarePaginator
    {
        return Admin::with(['roles', 'city'])
            ->when($filters['exclude_id'] ?? null, fn (Builder $query, int $id) => $query->where('id', '!=', $id))
            ->when($filters['search'] ?? null, function (Builder $query, string $search) {
                $query->where(function (Builder $query) use ($search) {
                    $query->where('first_name', 'like', '%'.$search.'%')
                        ->orWhere('last_name', 'like', '%'.$search.'%')
                        ->orWhere('email', 'like', '%'.$search.'%')
                        ->orWhere('mobile_number', 'like', '%'.$search.'%')
                        ->orWhere('code', 'like', '%'.$search.'%');
                });
            })
            ->latest('id')
            ->paginate((int) ($filters['per_page'] ?? 15))
            ->through(fn (Admin $admin): array => $this->row($admin));
    }

    /** @return array<string, mixed> */
    private function row(Admin $admin): array
    {
        return [
            'id' => $admin->id,
            'name' => trim("{$admin->first_name} {$admin->last_name}"),
            'first_name' => $admin->first_name,
            'last_name' => $admin->last_name,
            'email' => $admin->email,
            'mobile_number' => $admin->mobile_number,
            'image_url' => asset('img/admins/'.($admin->image ?: 'default.png')),
            'role' => $admin->roles->pluck('name', 'name')->first(),
            'code' => $admin->code,
            'city_id' => $admin->city_id,
            'city_name' => $admin->city?->name,
            'address' => $admin->address,
            'limit_state' => (bool) $admin->limit_state,
        ];
    }

    public function find(int $id): Admin
    {
        return Admin::with(['roles', 'city'])->findOrFail($id);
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
