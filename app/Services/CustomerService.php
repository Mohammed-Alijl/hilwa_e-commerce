<?php

namespace App\Services;

use App\Interfaces\AddressTypeRepositoryInterface;
use App\Interfaces\CityRepositoryInterface;
use App\Interfaces\CountryRepositoryInterface;
use App\Interfaces\CustomerAddressRepositoryInterface;
use App\Interfaces\CustomerRepositoryInterface;
use App\Interfaces\GoogleMapServiceInterface;
use App\Interfaces\ImageServiceInterface;
use App\Interfaces\StateRepositoryInterface;
use App\Models\City;
use App\Models\CustomerAddress;
use App\Models\User;
use Illuminate\Http\UploadedFile;
use Illuminate\Support\Collection;
use Illuminate\Support\Facades\DB;
use Illuminate\Support\Facades\Hash;
use Illuminate\Support\Facades\Log;
use Illuminate\Validation\ValidationException;
use Throwable;

class CustomerService
{
    private const IMAGE_PATH = 'img/customers';

    public function __construct(
        private CustomerRepositoryInterface $customers,
        private CustomerAddressRepositoryInterface $addresses,
        private AddressTypeRepositoryInterface $addressTypes,
        private StateRepositoryInterface $states,
        private CityRepositoryInterface $cities,
        private CountryRepositoryInterface $countries,
        private GoogleMapServiceInterface $maps,
        private ImageServiceInterface $images,
    ) {
    }

    public function list(): Collection
    {
        try {
            return $this->customers->list();
        } catch (Throwable $e) {
            Log::error('Customer listing failed', ['error' => $e->getMessage()]);
            throw $e;
        }
    }

    public function find(int $id): User
    {
        try {
            return $this->customers->find($id);
        } catch (Throwable $e) {
            Log::error('Customer lookup failed', ['error' => $e->getMessage(), 'id' => $id]);
            throw $e;
        }
    }

    public function create(array $data): User
    {
        try {
            return DB::transaction(fn () => $this->customers->create($data));
        } catch (Throwable $e) {
            Log::error('Customer creation failed', ['error' => $e->getMessage()]);
            throw $e;
        }
    }

    public function update(int $id, array $data): User
    {
        try {
            return DB::transaction(fn () => $this->customers->update($id, $data));
        } catch (Throwable $e) {
            Log::error('Customer update failed', ['error' => $e->getMessage(), 'id' => $id]);
            throw $e;
        }
    }

    public function delete(int $id): bool
    {
        try {
            if ($this->customers->hasOrders($id)) {
                return false;
            }

            $customer = $this->customers->find($id);
            $deleted = $this->customers->delete($id);
            if ($deleted && $customer->image !== 'default.png') {
                $this->images->delete(self::IMAGE_PATH.'/'.$customer->image);
            }

            return $deleted;
        } catch (Throwable $e) {
            Log::error('Customer deletion failed', ['error' => $e->getMessage(), 'id' => $id]);
            throw $e;
        }
    }

    public function formData(?int $id = null): array
    {
        try {
            $data = [
                'states' => $this->states->list()
                    ->map(fn ($state): array => ['id' => $state->id, 'name' => $state->name])
                    ->values()
                    ->all(),
                'address_types' => $this->addressTypes->list()
                    ->map(fn ($type): array => ['id' => $type->id, 'name' => $type->name])
                    ->values()
                    ->all(),
                'country' => $this->countries->first()?->name ?? '',
                'use_for_types' => CustomerAddress::$types,
            ];
            if ($id !== null) {
                $customer = $this->customers->find($id);
                $data['customer'] = $this->customerDetail($customer);
            }

            return $data;
        } catch (Throwable $e) {
            Log::error('Customer form lookup failed', ['error' => $e->getMessage(), 'id' => $id]);
            throw $e;
        }
    }

    public function lookupLocation(float $latitude, float $longitude): array
    {
        try {
            return $this->maps->geocode($latitude, $longitude);
        } catch (Throwable $e) {
            Log::error('Customer location lookup failed', ['error' => $e->getMessage()]);
            throw $e;
        }
    }

