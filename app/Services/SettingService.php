<?php

namespace App\Services;

use App\Interfaces\SettingRepositoryInterface;
use App\Interfaces\StaticSettingRepositoryInterface;
use App\Interfaces\ZipCodeRepositoryInterface;
use App\Models\Setting;
use App\Models\StaticSetting;
use App\Models\ZipCode;
use Illuminate\Database\Eloquent\ModelNotFoundException;
use Illuminate\Support\Collection;
use Illuminate\Support\Facades\DB;
use Illuminate\Support\Facades\Log;
use Illuminate\Validation\ValidationException;
use Throwable;

class SettingService
{
    public function __construct(
        private SettingRepositoryInterface $settings,
        private ZipCodeRepositoryInterface $zipCodes,
        private StaticSettingRepositoryInterface $staticSettings,
    ) {
    }

    public function indexData(): array
    {
        try {
            return [
                'settings' => $this->settings->list()->map(fn (Setting $s): array => [
                    'id' => $s->id,
                    'display_name' => $s->display_name,
                    'namespace' => $s->namespace,
                    'key' => $s->key,
                    'value' => $s->value,
                    'type' => $s->type,
                ])->all(),
                'setting' => [
                    'id' => null,
                    'display_name' => '',
                    'namespace' => '',
                    'key' => '',
                    'value' => '',
                    'type' => 'string',
                ],
                'zipCodes' => $this->zipCodes->list()->map(fn (ZipCode $z): array => [
                    'id' => $z->id,
                    'zip_code' => $z->zip_code,
                ])->all(),
                'types' => ['string', 'integer', 'float', 'boolean', 'color'],
            ];
        } catch (Throwable $e) {
            Log::error('Setting index lookup failed', ['error' => $e->getMessage()]);
            throw $e;
        }
    }

    public function formData(): array
    {
        try {
            return [
                'types' => ['string', 'integer', 'float', 'boolean', 'color'],
            ];
        } catch (Throwable $e) {
            Log::error('Setting form data failed', ['error' => $e->getMessage()]);
            throw $e;
        }
    }

    public function showData(int $id): array
    {
        try {
            $setting = $this->settings->find($id);

            return [
                'setting' => [
                    'id' => $setting->id,
                    'display_name' => $setting->display_name,
                    'namespace' => $setting->namespace,
                    'key' => $setting->key,
                    'value' => $setting->value,
                    'type' => $setting->type,
                ],
                'types' => ['string', 'integer', 'float', 'boolean', 'color'],
            ];
        } catch (Throwable $e) {
            Log::error('Setting show failed', ['error' => $e->getMessage(), 'id' => $id]);
            throw $e;
        }
    }

    public function list(): Collection
    {
        try {
            return $this->settings->list();
        } catch (Throwable $e) {
            Log::error('Setting listing failed', ['error' => $e->getMessage()]);
            throw $e;
        }
    }

    public function find(int $id): Setting
    {
        try {
            return $this->settings->find($id);
        } catch (Throwable $e) {
            Log::error('Setting lookup failed', ['error' => $e->getMessage(), 'id' => $id]);
            throw $e;
        }
    }

    public function create(array $data): Setting
    {
        try {
            return DB::transaction(fn () => $this->settings->create($this->prepare($data)));
        } catch (Throwable $e) {
            Log::error('Setting creation failed', ['error' => $e->getMessage()]);
            throw $e;
        }
    }

    public function update(int $id, array $data): Setting
    {
        try {
            return DB::transaction(fn () => $this->settings->update($id, $this->prepare($data)));
        } catch (ModelNotFoundException $e) {
            Log::error('Setting update lookup failed', ['error' => $e->getMessage(), 'id' => $id]);
            throw ValidationException::withMessages([$e->getMessage()]);
        } catch (Throwable $e) {
            Log::error('Setting update failed', ['error' => $e->getMessage(), 'id' => $id]);
            throw $e;
        }
    }

    public function delete(int $id): bool
    {
        try {
            return DB::transaction(fn () => $this->settings->delete($id));
        } catch (ModelNotFoundException $e) {
            Log::error('Setting delete lookup failed', ['error' => $e->getMessage(), 'id' => $id]);
            throw ValidationException::withMessages([$e->getMessage()]);
        } catch (Throwable $e) {
            Log::error('Setting deletion failed', ['error' => $e->getMessage(), 'id' => $id]);
            throw $e;
        }
    }

    public function addZipCode(array $data): ZipCode
    {
        try {
            return DB::transaction(fn () => $this->zipCodes->create([
                'zip_code' => $data['zip_code'],
            ]));
        } catch (Throwable $e) {
            Log::error('Zip code creation failed', ['error' => $e->getMessage()]);
            throw $e;
        }
    }

    public function updateStaticSettings(array $flags): StaticSetting
    {
        try {
            return $this->staticSettings->update([
                'update_open' => (bool) ($flags['update_open'] ?? false),
                'confirm_place_order' => (bool) ($flags['confirm_place_order'] ?? false),
                'create_new_order_back_office' => (bool) ($flags['create_new_order_back_office'] ?? false),
                'show_unavailable_offers' => (bool) ($flags['show_unavailable_offers'] ?? false),
            ]);
        } catch (Throwable $e) {
            Log::error('Static setting update failed', ['error' => $e->getMessage()]);
            throw $e;
        }
    }

    /** Mirror the legacy value/boolean_value split: blank text falls back to the flag. */
    private function prepare(array $data): array
    {
        return [
            'display_name' => $data['display_name'],
            'namespace' => $data['namespace'],
            'key' => $data['key'],
            'type' => $data['type'],
            'value' => filled($data['value'] ?? null) ? $data['value'] : ($data['boolean_value'] ?? null),
        ];
    }
}
