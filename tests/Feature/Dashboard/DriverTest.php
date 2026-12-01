<?php

namespace Tests\Feature\Dashboard;

use App\Http\Requests\Driver\UpdateRequest;
use App\Interfaces\DriverRepositoryInterface;
use App\Models\City;
use App\Models\Store;
use App\Models\User;
use App\Models\Zone;
use App\Services\DriverService;
use Illuminate\Foundation\Testing\RefreshDatabase;
use Illuminate\Support\Facades\Hash;
use Inertia\Testing\AssertableInertia as Assert;
use Mockery;
use RuntimeException;
use Tests\Concerns\ActingAsAdmin;
use Tests\Concerns\IsolatesImageUploads;
use Tests\TestCase;

class DriverTest extends TestCase
{
    use RefreshDatabase, ActingAsAdmin, IsolatesImageUploads;

    private function zone(): Zone
    {
        return Zone::create([
            'name' => 'Test Zone',
            'city_id' => City::firstOrFail()->id,
            'store_id' => Store::factory()->create()->id,
            'status' => 1,
            'postal_codes' => ['12345'],
        ]);
    }

    private function driver(array $overrides = []): User
    {
        $driver = new User();
        $driver->forceFill(array_merge([
            'name' => 'Existing Driver',
            'email' => 'driver@example.test',
            'password' => Hash::make('password'),
            'mobile_number' => '11112222',
            'zone_id' => $this->zone()->id,
            'status' => 1,
            'image' => 'default.png',
            'type' => 'driver',
        ], $overrides))->save();

        return $driver;
    }

    private function storeData(): array
    {
        return [
            'first_name' => 'New',
            'last_name' => 'Driver',
            'email' => 'new-driver@example.test',
            'password' => 'secret-password',
            'confirm-password' => 'secret-password',
            'mobile_number' => '12345678',
            'zone_id' => $this->zone()->id,
            'address' => 'Doha',
            'status' => 1,
        ];
    }

    public function test_index_lists_drivers_and_requires_permission(): void
    {
        $driver = $this->driver();

        $this->actingAs($this->actingAsAdmin(['view_driver']), 'admin')->get(route('drivers.index'))
            ->assertOk()
            ->assertInertia(fn (Assert $page) => $page
                ->component('Dashboard/Drivers/Index')
                ->has('drivers.data', 1)
                ->where('drivers.data.0.id', $driver->id)
                ->where('drivers.data.0.name', 'Existing Driver')
                ->has('filters'));

        $this->actingAs($this->actingAsAdmin([]), 'admin')->get(route('drivers.index'))->assertForbidden();
    }

    public function test_create_shows_state_and_zone_lookups(): void
    {
        Zone::factory()->create(['name' => 'North Zone']);

        $this->actingAs($this->actingAsAdmin(['add_driver']), 'admin')->get(route('drivers.create'))
            ->assertOk()
            ->assertInertia(fn (Assert $page) => $page
                ->component('Dashboard/Drivers/Create')
                ->has('states')
                ->has('zones', 1)
                ->where('zones.0.name', 'North Zone'));
    }

    public function test_store_creates_driver_with_concatenated_name_hash_and_default_image(): void
    {
        $data = $this->storeData();

        $this->actingAs($this->actingAsAdmin(['add_driver']), 'admin')->post(route('drivers.store'), $data)
            ->assertRedirect(route('drivers.index'))->assertSessionHas('add-success');

        $driver = User::where('email', 'new-driver@example.test')->firstOrFail();
        $this->assertSame('New Driver', $driver->name);
        $this->assertTrue(Hash::check('secret-password', $driver->password));
        $this->assertSame('default.png', $driver->image);
        $this->assertDatabaseHas('users', [
            'id' => $driver->id, 'type' => 'driver', 'zone_id' => $data['zone_id'],
            'mobile_number' => '12345678', 'status' => 1, 'address' => 'Doha',
        ]);
    }

    public function test_store_uploads_to_the_driver_image_directory(): void
    {
        $this->actingAs($this->actingAsAdmin(['add_driver']), 'admin')
            ->post(route('drivers.store'), $this->storeData() + ['pic' => $this->pngUpload()])
            ->assertRedirect(route('drivers.index'))->assertSessionHas('add-success');

        $driver = User::where('email', 'new-driver@example.test')->firstOrFail();
        $this->assertFileExists('img/drivers/'.$driver->image);
    }

