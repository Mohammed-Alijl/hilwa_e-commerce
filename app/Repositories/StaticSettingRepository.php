<?php

namespace App\Repositories;

use App\Interfaces\StaticSettingRepositoryInterface;
use App\Models\StaticSetting;

class StaticSettingRepository implements StaticSettingRepositoryInterface
{
    public function update(array $flags): StaticSetting
    {
        $staticSetting = StaticSetting::firstOrFail();
        $staticSetting->update($flags);

        return $staticSetting;
    }
}
