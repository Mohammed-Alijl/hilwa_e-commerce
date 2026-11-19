<?php

namespace App\Interfaces;

use Illuminate\Support\Collection;

interface PermissionRepositoryInterface
{
    /** Get all configured permissions. */
    public function list(): Collection;

    /** Get existing permissions matching the supplied names. */
    public function byNames(array $names): Collection;
}
