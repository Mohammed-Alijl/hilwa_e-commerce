<?php

namespace App\Interfaces;

use App\Models\AddressType;
use Illuminate\Support\Collection;

interface AddressTypeRepositoryInterface
{
    /** Get all address types. */
    public function list(): Collection;

    /** Find an address type or fail. */
    public function find(int $id): AddressType;
}
