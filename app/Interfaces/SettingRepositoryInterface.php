<?php

namespace App\Interfaces;

use App\Models\Setting;
use Illuminate\Support\Collection;

interface SettingRepositoryInterface
{
    /** Get all settings. */
    public function list(): Collection;

    /** Find a setting or fail. */
    public function find(int $id): Setting;

    /** Persist a prepared setting. */
    public function create(array $data): Setting;

    /** Update a setting or fail. */
    public function update(int $id, array $data): Setting;

    /** Delete a setting or fail. */
    public function delete(int $id): bool;
}
