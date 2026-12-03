<?php

namespace Tests\Feature\Dashboard;

use App\Models\Category;
use App\Models\Language;
use App\Models\Product;
use App\Models\Unit;
use Illuminate\Foundation\Testing\RefreshDatabase;
use Inertia\Testing\AssertableInertia as Assert;
use PHPUnit\Framework\Attributes\DataProvider;
use RuntimeException;
use Tests\Concerns\ActingAsAdmin;
use Tests\Concerns\IsolatesImageUploads;
use Tests\TestCase;

class CategoryTest extends TestCase
{
    use RefreshDatabase, ActingAsAdmin, IsolatesImageUploads;

    private function category(array $data = []): Category
    {
        return Category::factory()->create(array_replace(['name' => ['en' => 'Clothes']], $data));
    }

    private function updateData(array $data = []): array
    {
        return array_replace([
            'name' => '\u0627\u0644\u0645\u0644\u0627\u0628\u0633', 'language_id' => Language::where('code', 'ar')->firstOrFail()->id,
            'display_order' => 2, 'color_code' => '#0000ff', 'status' => 1,
        ], $data);
    }

    private function imageCategory(): Category
    {
        mkdir('img/categories', 0777, true);
        $image = $this->pngUpload();
        $image->move('img/categories', 'existing.png');

        return $this->category(['image' => 'existing.png']);
    }

    public function test_index_lists_only_roots_and_requires_permission(): void
    {
        $root = $this->category();
        $child = $this->category(['parent_category_id' => $root->id]);

        $this->actingAs($this->actingAsAdmin(['view_category']), 'admin')->get(route('categories.index'))
            ->assertOk()
            ->assertInertia(fn (Assert $page) => $page
                ->component('Dashboard/Categories/Index')
                ->has('categories.data', 1)
                ->where('categories.data.0.id', $root->id)
                ->where('categories.data.0.name', 'Clothes')
                ->where('categories.data.0.children_count', 1)
                ->where('parent', null)
                ->where('filters.search', '')
                ->where('filters.parent_category_id', null)
                ->where('filters.per_page', 15));

        $this->actingAs($this->actingAsAdmin([]), 'admin')->get(route('categories.index'))->assertForbidden();
    }

    public function test_index_lists_only_the_children_of_the_selected_parent(): void
    {
        $parent = $this->category(['name' => ['en' => 'Clothes']]);
        $child = $this->category(['name' => ['en' => 'Shirts'], 'parent_category_id' => $parent->id]);
        $this->category(['name' => ['en' => 'Shoes']]);

        $this->actingAs($this->actingAsAdmin(['view_category']), 'admin')
            ->get(route('categories.index', ['parent_category_id' => $parent->id]))
            ->assertOk()
            ->assertInertia(fn (Assert $page) => $page
                ->component('Dashboard/Categories/Index')
                ->has('categories.data', 1)
                ->where('categories.data.0.id', $child->id)
                ->where('parent.id', $parent->id)
                ->where('parent.name', 'Clothes')
                ->where('filters.parent_category_id', $parent->id));
    }

    public function test_index_searches_and_paginates_root_categories(): void
    {
        $this->category(['name' => ['en' => 'Shoes']]);
        $match = $this->category(['name' => ['en' => 'Clothes']]);
        $this->category(['name' => ['en' => 'T-Shirts'], 'parent_category_id' => $match->id]);

        $this->actingAs($this->actingAsAdmin(['view_category']), 'admin')
            ->get(route('categories.index', ['search' => 'Cloth', 'per_page' => 30]))
            ->assertOk()
            ->assertInertia(fn (Assert $page) => $page
                ->component('Dashboard/Categories/Index')
                ->has('categories.data', 1)
                ->where('categories.data.0.id', $match->id)
                ->where('filters.search', 'Cloth')
                ->where('filters.per_page', 30));
    }

    public function test_store_creates_english_category_and_uploads_image(): void
    {
        $this->actingAs($this->actingAsAdmin(['add_category']), 'admin')->post(route('categories.store'), [
            'name' => 'Clothes', 'display_order' => 1, 'color_code' => '#0000ff', 'status' => 1, 'image' => $this->pngUpload(),
        ])->assertRedirect(route('categories.index'))->assertSessionHas('add-success');

        $category = Category::firstOrFail();
        $this->assertSame('Clothes', $category->getTranslation('name', 'en'));
        $this->assertFileExists('img/categories/'.$category->image);
    }

    public function test_store_child_preserves_parent_id_and_redirects_to_the_list(): void
    {
        $parent = $this->category();
        $this->actingAs($this->actingAsAdmin(['add_category']), 'admin')->post(route('categories.store'), [
            'name' => 'Shirts', 'display_order' => 1, 'color_code' => '#0000ff', 'status' => 1,
            'parent_category_id' => $parent->id, 'image' => $this->pngUpload(),
        ])->assertRedirect(route('categories.index'))->assertSessionHas('add-success');

        $this->assertDatabaseHas('categories', ['parent_category_id' => $parent->id, 'name' => json_encode(['en' => 'Shirts'])]);
    }

