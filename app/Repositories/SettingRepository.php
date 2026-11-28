<?php

namespace App\Repositories;

use App\Interfaces\SettingRepositoryInterface;
use App\Models\Setting;
use Illuminate\Support\Collection;

class SettingRepository implements SettingRepositoryInterface
{
    public function list(): Collection
    {
        return Setting::get();
    }

    public function find(int $id): Setting
    {
        return Setting::findOrFail($id);
    }

    public function create(array $data): Setting
    {
        return Setting::create($data);
    }

    public function update(int $id, array $data): Setting
    {
        $setting = $this->find($id);
        $setting->update($data);

        return $setting;
    }

    public function delete(int $id): bool
    {
        return (bool) $this->find($id)->delete();
    }
}
