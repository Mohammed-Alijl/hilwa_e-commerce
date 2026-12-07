<?php

namespace Tests\Feature\Dashboard;

use App\Interfaces\GoogleMapServiceInterface;
use App\Models\AddressType;
use App\Models\City;
use App\Models\CustomerAddress;
use App\Models\User;
use App\Services\CustomerAddressService;
use App\Services\CustomerService;
use Illuminate\Foundation\Testing\RefreshDatabase;
use Illuminate\Support\Facades\Hash;
use Inertia\Testing\AssertableInertia as Assert;
use Mockery;
use RuntimeException;
use Tests\Concerns\ActingAsAdmin;
use Tests\Concerns\IsolatesImageUploads;
use Tests\TestCase;

class CustomerTest extends TestCase
{
    use RefreshDatabase, ActingAsAdmin, IsolatesImageUploads;

    private function customer(array $overrides = []): User
    {
        $customer = new User();
        $customer->forceFill(array_merge([
            'name' => 'Existing Customer',
            'email' => 'customer@example.test',
            'password' => Hash::make('password'),
            'mobile_number' => '11112222',
            'image' => 'default.png',
            'type' => 'customer',
        ], $overrides))->save();

        return $customer;
    }

    private function address(User $customer): CustomerAddress
    {
        return CustomerAddress::create([
            'customer_id' => $customer->id,
            'city_id' => City::firstOrFail()->id,
            'address_type_id' => AddressType::firstOrFail()->id,
            'latitude' => 24.71,
            'longitude' => 46.67,
            'district' => 'Old District',
            'street' => 'Old Street',
            'address_one' => 'Old Address',
            'postal_code' => '00000',
            'isDefault' => true,
            'use_for' => 'delivery',
            'status' => true,
        ]);
    }

    private function location(array $overrides = []): array
    {
        return array_merge([
            'postal_code' => '12345',
            'address' => 'King Road, Riyadh',
            'district' => 'Malaz',
            'street' => 'King Road',
            'state' => 'Riyadh Province',
            'city' => 'Test City',
        ], $overrides);
    }

    private function fakeGeocode(array $result, int $times = 1): void
    {
        $map = Mockery::mock(GoogleMapServiceInterface::class);
        $map->shouldReceive('geocode')->times($times)->andReturn($result);
        $this->app->instance(GoogleMapServiceInterface::class, $map);
    }

    private function addressArrays(int $rows = 1): array
    {
        $type = AddressType::firstOrFail()->id;

        return [
            'latitude' => array_fill(0, $rows, 24.71),
            'longitude' => array_fill(0, $rows, 46.67),
            'isDefault' => array_fill(0, $rows, 1),
            'address_type' => array_fill(0, $rows, $type),
            'use_for' => array_fill(0, $rows, 'delivery'),
            'status' => array_fill(0, $rows, 1),
        ];
    }

    private function customerPayload(): array
    {
        return [
            'first_name' => 'New',
            'last_name' => 'Customer',
            'email' => 'new-customer@example.test',
            'password' => 'secret-password',
            'confirm-password' => 'secret-password',
            'mobile_number' => '12345678',
        ];
    }

    public function test_index_lists_customers_and_requires_permission(): void
    {
        $customer = $this->customer();
        $address = $this->address($customer);

        $this->actingAs($this->actingAsAdmin(['view_customer']), 'admin')->get(route('customers.index'))
            ->assertOk()
            ->assertInertia(fn (Assert $page) => $page
                ->component('Dashboard/Customers/Index')
                ->has('customers.data', 1)
                ->where('customers.data.0.id', $customer->id)
                ->where('customers.data.0.name', 'Existing Customer')
                ->where('customers.data.0.created_at', $customer->created_at->toIso8601String())
                ->has('customers.data.0.addresses', 1)
                ->where('customers.data.0.addresses.0.city_name', $address->city->name)
                ->where('customers.data.0.addresses.0.state_name', $address->city->state->name)
                ->where('customers.data.0.addresses.0.address_type_name', $address->addressType->name)
                ->where('filters.search', '')
                ->where('filters.per_page', 15));

        $this->actingAs($this->actingAsAdmin([]), 'admin')->get(route('customers.index'))->assertForbidden();
    }

    public function test_index_searches_and_paginates_customers(): void
    {
        $this->customer();
        $match = $this->customer(['name' => 'Mona Search', 'email' => 'mona@example.test']);

        $this->actingAs($this->actingAsAdmin(['view_customer']), 'admin')
            ->get(route('customers.index', ['search' => 'Mona', 'per_page' => 30]))
            ->assertOk()
            ->assertInertia(fn (Assert $page) => $page
                ->component('Dashboard/Customers/Index')
                ->has('customers.data', 1)
                ->where('customers.data.0.id', $match->id)
                ->where('filters.search', 'Mona')
                ->where('filters.per_page', 30));
    }

