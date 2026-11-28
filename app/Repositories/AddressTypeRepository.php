<?php

namespace App\Repositories;

use App\Interfaces\AddressTypeRepositoryInterface;
use App\Models\AddressType;
use Illuminate\Support\Collection;

class AddressTypeRepository implements AddressTypeRepositoryInterface
{
    public function list(): Collection
    {
        return AddressType::get();
    }

    public function find(int $id): AddressType
    {
        return AddressType::findOrFail($id);
    }
}
