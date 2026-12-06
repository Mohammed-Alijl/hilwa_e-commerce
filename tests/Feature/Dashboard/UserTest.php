<?php

namespace Tests\Feature\Dashboard;

use App\Models\Admin;
use App\Models\City;
use Illuminate\Foundation\Testing\RefreshDatabase;
use Illuminate\Support\Facades\Hash;
use Inertia\Testing\AssertableInertia as Assert;
use PHPUnit\Framework\Attributes\DataProvider;
use Spatie\Permission\Models\Role;
use Tests\Concerns\ActingAsAdmin;
use Tests\Concerns\IsolatesImageUploads;
use Tests\TestCase;

class UserTest extends TestCase
{
    use RefreshDatabase, ActingAsAdmin, IsolatesImageUploads;

    private function user(array $overrides = []): Admin
    {
        Role::findOrCreate('Editor', 'admin');

        $admin = new Admin();
        $admin->forceFill(array_merge([
            'first_name' => 'Existing',
            'last_name' => 'User',
            'email' => 'user@example.test',
            'password' => Hash::make('password'),
            'mobile_number' => '11112222',
            'code' => 'CODE1234',
            'city_id' => City::firstOrFail()->id,
            'roles_name' => 'Editor',
            'image' => 'default.png',
        ], $overrides))->save();
        $admin->assignRole(Role::findOrCreate('Editor', 'admin'));

        return $admin;
    }

    private function userPayload(): array
    {
        Role::findOrCreate('Editor', 'admin');

        return [
            'first_name' => 'New',
            'last_name' => 'User',
            'email' => 'new-user@example.test',
            'password' => 'secret-password',
            'confirm-password' => 'secret-password',
            'roles_name' => 'Editor',
            'code' => '87654321',
            'mobile_number' => '12345678',
            'city_id' => City::firstOrFail()->id,
            'address' => 'Doha',
            'limit_state' => '1',
        ];
    }

    public function test_index_lists_users_and_requires_permission(): void
    {
        $user = $this->user();
        $admin = $this->actingAsAdmin(['view_user']);

        $response = $this->actingAs($admin, 'admin')->get(route('users.index'))->assertOk();
        $response->assertInertia(fn (Assert $page) => $page
            ->component('Dashboard/Users/Index')
            ->has('users.data')
            ->where('users.data.0.id', $user->id)
            ->where('users.data.0.image_url', asset('img/admins/default.png'))
            ->where('users.data.0.city_name', City::firstOrFail()->name)
            ->where('filters.search', '')
            ->where('filters.per_page', 15)
            ->where('filters.page', 1));

        $ids = collect($response->original->getData()['page']['props']['users']['data'])->pluck('id')->all();
        $this->assertContains($user->id, $ids);
        $this->assertNotContains($admin->id, $ids);

        $this->actingAs($this->actingAsAdmin([]), 'admin')->get(route('users.index'))->assertForbidden();
    }

    public function test_index_searches_by_name_email_or_mobile(): void
    {
        $match = $this->user();
        $this->user([
            'first_name' => 'Other',
            'last_name' => 'Person',
            'email' => 'other@example.test',
            'mobile_number' => '99990000',
            'code' => 'CODE9999',
        ]);

        $this->actingAs($this->actingAsAdmin(['view_user']), 'admin')
            ->get(route('users.index', ['search' => 'Existing']))
            ->assertOk()
            ->assertInertia(fn (Assert $page) => $page
                ->has('users.data', 1)
                ->where('users.data.0.id', $match->id)
                ->where('filters.search', 'Existing'));
    }

    public function test_index_paginates_with_requested_page_size(): void
    {
        foreach (range(1, 5) as $i) {
            $this->user([
                'email' => "u{$i}@example.test",
                'mobile_number' => '1000000'.$i,
                'code' => 'CODE000'.$i,
            ]);
        }

        $admin = $this->actingAsAdmin(['view_user']);
        $total = \App\Models\Admin::count() - 1;

        $this->actingAs($admin, 'admin')
            ->get(route('users.index', ['per_page' => 2, 'page' => 2]))
            ->assertOk()
            ->assertInertia(fn (Assert $page) => $page
                ->has('users.data', 2)
                ->where('users.total', $total)
                ->where('users.current_page', 2)
                ->where('users.per_page', 2)
                ->where('filters.per_page', 2)
                ->where('filters.page', 2));
    }

    public function test_create_shows_form_lookups(): void
    {
        $this->actingAs($this->actingAsAdmin(['add_user']), 'admin')->get(route('users.create'))
            ->assertOk()
            ->assertInertia(fn (Assert $page) => $page
                ->component('Dashboard/Users/Create')
                ->has('roles'));
    }

    public function test_store_creates_user_and_returns_success(): void
    {
        $this->actingAs($this->actingAsAdmin(['add_user']), 'admin')->post(route('users.store'), $this->userPayload())
            ->assertRedirect(route('users.index'))->assertSessionHas('add-success');

        $user = Admin::where('email', 'new-user@example.test')->firstOrFail();
        $this->assertSame('New', $user->first_name);
        $this->assertSame('User', $user->last_name);
        $this->assertTrue(Hash::check('secret-password', $user->password));
        $this->assertSame('default.png', $user->image);
        $this->assertSame('12345678', $user->mobile_number);
        $this->assertSame('87654321', $user->code);
        $this->assertSame('Doha', $user->address);
    }

