<?php

namespace App\Interfaces;

use App\Models\Country;

interface CountryRepositoryInterface
{
    /** The primary country row used by customer address labels, or null when unseeded. */
    public function first(): ?Country;
}