    public function test_child_form_and_show_keep_the_nested_routes(): void
    {
        $parent = $this->category();
        $child = $this->category(['parent_category_id' => $parent->id]);
        $this->actingAs($this->actingAsAdmin(['view_category']), 'admin')->get(route('categories.child.create', $parent->id))
            ->assertOk()
            ->assertInertia(fn (Assert $page) => $page
                ->component('Dashboard/Categories/Create')
                ->where('parent_category_id', $parent->id));
        $this->get(route('categories.show', $parent->id))->assertOk()
            ->assertInertia(fn (Assert $page) => $page
                ->component('Dashboard/Categories/Show')
                ->where('category.id', $parent->id)
                ->has('children', 1)
                ->where('children.0.id', $child->id));
    }

    public function test_category_relations_use_the_parent_category_id_column(): void
    {
        $parent = $this->category();
        $child = $this->category(['parent_category_id' => $parent->id]);

        $this->assertTrue($child->parentCategory->is($parent));
        $this->assertTrue($parent->childCategories->contains($child));
    }

    public function test_edit_shows_languages_and_active_categories(): void
    {
        $category = $this->category();
        $inactive = $this->category(['status' => 0]);
        $this->actingAs($this->actingAsAdmin(['edit_category']), 'admin')->get(route('categories.edit', $category->id))
            ->assertOk()
            ->assertInertia(fn (Assert $page) => $page
                ->component('Dashboard/Categories/Edit')
                ->has('languages')
                ->has('categories')
                ->where('category.id', $category->id));
    }

    public function test_update_preserves_english_image_and_parent_when_not_replaced(): void
    {
        $parent = $this->category();
        $category = $this->category(['parent_category_id' => $parent->id]);
        $this->actingAs($this->actingAsAdmin(['edit_category']), 'admin')->put(route('categories.update', $category->id), $this->updateData())
            ->assertRedirect(route('categories.index'))->assertSessionHas('edit-success');

        $category->refresh();
        $this->assertSame('Clothes', $category->getTranslation('name', 'en'));
        $this->assertSame('\u0627\u0644\u0645\u0644\u0627\u0628\u0633', $category->getTranslation('name', 'ar'));
        $this->assertSame('default.png', $category->image);
        $this->assertSame($parent->id, $category->parent_category_id);
    }

    public function test_update_can_clear_the_parent_category(): void
    {
        $parent = $this->category();
        $category = $this->category(['parent_category_id' => $parent->id]);

        $this->actingAs($this->actingAsAdmin(['edit_category']), 'admin')
            ->put(route('categories.update', $category->id), $this->updateData(['parent_category_id' => null]))
            ->assertRedirect(route('categories.index'))->assertSessionHas('edit-success');

        $this->assertNull($category->refresh()->parent_category_id);
    }

    public function test_disabling_cascades_but_enabling_does_not_enable_descendants(): void
    {
        $root = $this->category();
        $child = $this->category(['parent_category_id' => $root->id]);
        $grandchild = $this->category(['parent_category_id' => $child->id]);
        $this->actingAs($this->actingAsAdmin(['edit_category']), 'admin')->put(route('categories.update', $root->id), $this->updateData(['status' => 0]))
            ->assertRedirect()->assertSessionHas('edit-success');

        $this->assertDatabaseHas('categories', ['id' => $grandchild->id, 'status' => 0]);
        $this->put(route('categories.update', $root->id), $this->updateData())->assertRedirect();
        $this->assertDatabaseHas('categories', ['id' => $root->id, 'status' => 1]);
        $this->assertDatabaseHas('categories', ['id' => $child->id, 'status' => 0]);
        $this->assertDatabaseHas('categories', ['id' => $grandchild->id, 'status' => 0]);
    }

    public function test_destroy_deletes_unused_category_and_image(): void
    {
        $category = $this->imageCategory();
        $this->actingAs($this->actingAsAdmin(['delete_category']), 'admin')->delete(route('categories.destroy', $category->id))
            ->assertRedirect(route('categories.index'))->assertSessionHas('delete-success');

        $this->assertModelMissing($category);
        $this->assertFileDoesNotExist('img/categories/existing.png');
    }

    public function test_destroy_preserves_category_with_children(): void
    {
        $parent = $this->imageCategory();
        $this->category(['parent_category_id' => $parent->id]);
        $this->actingAs($this->actingAsAdmin(['delete_category']), 'admin')->delete(route('categories.destroy', $parent->id))
            ->assertRedirect(route('categories.index'))->assertSessionHas('delete-failed');

        $this->assertModelExists($parent);
        $this->assertFileExists('img/categories/existing.png');
    }