    public function test_store_uploads_image(): void
    {
        $this->actingAs($this->actingAsAdmin(['add_user']), 'admin')
            ->post(route('users.store'), array_merge($this->userPayload(), ['pic' => $this->pngUpload()]))
            ->assertRedirect(route('users.index'))->assertSessionHas('add-success');

        $user = Admin::where('email', 'new-user@example.test')->firstOrFail();
        $this->assertFileExists('img/admins/'.$user->image);
    }

    public function test_store_rejects_illegal_code_and_mobile_characters(): void
    {
        $payload = array_merge($this->userPayload(), [
            'code' => 'ABCDEFG!',
            'mobile_number' => '1234567x',
        ]);

        $this->actingAs($this->actingAsAdmin(['add_user']), 'admin')
            ->post(route('users.store'), $payload)
            ->assertRedirect()
            ->assertSessionHasErrors(['code', 'mobile_number']);

        $this->assertDatabaseMissing('admins', ['email' => 'new-user@example.test']);
    }

    public function test_city_lookup_returns_matching_cities(): void
    {
        $city = City::firstOrFail();
        $admin = $this->actingAsAdmin([]);

        $this->actingAs($admin, 'admin')
            ->getJson(route('cities.lookup', ['search' => $city->name]))
            ->assertOk()
            ->assertJsonFragment(['id' => $city->id, 'name' => $city->name]);

        $this->actingAs($admin, 'admin')
            ->getJson(route('cities.lookup', ['search' => 'no-such-city-zzz']))
            ->assertOk()
            ->assertJsonCount(0);
    }

    public function test_edit_displays_user_and_lookups(): void
    {
        $user = $this->user();
        $admin = $this->actingAs($this->actingAsAdmin(['edit_user']), 'admin');

        $admin->get(route('users.edit', $user->id))
            ->assertOk()
            ->assertInertia(fn (Assert $page) => $page
                ->component('Dashboard/Users/Edit')
                ->has('roles')
                ->where('user.id', $user->id));
    }

    public function test_update_changes_user_fields_and_image(): void
    {
        $user = $this->user(['image' => 'existing.png']);
        mkdir('img/admins', 0777, true);
        $this->pngUpload()->move('img/admins', 'existing.png');

        $this->actingAs($this->actingAsAdmin(['edit_user']), 'admin')
            ->put(route('users.update', $user->id), [
                'first_name' => 'Renamed',
                'last_name' => 'User',
                'email' => 'renamed@example.test',
                'roles_name' => 'Editor',
                'mobile_number' => '99999999',
                'city_id' => City::firstOrFail()->id,
                'pic' => $this->pngUpload(),
            ])
            ->assertRedirect(route('users.index'))->assertSessionHas('edit-success');

        $user->refresh();
        $this->assertSame('Renamed', $user->first_name);
        $this->assertSame('User', $user->last_name);
        $this->assertSame('renamed@example.test', $user->email);
        $this->assertSame('99999999', $user->mobile_number);
        $this->assertFileExists('img/admins/'.$user->image);
        $this->assertFileDoesNotExist('img/admins/existing.png');
    }

    public function test_update_keeps_old_image_when_not_replaced(): void
    {
        $user = $this->user(['image' => 'existing.png']);
        mkdir('img/admins', 0777, true);
        $this->pngUpload()->move('img/admins', 'existing.png');

        $this->actingAs($this->actingAsAdmin(['edit_user']), 'admin')
            ->put(route('users.update', $user->id), $this->userPayload())
            ->assertRedirect(route('users.index'))->assertSessionHas('edit-success');

        $user->refresh();
        $this->assertFileExists('img/admins/existing.png');
    }

    public function test_destroy_removes_user_and_image(): void
    {
        $user = $this->user(['image' => 'existing.png']);
        mkdir('img/admins', 0777, true);
        $this->pngUpload()->move('img/admins', 'existing.png');

        $this->actingAs($this->actingAsAdmin(['delete_user']), 'admin')->delete(route('users.destroy', $user->id))
            ->assertRedirect(route('users.index'))->assertSessionHas('delete-success');

        $this->assertModelMissing($user);
        $this->assertFileDoesNotExist('img/admins/existing.png');
    }

    public static function protectedEndpoints(): array
    {
        return [
            ['get', 'users.index'],
            ['get', 'users.create'],
            ['get', 'users.edit'],
            ['post', 'users.store'],
            ['put', 'users.update'],
            ['delete', 'users.destroy'],
        ];
    }

    #[\PHPUnit\Framework\Attributes\DataProvider('protectedEndpoints')]
    public function test_each_endpoint_denies_an_admin_without_its_permission(string $verb, string $name): void
    {
        $user = $this->user();
        $this->actingAs($this->actingAsAdmin(), 'admin')
            ->{$verb}(route($name, in_array($name, ['users.edit', 'users.update', 'users.destroy'], true) ? $user->id : []))
            ->assertForbidden();
    }
}
