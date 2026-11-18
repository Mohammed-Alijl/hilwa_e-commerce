<?php

namespace App\Interfaces;

use App\Models\ZipCode;
use Illuminate\Support\Collection;

interface ZipCodeRepositoryInterface
{
    /** Get all zip codes. */
    public function list(): Collection;

    /** Persist a zip code. */
    public function create(array $data): ZipCode;
}