    public function indexData(array $filters): array
    {
        try {
            $page = $this->customers->paginate($filters);

            return [
                'customers' => $page->appends($filters)->through(fn (User $customer): array => $this->customerDetail($customer))->toArray(),
                'filters' => [
                    'search' => $filters['search'] ?? '',
                    'per_page' => $page->perPage(),
                    'page' => $page->currentPage(),
                ],
            ];
        } catch (Throwable $e) {
            Log::error('Customer index data lookup failed', ['error' => $e->getMessage()]);
            throw $e;
        }
    }

    public function showData(int $id): array
    {
        try {
            $customer = $this->customers->find($id);

            return [
                'customer' => $this->customerDetail($customer),
            ];
        } catch (Throwable $e) {
            Log::error('Customer detail lookup failed', ['error' => $e->getMessage(), 'id' => $id]);
            throw $e;
        }
    }

    private function customerSummary(User $customer): array
    {
        return [
            'id' => $customer->id,
            'name' => (string) $customer->name,
            'email' => (string) $customer->email,
            'mobile_number' => (string) $customer->mobile_number,
            'status' => (bool) $customer->status,
            'image_url' => $customer->image ? asset('img/customers/'.$customer->image) : null,
        ];
    }

    private function customerDetail(User $customer): array
    {
        return array_merge($this->customerSummary($customer), [
            'created_at' => $customer->created_at?->toIso8601String(),
            'addresses' => $customer->addresses->map(fn (CustomerAddress $address): array => [
                'id' => $address->id,
                'latitude' => (float) $address->latitude,
                'longitude' => (float) $address->longitude,
                'district' => (string) $address->district,
                'street' => (string) $address->street,
                'address_one' => (string) $address->address_one,
                'address_two' => (string) $address->address_two,
                'postal_code' => (string) $address->postal_code,
                'is_default' => (bool) $address->isDefault,
                'address_type_id' => (int) $address->address_type_id,
                'address_type_name' => (string) $address->addressType?->name,
                'city_id' => (int) $address->city_id,
                'city_name' => (string) $address->city?->name,
                'state_name' => (string) $address->city?->state?->name,
                'use_for' => (string) $address->use_for,
                'status' => (bool) $address->status,
            ])->all(),
        ]);
    }

    public function createWithAddresses(array $customerData, array $addresses, ?UploadedFile $image): User
    {
        try {
            return DB::transaction(function () use ($customerData, $addresses, $image) {
                $data = [
                    'name' => $customerData['first_name'].' '.$customerData['last_name'],
                    'email' => $customerData['email'],
                    'password' => Hash::make($customerData['password']),
                    'mobile_number' => $customerData['mobile_number'],
                    'type' => 'customer',
                    'image' => $image ? $this->images->save($image, self::IMAGE_PATH) : 'default.png',
                ];
                $customer = $this->customers->create($data);

                $latitudes = $addresses['latitude'] ?? [];
                foreach ($latitudes as $index => $latitude) {
                    $longitude = $addresses['longitude'][$index] ?? null;
                    if ($longitude === null || $longitude === '') {
                        continue;
                    }

                    $location = $this->maps->geocode($latitude, $longitude);
                    if (isset($location['error'])) {
                        throw ValidationException::withMessages(['latitude' => $location['error']]);
                    }

                    $city = $this->resolveCity($location['city'], $location['state']);
                    $this->addresses->create($this->prepareAddress($customer->id, $city, $location, $addresses, $index));
                }

                return $customer;
            });
        } catch (ValidationException $e) {
            throw $e;
        } catch (Throwable $e) {
            Log::error('Customer creation with addresses failed', ['error' => $e->getMessage()]);
            throw $e;
        }
    }