    public function test_show_and_edit_display_the_driver_and_states(): void
    {
        $driver = $this->driver();
        $admin = $this->actingAs($this->actingAsAdmin(['view_driver', 'edit_driver']), 'admin');

        $admin->get(route('drivers.show', $driver->id))
            ->assertOk()
            ->assertInertia(fn (Assert $page) => $page
                ->component('Dashboard/Drivers/Show')
                ->where('driver.id', $driver->id)
                ->where('driver.name', 'Existing Driver'));
        $admin->get(route('drivers.edit', $driver->id))
            ->assertOk()
            ->assertInertia(fn (Assert $page) => $page
                ->component('Dashboard/Drivers/Edit')
                ->has('states')
                ->where('driver.id', $driver->id));
    }

    public function test_update_changes_only_supplied_fields_and_hashes_password(): void
    {
        $driver = $this->driver();
        $originalPassword = $driver->password;
        $newZone = $this->zone();

        $this->actingAs($this->actingAsAdmin(['edit_driver']), 'admin')->put(route('drivers.update', $driver->id), [
            'name' => 'Renamed Driver', 'password' => 'new-secret', 'confirm-password' => 'new-secret',
            'zone_id' => $newZone->id, 'status' => 0, 'mobile_number' => '99999999',
        ])->assertRedirect(route('drivers.index'))->assertSessionHas('edit-success');

        $driver->refresh();
        $this->assertSame('Renamed Driver', $driver->name);
        $this->assertTrue(Hash::check('new-secret', $driver->password));
        $this->assertSame($newZone->id, $driver->zone_id);
        $this->assertSame(0, $driver->status);
        $this->assertSame('11112222', $driver->mobile_number);
        $this->assertSame('driver@example.test', $driver->email);
    }

    public function test_update_replaces_image_and_removes_the_previous_file(): void
    {
        $driver = $this->driver(['image' => 'existing.png']);
        mkdir('img/drivers', 0777, true);
        $this->pngUpload()->move('img/drivers', 'existing.png');

        $this->actingAs($this->actingAsAdmin(['edit_driver']), 'admin')
            ->put(route('drivers.update', $driver->id), ['name' => 'Renamed', 'pic' => $this->pngUpload()])
            ->assertRedirect(route('drivers.index'))->assertSessionHas('edit-success');

        $driver->refresh();
        $this->assertFileExists('img/drivers/'.$driver->image);
        $this->assertFileDoesNotExist('img/drivers/existing.png');
    }

    public function test_destroy_removes_driver_and_its_non_default_image(): void
    {
        $driver = $this->driver(['image' => 'existing.png']);
        mkdir('img/drivers', 0777, true);
        $this->pngUpload()->move('img/drivers', 'existing.png');

        $this->actingAs($this->actingAsAdmin(['delete_driver']), 'admin')->delete(route('drivers.destroy', $driver->id))
            ->assertRedirect(route('drivers.index'))->assertSessionHas('delete-success');

        $this->assertModelMissing($driver);
        $this->assertFileDoesNotExist('img/drivers/existing.png');
    }

    public function test_update_request_is_validation_only_without_the_run_method(): void
    {
        $this->assertFalse(method_exists(UpdateRequest::class, 'run'));
    }

    public function test_service_discards_upload_when_persistence_fails(): void
    {
        $repository = Mockery::mock(DriverRepositoryInterface::class);
        $repository->shouldReceive('create')->once()->andThrow(new RuntimeException('write failed'));
        $this->app->instance(DriverRepositoryInterface::class, $repository);

        try {
            app(DriverService::class)->create($this->storeData(), $this->pngUpload());
            $this->fail('Expected the repository failure to propagate.');
        } catch (RuntimeException $e) {
            $this->assertSame('write failed', $e->getMessage());
        }

        $this->assertSame([], glob('img/drivers/*'));
    }

    public static function protectedEndpoints(): array
    {
        return [
            ['get', 'drivers.index'],
            ['get', 'drivers.create'],
            ['get', 'drivers.show'],
            ['get', 'drivers.edit'],
            ['post', 'drivers.store'],
            ['put', 'drivers.update'],
            ['delete', 'drivers.destroy'],
        ];
    }

    #[\PHPUnit\Framework\Attributes\DataProvider('protectedEndpoints')]
    public function test_each_endpoint_denies_an_admin_without_its_permission(string $verb, string $name): void
    {
        $driver = $this->driver();
        $this->actingAs($this->actingAsAdmin(), 'admin')
            ->{$verb}(route($name, in_array($name, ['drivers.show', 'drivers.edit', 'drivers.update', 'drivers.destroy'], true) ? $driver->id : []))
            ->assertForbidden();
    }
}
