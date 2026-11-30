<?php

namespace Tests\Feature\Dashboard;

use App\Models\AddressType;
use App\Models\City;
use App\Models\CustomerAddress;
use App\Models\User;
use Illuminate\Foundation\Testing\RefreshDatabase;
use Illuminate\Support\Facades\Route;
use Inertia\Testing\AssertableInertia as Assert;
use Tests\Concerns\ActingAsAdmin;
use Tests\TestCase;

class AddressTest extends TestCase
{
    use RefreshDatabase, ActingAsAdmin;

    private function address(array $overrides = []): CustomerAddress
    {
        $city = City::factory()->create();
        $user = User::factory()->create();
        $addressType = new AddressType();
        $addressType->forceFill(['name' => 'Test Type'])->save();

        $address = new CustomerAddress();
        $address->forceFill(array_merge([
            'address_one' => 'Existing Address',
            'address_two' => '',
            'street' => 'Main Street',
            'district' => 'Downtown',
            'city_id' => $city->id,
            'address_type_id' => $addressType->id,
            'postal_code' => 12345,
            'latitude' => 25.1234,
            'longitude' => 55.1234,
            'status' => 1,
            'isDefault' => 0,
            'use_for' => 'delivery',
            'customer_id' => $user->id,
        ], $overrides))->save();

        return $address;
    }

    public function test_index_lists_addresses(): void
    {
        $address = $this->address();

        $this->actingAs($this->actingAsAdmin(['view_customer']), 'admin')->get(route('addresses.index'))
            ->assertOk()
            ->assertInertia(fn (Assert $page) => $page
                ->component('Dashboard/Addresses/Index')
                ->has('addresses', 1)
                ->where('addresses', fn ($addresses) => $addresses->contains(
                    fn (array $row): bool => $row['id'] === $address->id && $row['address_one'] === 'Existing Address'
                )));
    }

    public function test_show_displays_address(): void
    {
        $address = $this->address();

        $this->actingAs($this->actingAsAdmin(['view_customer']), 'admin')->get(route('addresses.show', $address->id))
            ->assertOk()
            ->assertInertia(fn (Assert $page) => $page
                ->component('Dashboard/Addresses/Show')
                ->where('address.id', $address->id));
    }

    public function test_destroy_removes_address(): void
    {
        $address = $this->address();

        $this->actingAs($this->actingAsAdmin(['edit_customer']), 'admin')->delete(route('addresses.destroy', $address->id))
            ->assertRedirect()->assertSessionHas('delete-success');

        $this->assertModelMissing($address);
    }

    public function test_unimplemented_write_and_form_routes_are_not_registered(): void
    {
        $this->assertFalse(Route::has('addresses.create'));
        $this->assertFalse(Route::has('addresses.store'));
        $this->assertFalse(Route::has('addresses.edit'));
        $this->assertFalse(Route::has('addresses.update'));
    }

    public function test_create_path_does_not_match_the_show_route(): void
    {
        $this->actingAs($this->actingAsAdmin(['view_customer']), 'admin')
            ->get(route('addresses.index').'/create')
            ->assertNotFound();
    }

    public function test_address_endpoints_deny_admins_without_customer_permissions(): void
    {
        $address = $this->address();
        $this->actingAs($this->actingAsAdmin([]), 'admin');

        $this->get(route('addresses.index'))->assertForbidden();
        $this->get(route('addresses.show', $address->id))->assertForbidden();
        $this->delete(route('addresses.destroy', $address->id))->assertForbidden();
    }
}
