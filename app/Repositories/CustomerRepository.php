<?php

namespace App\Repositories;

use App\Interfaces\CustomerRepositoryInterface;
use App\Models\User;
use Illuminate\Support\Collection;

class CustomerRepository implements CustomerRepositoryInterface
{
    public function list(): Collection
    {
        return User::where('type', 'customer')->get();
    }

    public function find(int $id): User
    {
        return User::findOrFail($id);
    }

    public function create(array $data): User
    {
        // User guards `password`; the legacy repository assigned it directly.
        $customer = new User();
        $customer->forceFill($data)->save();

        return $customer;
    }

    public function update(int $id, array $data): User
    {
        $customer = $this->find($id);
        $customer->forceFill($data)->save();

        return $customer;
    }

    public function delete(int $id): bool
    {
        return (bool) $this->find($id)->delete();
    }
}