    public function test_create_shows_states_and_address_types(): void
    {
        $this->actingAs($this->actingAsAdmin(['add_customer']), 'admin')->get(route('customers.create'))
            ->assertOk()
            ->assertInertia(fn (Assert $page) => $page
                ->component('Dashboard/Customers/Create')
                ->has('states')
                ->has('address_types')
                ->where('country', 'Saudi Arabia')
                ->where('use_for_types', ['delivery', 'billing']));
    }

    public function test_store_creates_customer_and_address_from_parallel_arrays(): void
    {
        $this->fakeGeocode($this->location());

        $payload = $this->customerPayload() + $this->addressArrays();
        $payload['address_two'] = ['Apartment 4'];

        $this->actingAs($this->actingAsAdmin(['add_customer']), 'admin')
            ->post(route('customers.store'), $payload)
            ->assertRedirect(route('customers.index'))->assertSessionHas('add-success');

        $customer = User::where('email', 'new-customer@example.test')->firstOrFail();
        $this->assertSame('New Customer', $customer->name);
        $this->assertTrue(Hash::check('secret-password', $customer->password));
        $this->assertSame('customer', $customer->type);
        $this->assertSame('default.png', $customer->image);
        $this->assertSame('12345678', $customer->mobile_number);

        $address = CustomerAddress::where('customer_id', $customer->id)->firstOrFail();
        $this->assertSame('Malaz', $address->district);
        $this->assertSame('King Road', $address->street);
        $this->assertSame('King Road, Riyadh', $address->address_one);
        $this->assertSame('Apartment 4', $address->address_two);
        $this->assertEquals('12345', $address->postal_code);
        $this->assertSame('Test City', $address->city->name);
        $this->assertSame('Riyadh Province', $address->city->state->name);
    }

    public function test_store_creates_every_address_row(): void
    {
        $this->fakeGeocode($this->location(), 3);

        $this->actingAs($this->actingAsAdmin(['add_customer']), 'admin')
            ->post(route('customers.store'), $this->customerPayload() + $this->addressArrays(3))
            ->assertRedirect(route('customers.index'))->assertSessionHas('add-success');

        $customer = User::where('email', 'new-customer@example.test')->firstOrFail();
        $this->assertSame(3, CustomerAddress::where('customer_id', $customer->id)->count());
    }

    public function test_store_uploads_to_the_customer_image_directory(): void
    {
        $this->fakeGeocode($this->location());

        $this->actingAs($this->actingAsAdmin(['add_customer']), 'admin')
            ->post(route('customers.store'), $this->customerPayload() + $this->addressArrays() + ['pic' => $this->pngUpload()])
            ->assertRedirect(route('customers.index'))->assertSessionHas('add-success');

        $customer = User::where('email', 'new-customer@example.test')->firstOrFail();
        $this->assertFileExists('img/customers/'.$customer->image);
    }

    public function test_store_geocode_error_rolls_back_everything_and_redirects_back(): void
    {
        $this->fakeGeocode(['error' => 'Location not found']);

        $this->from(route('customers.create'))
            ->actingAs($this->actingAsAdmin(['add_customer']), 'admin')
            ->post(route('customers.store'), $this->customerPayload() + $this->addressArrays())
            ->assertRedirect(route('customers.create'))->assertSessionHasErrors();

        $this->assertDatabaseMissing('users', ['email' => 'new-customer@example.test']);
        $this->assertSame(0, CustomerAddress::count());
    }

    public function test_store_missing_state_rolls_back_and_shows_the_legacy_error(): void
    {
        $this->fakeGeocode($this->location(['state' => 'Unknown Province']));

        $this->from(route('customers.create'))
            ->actingAs($this->actingAsAdmin(['add_customer']), 'admin')
            ->post(route('customers.store'), $this->customerPayload() + $this->addressArrays())
            ->assertRedirect(route('customers.create'))->assertSessionHasErrors(['latitude' => 'State Is Not Exists']);

        $this->assertDatabaseMissing('users', ['email' => 'new-customer@example.test']);
        $this->assertDatabaseMissing('cities', ['name' => 'Test City']);
    }

    public function test_store_rejects_unequal_parallel_array_counts(): void
    {
        $addresses = $this->addressArrays();
        $addresses['longitude'] = [46.67, 46.68];

        $this->actingAs($this->actingAsAdmin(['add_customer']), 'admin')
            ->post(route('customers.store'), $this->customerPayload() + $addresses)
            ->assertRedirect()->assertSessionHasErrors('latitude');

        $this->assertDatabaseMissing('users', ['email' => 'new-customer@example.test']);
    }

