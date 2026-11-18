<?php

namespace App\Services;

use App\Interfaces\AdminRepositoryInterface;
use App\Models\Admin;
use Illuminate\Support\Arr;
use Illuminate\Support\Facades\Hash;
use Illuminate\Support\Facades\Log;
use Illuminate\Validation\ValidationException;
use Throwable;

class ProfileService
{
    public function __construct(private AdminRepositoryInterface $admins)
    {
    }

    public function update(int $adminId, array $data): Admin
    {
        try {
            if (array_key_exists('password', $data)) {
                return $this->changePassword($adminId, $data);
            }

            $admin = $this->admins->find($adminId);
            $fields = Arr::only($data, ['email']);
            if (array_key_exists('email', $fields) && $admin->email !== $fields['email']) {
                $fields['email_verified_at'] = null;
            }

            return $fields === [] ? $admin : $this->admins->update($adminId, $fields);
        } catch (Throwable $e) {
            Log::error('Profile update failed', ['error' => $e->getMessage(), 'id' => $adminId]);
            throw $e;
        }
    }

    public function delete(int $adminId, string $password): bool
    {
        try {
            $admin = $this->admins->find($adminId);
            $this->assertCurrentPassword($admin, $password, 'password');

            return $this->admins->delete($adminId);
        } catch (Throwable $e) {
            Log::error('Profile deletion failed', ['error' => $e->getMessage(), 'id' => $adminId]);
            throw $e;
        }
    }

    private function changePassword(int $adminId, array $data): Admin
    {
        $admin = $this->admins->find($adminId);
        $this->assertCurrentPassword($admin, (string) ($data['current_password'] ?? ''), 'current_password');

        return $this->admins->update($adminId, ['password' => Hash::make($data['password'])]);
    }

    private function assertCurrentPassword(Admin $admin, string $password, string $field): void
    {
        if (! Hash::check($password, $admin->password)) {
            throw ValidationException::withMessages([$field => __('auth.password')]);
        }
    }
}
