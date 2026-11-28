<?php

namespace App\Repositories;

use App\Interfaces\CustomerAddressRepositoryInterface;
use App\Models\CustomerAddress;
use Illuminate\Support\Collection;

class CustomerAddressRepository implements CustomerAddressRepositoryInterface
{
    public function list(): Collection
    {
        return CustomerAddress::get();
    }

    public function find(int $id): CustomerAddress
    {
        return CustomerAddress::findOrFail($id);
    }

    public function create(array $data): CustomerAddress
    {
        $address = new CustomerAddress();
        $address->fill($data)->save();

        return $address;
    }

    public function update(int $id, array $data): CustomerAddress
    {
        $address = $this->find($id);
        $address->fill($data)->save();

        return $address;
    }

    public function delete(int $id): bool
    {
        return (bool) $this->find($id)->delete();
    }
}
