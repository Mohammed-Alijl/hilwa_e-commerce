<?php

namespace App\Interfaces;

use App\Models\Language;
use Illuminate\Support\Collection;

interface LanguageRepositoryInterface
{
    /** Get the configured languages. */
    public function getAll(): Collection;

    /** Find a language or fail. */
    public function find(int $id): Language;
}
