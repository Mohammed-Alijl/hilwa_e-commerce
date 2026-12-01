<?php

namespace App\Services;

use App\Interfaces\DriverRepositoryInterface;
use App\Interfaces\ImageServiceInterface;
use App\Interfaces\StateRepositoryInterface;
use App\Interfaces\ZoneRepositoryInterface;
use App\Models\User;
use App\Models\Zone;
use Illuminate\Http\UploadedFile;
use Illuminate\Support\Arr;
use Illuminate\Support\Collection;
use Illuminate\Support\Facades\DB;
use Illuminate\Support\Facades\Hash;
use Illuminate\Support\Facades\Log;
use Throwable;

class DriverService
{
    private const IMAGE_PATH = 'img/drivers';

    public function __construct(
        private DriverRepositoryInterface $drivers,
        private StateRepositoryInterface $states,
        private ZoneRepositoryInterface $zones,
        private ImageServiceInterface $images,
    ) {
    }

    public function list(): Collection
    {
        try {
            return $this->drivers->list();
        } catch (Throwable $e) {
            Log::error('Driver listing failed', ['error' => $e->getMessage()]);
            throw $e;
        }
    }

    public function find(int $id): User
    {
        try {
            return $this->drivers->find($id);
        } catch (Throwable $e) {
            Log::error('Driver lookup failed', ['error' => $e->getMessage(), 'id' => $id]);
            throw $e;
        }
    }

    public function states(): Collection
    {
        try {
            return $this->states->list();
        } catch (Throwable $e) {
            Log::error('Driver state lookup failed', ['error' => $e->getMessage()]);
            throw $e;
        }
    }

    public function create(array $data, ?UploadedFile $image): User
    {
        $imageName = null;
        try {
            $data['name'] = $data['first_name'].' '.$data['last_name'];
            $data['password'] = Hash::make($data['password']);
            $data['type'] = 'driver';
            $data['image'] = $image
                ? $imageName = $this->images->save($image, self::IMAGE_PATH)
                : 'default.png';
            $data = Arr::except($data, ['first_name', 'last_name', 'pic']);

            return DB::transaction(fn () => $this->drivers->create($data));
        } catch (Throwable $e) {
            Log::error('Driver creation failed', ['error' => $e->getMessage()]);
            $this->discardImage($imageName);
            throw $e;
        }
    }

    public function update(int $id, array $data, ?UploadedFile $image): User
    {
        $imageName = null;
        $persisted = false;
        try {
            $driver = $this->drivers->find($id);
            $name = $this->composeName($data);
            $fields = Arr::only($data, ['name', 'email', 'address', 'zone_id', 'status']);
            if ($name !== null) {
                $fields['name'] = $name;
            }
            $fields = array_filter($fields, fn ($value) => $value !== null && $value !== '');
            if (array_key_exists('password', $data) && trim((string) $data['password']) !== '') {
                $fields['password'] = Hash::make($data['password']);
            }
            if ($image) {
                $fields['image'] = $imageName = $this->images->save($image, self::IMAGE_PATH);
            }
            $updated = DB::transaction(fn () => $this->drivers->update($id, $fields));
            $persisted = true;
            if ($imageName !== null && $driver->image !== 'default.png') {
                $this->images->delete(self::IMAGE_PATH.'/'.$driver->image);
            }

            return $updated;
        } catch (Throwable $e) {
            Log::error('Driver update failed', ['error' => $e->getMessage(), 'id' => $id]);
            if (! $persisted) {
                $this->discardImage($imageName);
            }
            throw $e;
        }
    }

    public function delete(int $id): bool
    {
        try {
            $driver = $this->drivers->find($id);
            $deleted = DB::transaction(fn () => $this->drivers->delete($id));
            if ($deleted && $driver->image !== 'default.png') {
                $this->images->delete(self::IMAGE_PATH.'/'.$driver->image);
            }

            return $deleted;
        } catch (Throwable $e) {
            Log::error('Driver deletion failed', ['error' => $e->getMessage(), 'id' => $id]);
            throw $e;
        }
    }

    public function indexData(array $filters = []): array
    {
        try {
            $page = $this->drivers->paginate($filters);

            return [
                'drivers' => $page->appends($filters)->through(fn (User $driver): array => $this->driverSummary($driver))->toArray(),
                'filters' => [
                    'search' => $filters['search'] ?? '',
                    'per_page' => $page->perPage(),
                    'page' => $page->currentPage(),
                ],
            ];
        } catch (Throwable $e) {
            Log::error('Driver index data lookup failed', ['error' => $e->getMessage()]);
            throw $e;
        }
    }

    public function formData(?int $id = null): array
    {
        try {
            $data = [
                'states' => $this->states->list()->map(fn ($state): array => [
                    'id' => $state->id,
                    'name' => (string) $state->name,
                ])->all(),
                'zones' => $this->zones->list()->map(fn (Zone $zone): array => [
                    'id' => $zone->id,
                    'name' => (string) $zone->name,
                ])->all(),
            ];
            if ($id !== null) {
                $data['driver'] = $this->driverDetail($this->drivers->find($id));
            }

            return $data;
        } catch (Throwable $e) {
            Log::error('Driver form data lookup failed', ['error' => $e->getMessage(), 'id' => $id]);
            throw $e;
        }
    }

    public function showData(int $id): array
    {
        try {
            $driver = $this->drivers->find($id);

            return [
                'driver' => $this->driverDetail($driver),
            ];
        } catch (Throwable $e) {
            Log::error('Driver detail data lookup failed', ['error' => $e->getMessage(), 'id' => $id]);
            throw $e;
        }
    }

    private function driverSummary(User $driver): array
    {
        return [
            'id' => $driver->id,
            'name' => (string) $driver->name,
            'email' => (string) $driver->email,
            'mobile_number' => (string) $driver->mobile_number,
            'status' => (bool) $driver->status,
            'image_url' => $driver->image ? asset('img/drivers/'.$driver->image) : null,
            'zone_id' => $driver->zone_id ?? null,
            'zone_name' => (string) ($driver->zone?->name ?? ''),
            'city_name' => (string) ($driver->zone?->city?->name ?? ''),
            'state_name' => (string) ($driver->zone?->city?->state?->name ?? ''),
        ];
    }

    private function driverDetail(User $driver): array
    {
        return array_merge($this->driverSummary($driver), [
            'address' => (string) ($driver->address ?? ''),
        ]);
    }

    private function composeName(array $data): ?string
    {
        $first = trim((string) ($data['first_name'] ?? ''));
        $last = trim((string) ($data['last_name'] ?? ''));
        if ($first !== '' || $last !== '') {
            return trim($first.' '.$last);
        }

        $name = trim((string) ($data['name'] ?? ''));

        return $name !== '' ? $name : null;
    }

    private function discardImage(?string $imageName): void
    {
        if ($imageName === null) {
            return;
        }
        try {
            $this->images->delete(self::IMAGE_PATH.'/'.$imageName);
        } catch (Throwable $e) {
            Log::error('Driver upload cleanup failed', ['error' => $e->getMessage(), 'image' => $imageName]);
        }
    }
}
