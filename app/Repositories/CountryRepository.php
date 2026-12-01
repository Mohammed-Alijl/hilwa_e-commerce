<?php

namespace App\Repositories;

use App\Interfaces\CountryRepositoryInterface;
use App\Models\Country;

class CountryRepository implements CountryRepositoryInterface
{
    public function first(): ?Country
    {
        return Country::query()->oldest('id')->first();
    }
}