    public function test_destroy_preserves_category_with_products(): void
    {
        $category = $this->category();
        Product::create([
            'name' => 'Shirt', 'description_en' => 'Shirt', 'description_ar' => 'Shirt', 'sku' => 'SHIRT',
            'unit_id' => Unit::create(['name' => 'Piece'])->id, 'category_id' => $category->id,
        ]);
        $this->actingAs($this->actingAsAdmin(['delete_category']), 'admin')->delete(route('categories.destroy', $category->id))
            ->assertRedirect(route('categories.index'))->assertSessionHas('delete-failed');

        $this->assertModelExists($category);
    }

    public function test_ajax_preserves_category_name_key(): void
    {
        $category = $this->category(['name' => ['en' => 'Clothes', 'ar' => '\u0627\u0644\u0645\u0644\u0627\u0628\u0633']]);
        $arabic = Language::where('code', 'ar')->firstOrFail();
        $this->actingAs($this->actingAsAdmin([]), 'admin')->get("admin/category-languages/{$arabic->id}/{$category->id}")
            ->assertOk()->assertExactJson(['category_name' => '\u0627\u0644\u0645\u0644\u0627\u0628\u0633']);
    }

    public function test_child_write_failure_rolls_back_parent_and_image_replacement(): void
    {
        $root = $this->imageCategory();
        $child = $this->category(['parent_category_id' => $root->id]);
        Category::updating(function (Category $category) use ($child) {
            if ($category->id === $child->id) {
                throw new RuntimeException('Simulated child update failure');
            }
        });
        $this->actingAs($this->actingAsAdmin(['edit_category']), 'admin')->put(route('categories.update', $root->id), $this->updateData([
            'status' => 0, 'image' => $this->pngUpload(),
        ]))->assertServerError();

        $this->assertDatabaseHas('categories', ['id' => $root->id, 'status' => 1, 'image' => 'existing.png']);
        $this->assertFileExists('img/categories/existing.png');
        $this->assertSame(['img/categories/existing.png'], glob('img/categories/*'));
    }

    public function test_update_validates_fields_before_writing(): void
    {
        $category = $this->category();
        $this->actingAs($this->actingAsAdmin(['edit_category']), 'admin')->putJson(route('categories.update', $category->id), [])
            ->assertUnprocessable()->assertJsonValidationErrors(['name', 'language_id', 'status']);

        $this->assertSame('Clothes', $category->refresh()->getTranslation('name', 'en'));
    }

    public function test_store_without_image_uses_the_default_image(): void
    {
        $this->actingAs($this->actingAsAdmin(['add_category']), 'admin')->post(route('categories.store'), [
            'name' => 'Clothes', 'display_order' => 1, 'color_code' => '#0000ff', 'status' => 1,
        ])->assertRedirect(route('categories.index'))->assertSessionHas('add-success');

        $this->assertSame('default.png', Category::firstOrFail()->image);
    }

    public function test_destroy_keeps_the_shared_default_image(): void
    {
        mkdir('img/categories', 0777, true);
        file_put_contents('img/categories/default.png', 'default');
        $category = $this->category();

        $this->actingAs($this->actingAsAdmin(['delete_category']), 'admin')->delete(route('categories.destroy', $category->id))
            ->assertRedirect(route('categories.index'))->assertSessionHas('delete-success');

        $this->assertModelMissing($category);
        $this->assertFileExists('img/categories/default.png');
    }

    public function test_replacing_the_default_image_keeps_the_shared_file(): void
    {
        mkdir('img/categories', 0777, true);
        file_put_contents('img/categories/default.png', 'default');
        $category = $this->category();

        $this->actingAs($this->actingAsAdmin(['edit_category']), 'admin')
            ->put(route('categories.update', $category->id), $this->updateData(['image' => $this->pngUpload()]))
            ->assertRedirect(route('categories.index'))->assertSessionHas('edit-success');

        $this->assertNotSame('default.png', $category->refresh()->image);
        $this->assertFileExists('img/categories/default.png');
    }

    public function test_store_validates_the_posted_parent_category_id(): void
    {
        $this->actingAs($this->actingAsAdmin(['add_category']), 'admin')->postJson(route('categories.store'), [
            'name' => 'Clothes', 'display_order' => 1, 'color_code' => '#0000ff', 'status' => 1,
            'parent_category_id' => 999999999, 'image' => $this->pngUpload(),
        ])->assertUnprocessable()->assertJsonValidationErrors('parent_category_id');

        $this->assertDatabaseCount('categories', 0);
    }

    public static function protectedEndpoints(): array
    {
        return [
            ['get', 'categories.index'],
            ['get', 'categories.create'],
            ['get', 'categories.show'],
            ['get', 'categories.edit'],
            ['post', 'categories.store'],
            ['put', 'categories.update'],
            ['delete', 'categories.destroy'],
        ];
    }

    #[DataProvider('protectedEndpoints')]
    public function test_each_endpoint_denies_an_admin_without_its_permission(string $verb, string $name): void
    {
        $category = $this->category();
        $this->actingAs($this->actingAsAdmin(), 'admin')
            ->{$verb}(route($name, in_array($name, ['categories.show', 'categories.edit', 'categories.update', 'categories.destroy'], true) ? $category->id : []))
            ->assertForbidden();
    }
}
