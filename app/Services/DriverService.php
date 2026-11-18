<?php

namespace App\Services;

use App\Interfaces\DriverRepositoryInterface;
use App\Interfaces\ImageServiceInterface;
use App\Interfaces\StateRepositoryInterface;
use App\Models\User;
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
            $fields = Arr::only($data, ['name', 'email', 'address', 'zone_id', 'status']);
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