    public function test_show_and_edit_display_the_customer_and_lookups(): void
    {
        $customer = $this->customer();
        $address = $this->address($customer);
        $admin = $this->actingAs($this->actingAsAdmin(['view_customer', 'edit_customer']), 'admin');

        $admin->get(route('customers.show', $customer->id))
            ->assertOk()
            ->assertInertia(fn (Assert $page) => $page
                ->component('Dashboard/Customers/Show')
                ->where('customer.id', $customer->id)
                ->where('customer.name', 'Existing Customer')
                ->where('customer.addresses.0.city_name', $address->city->name)
                ->where('customer.addresses.0.state_name', $address->city->state->name)
                ->where('customer.addresses.0.address_type_name', $address->addressType->name));
        $admin->get(route('customers.edit', $customer->id))
            ->assertOk()
            ->assertInertia(fn (Assert $page) => $page
                ->component('Dashboard/Customers/Edit')
                ->has('states')
                ->has('address_types')
                ->where('country', 'Saudi Arabia')
                ->where('customer.id', $customer->id));
    }

    public function test_update_changes_customer_fields_address_and_password(): void
    {
        $customer = $this->customer();
        $address = $this->address($customer);
        $this->fakeGeocode($this->location());

        $this->actingAs($this->actingAsAdmin(['edit_customer']), 'admin')
            ->put(route('customers.update', $customer->id), [
                'name' => 'Renamed Customer',
                'email' => 'renamed@example.test',
                'mobile_number' => '99999999',
                'password' => 'new-secret',
                'confirm-password' => 'new-secret',
                'address_id' => [$address->id],
            ] + $this->addressArrays())
            ->assertRedirect(route('customers.index'))->assertSessionHas('edit-success');

        $customer->refresh();
        $this->assertSame('Renamed Customer', $customer->name);
        $this->assertSame('renamed@example.test', $customer->email);
        $this->assertSame('99999999', $customer->mobile_number);
        $this->assertTrue(Hash::check('new-secret', $customer->password));

        $address->refresh();
        $this->assertSame('Malaz', $address->district);
        $this->assertSame('King Road', $address->street);
        $this->assertSame('King Road, Riyadh', $address->address_one);
        $this->assertEquals('12345', $address->postal_code);
    }

    public function test_update_replaces_image_and_removes_the_previous_file(): void
    {
        $customer = $this->customer(['image' => 'existing.png']);
        $address = $this->address($customer);
        $this->fakeGeocode($this->location());
        mkdir('img/customers', 0777, true);
        $this->pngUpload()->move('img/customers', 'existing.png');

        $this->actingAs($this->actingAsAdmin(['edit_customer']), 'admin')
            ->put(route('customers.update', $customer->id), [
                'name' => 'Renamed', 'email' => 'customer@example.test',
                'mobile_number' => '11112222', 'address_id' => [$address->id],
                'pic' => $this->pngUpload(),
            ] + $this->addressArrays())
            ->assertRedirect(route('customers.index'))->assertSessionHas('edit-success');

        $customer->refresh();
        $this->assertFileExists('img/customers/'.$customer->image);
        $this->assertFileDoesNotExist('img/customers/existing.png');
    }

    public function test_update_keeps_old_image_when_geocoding_fails(): void
    {
        $customer = $this->customer(['image' => 'existing.png']);
        $address = $this->address($customer);
        mkdir('img/customers', 0777, true);
        $this->pngUpload()->move('img/customers', 'existing.png');

        $map = Mockery::mock(GoogleMapServiceInterface::class);
        $map->shouldReceive('geocode')->andThrow(new RuntimeException('map down'));
        $this->app->instance(GoogleMapServiceInterface::class, $map);

        try {
            $this->app->make(CustomerService::class)->updateWithAddresses(
                $customer->id,
                ['name' => 'Renamed', 'email' => 'customer@example.test', 'mobile_number' => '11112222'],
                $this->addressArrays(),
                $this->pngUpload(),
                [$address->id],
            );
            $this->fail('Expected the geocoding failure to abort the update');
        } catch (RuntimeException $e) {
            $this->assertSame('map down', $e->getMessage());
        }

        $this->assertFileExists('img/customers/existing.png');
    }

    public function test_update_missing_address_redirects_back_with_errors(): void
    {
        $customer = $this->customer();
        $this->fakeGeocode($this->location());

        $this->from(route('customers.edit', $customer->id))
            ->actingAs($this->actingAsAdmin(['edit_customer']), 'admin')
            ->put(route('customers.update', $customer->id), [
                'name' => 'Renamed', 'email' => 'customer@example.test',
                'mobile_number' => '11112222', 'address_id' => [99999],
            ] + $this->addressArrays())
            ->assertRedirect(route('customers.edit', $customer->id))
            ->assertSessionHasErrors(['address_id' => __('failed_messages.customer.address.not_found')]);
    }

