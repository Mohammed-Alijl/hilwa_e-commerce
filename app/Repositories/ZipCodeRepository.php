<?php

namespace App\Repositories;

use App\Interfaces\ZipCodeRepositoryInterface;
use App\Models\ZipCode;
use Illuminate\Support\Collection;

class ZipCodeRepository implements ZipCodeRepositoryInterface
{
    public function list(): Collection
    {
        return ZipCode::get();
    }

    public function create(array $data): ZipCode
    {
        return ZipCode::create($data);
    }
}
