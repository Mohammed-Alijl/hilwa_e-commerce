<?php

namespace App\Interfaces;

use App\Models\StaticSetting;

interface StaticSettingRepositoryInterface
{
    /** Persist the feature flags and return the updated row. */
    public function update(array $flags): StaticSetting;
}