    public function updateWithAddresses(
        int $id,
        array $customerData,
        array $addresses,
        ?UploadedFile $image,
        array $addressIds,
        array $deletedAddressIds = [],
    ): User {
        try {
            $oldImage = null;
            $customer = DB::transaction(function () use ($id, $customerData, $addresses, $image, $addressIds, $deletedAddressIds, &$oldImage) {
                $existing = $this->customers->find($id);
                $ownedAddressIds = $existing->addresses->pluck('id')->all();

                $data = [
                    'email' => $customerData['email'] ?? $existing->email,
                    'mobile_number' => $customerData['mobile_number'] ?? $existing->mobile_number,
                ];
                $name = $this->composeName($customerData);
                if ($name !== null) {
                    $data['name'] = $name;
                }
                if (! empty($customerData['password'])) {
                    $data['password'] = Hash::make($customerData['password']);
                }
                if ($image) {
                    $data['image'] = $this->images->save($image, self::IMAGE_PATH);
                    $oldImage = $existing->image;
                }

                $customer = $this->customers->update($id, $data);

                foreach ($deletedAddressIds as $addressId) {
                    $addressId = (int) $addressId;
                    if (! in_array($addressId, $ownedAddressIds, true)) {
                        throw ValidationException::withMessages([
                            'deleted_address_ids' => __('failed_messages.customer.address.not_found'),
                        ]);
                    }

                    $this->addresses->delete($addressId);
                }

                foreach ($addresses['latitude'] ?? [] as $index => $latitude) {
                    $longitude = $addresses['longitude'][$index] ?? null;
                    if ($longitude === null || $longitude === '') {
                        continue;
                    }

                    $location = $this->maps->geocode($latitude, $longitude);
                    if (isset($location['error'])) {
                        if ($location['error'] === 'The provided location is not within Saudi Arabia.') {
                            continue;
                        }

                        throw ValidationException::withMessages([
                            'latitude' => 'Please Enter A Latitude & Longitude In Saudi Arabia',
                        ]);
                    }

                    $city = $this->resolveCity($location['city'], $location['state']);
                    $addressData = $this->prepareAddress($customer->id, $city, $location, $addresses, $index);
                    $addressId = (int) ($addressIds[$index] ?? 0);

                    if ($addressId <= 0) {
                        $this->addresses->create($addressData);

                        continue;
                    }

                    if (! in_array($addressId, $ownedAddressIds, true)) {
                        throw ValidationException::withMessages([
                            'address_id' => __('failed_messages.customer.address.not_found'),
                        ]);
                    }

                    $this->addresses->update($addressId, $addressData);
                }

                return $customer;
            });

            if ($oldImage !== null && $oldImage !== 'default.png') {
                $this->images->delete(self::IMAGE_PATH.'/'.$oldImage);
            }

            return $customer;
        } catch (ValidationException $e) {
            throw $e;
        } catch (Throwable $e) {
            Log::error('Customer update with addresses failed', ['error' => $e->getMessage(), 'id' => $id]);
            throw $e;
        }
    }

    private function composeName(array $customerData): ?string
    {
        $first = trim((string) ($customerData['first_name'] ?? ''));
        $last = trim((string) ($customerData['last_name'] ?? ''));
        if ($first !== '' || $last !== '') {
            return trim($first.' '.$last);
        }

        $name = trim((string) ($customerData['name'] ?? ''));

        return $name !== '' ? $name : null;
    }

    private function resolveCity(string $cityName, string $stateName): City
    {
        $city = $this->cities->findByName($cityName);
        if ($city) {
            return $city;
        }

        $state = $this->states->findByName($stateName);
        if (! $state) {
            throw ValidationException::withMessages(['latitude' => 'State Is Not Exists']);
        }

        return $this->cities->create(['name' => $cityName, 'state_id' => $state->id]);
    }

    private function prepareAddress(
        int $customerId,
        City $city,
        array $location,
        array $addresses,
        int $index,
    ): array {
        $data = [
            'latitude' => $addresses['latitude'][$index],
            'longitude' => $addresses['longitude'][$index],
            'district' => $location['district'],
            'street' => $location['street'],
            'address_one' => $location['address'],
            'postal_code' => $location['postal_code'],
            'isDefault' => $addresses['isDefault'][$index],
            'address_type_id' => $addresses['address_type'][$index],
            'use_for' => $addresses['use_for'][$index],
            'status' => $addresses['status'][$index],
            'customer_id' => $customerId,
            'city_id' => $city->id,
        ];
        if (isset($addresses['address_two'][$index])) {
            $data['address_two'] = $addresses['address_two'][$index];
        }

        return $data;
    }
}
