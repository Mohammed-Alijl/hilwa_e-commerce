<?php

namespace App\Repositories;

use App\Interfaces\LanguageRepositoryInterface;
use App\Models\Language;
use Illuminate\Support\Collection;

class LanguageRepository implements LanguageRepositoryInterface
{
    public function getAll(): Collection
    {
        return Language::get();
    }

    public function find(int $id): Language
    {
        return Language::findOrFail($id);
    }
}