    public function test_update_composes_the_name_from_first_and_last_name(): void
    {
        $customer = $this->customer();
        $address = $this->address($customer);
        $this->fakeGeocode($this->location());

        $this->actingAs($this->actingAsAdmin(['edit_customer']), 'admin')
            ->put(route('customers.update', $customer->id), [
                'first_name' => 'Mona',
                'last_name' => 'Al Harbi',
                'email' => 'customer@example.test',
                'mobile_number' => '11112222',
                'address_id' => [$address->id],
            ] + $this->addressArrays())
            ->assertRedirect(route('customers.index'))->assertSessionHas('edit-success');

        $this->assertSame('Mona Al Harbi', $customer->refresh()->name);
    }

    public function test_update_deletes_requested_addresses_and_allows_none_left(): void
    {
        $customer = $this->customer();
        $first = $this->address($customer);
        $second = $this->address($customer);

        $this->actingAs($this->actingAsAdmin(['edit_customer']), 'admin')
            ->put(route('customers.update', $customer->id), [
                'deleted_address_ids' => [$first->id, $second->id],
            ])
            ->assertRedirect(route('customers.index'))->assertSessionHas('edit-success');

        $this->assertSame(0, CustomerAddress::where('customer_id', $customer->id)->count());
    }

    public function test_update_rejects_an_address_that_belongs_to_another_customer(): void
    {
        $customer = $this->customer();
        $other = $this->customer(['email' => 'other@example.test', 'mobile_number' => '33334444']);
        $foreign = $this->address($other);
        $this->fakeGeocode($this->location());

        $this->from(route('customers.edit', $customer->id))
            ->actingAs($this->actingAsAdmin(['edit_customer']), 'admin')
            ->put(route('customers.update', $customer->id), [
                'email' => 'customer@example.test',
                'mobile_number' => '11112222',
                'address_id' => [$foreign->id],
            ] + $this->addressArrays())
            ->assertRedirect(route('customers.edit', $customer->id))
            ->assertSessionHasErrors('address_id');

        $this->assertSame('Old District', $foreign->refresh()->district);
        $this->assertSame(0, CustomerAddress::where('customer_id', $customer->id)->count());
    }

    public function test_destroy_removes_customer_and_non_default_image(): void
    {
        $customer = $this->customer(['image' => 'existing.png']);
        $this->address($customer);
        mkdir('img/customers', 0777, true);
        $this->pngUpload()->move('img/customers', 'existing.png');

        $this->actingAs($this->actingAsAdmin(['delete_customer']), 'admin')->delete(route('customers.destroy', $customer->id))
            ->assertRedirect(route('customers.index'))->assertSessionHas('delete-success');

        $this->assertModelMissing($customer);
        $this->assertFileDoesNotExist('img/customers/existing.png');
    }

    public function test_customer_address_destroy_deletes_the_address(): void
    {
        $address = $this->address($this->customer());

        $this->actingAs($this->actingAsAdmin(['edit_customer']), 'admin')
            ->delete(route('addresses.destroy', $address->id))
            ->assertRedirect()->assertSessionHas('delete-success');

        $this->assertModelMissing($address);
    }

    public function test_lookup_location_returns_the_geocode_json_unchanged(): void
    {
        $this->fakeGeocode($this->location());

        $this->actingAs($this->actingAsAdmin([]), 'admin')
            ->get(route('location', ['latitude' => 24.71, 'longitude' => 46.67]))
            ->assertOk()->assertExactJson($this->location());
    }

    public function test_services_resolve_from_the_container(): void
    {
        $this->assertInstanceOf(CustomerService::class, app(CustomerService::class));
        $this->assertInstanceOf(CustomerAddressService::class, app(CustomerAddressService::class));
        $this->assertInstanceOf(GoogleMapServiceInterface::class, app(GoogleMapServiceInterface::class));
    }

    public static function protectedEndpoints(): array
    {
        return [
            ['get', 'customers.index'],
            ['get', 'customers.create'],
            ['get', 'customers.show'],
            ['get', 'customers.edit'],
            ['post', 'customers.store'],
            ['put', 'customers.update'],
            ['delete', 'customers.destroy'],
        ];
    }

    #[\PHPUnit\Framework\Attributes\DataProvider('protectedEndpoints')]
    public function test_each_endpoint_denies_an_admin_without_its_permission(string $verb, string $name): void
    {
        $customer = $this->customer();
        $this->actingAs($this->actingAsAdmin(), 'admin')
            ->{$verb}(route($name, in_array($name, ['customers.show', 'customers.edit', 'customers.update', 'customers.destroy'], true) ? $customer->id : []))
            ->assertForbidden();
    }
}
