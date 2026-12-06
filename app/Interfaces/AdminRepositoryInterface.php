<?php

namespace App\Interfaces;

use App\Models\Admin;
use Illuminate\Contracts\Pagination\LengthAwarePaginator;
use Illuminate\Support\Collection;

interface AdminRepositoryInterface
{
    /** Get dashboard administrators. */
    public function list(): Collection;

    /** Paginated administrators for the index table. */
    public function paginate(array $filters): LengthAwarePaginator;

    /** Find an administrator and their roles or fail. */
    public function find(int $id): Admin;

    /** Persist a prepared administrator. */
    public function create(array $data): Admin;

    /** Update an administrator or fail. */
    public function update(int $id, array $data): Admin;

    /** Replace this administrator's role associations. */
    public function syncRoles(Admin $admin, array|string $roles): Admin;

    /** Delete an administrator or fail. */
    public function delete(int $id): bool;

    /** Check administrator email uniqueness. */
    public function emailExists(string $email): bool;

    /** Check administrator mobile uniqueness. */
    public function mobileExists(string $mobile): bool;

    /** Check administrator code uniqueness. */
    public function codeExists(string $code): bool;
}
