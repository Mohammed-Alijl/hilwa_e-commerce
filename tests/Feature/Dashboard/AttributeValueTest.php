<?php

namespace Tests\Feature\Dashboard;

use App\Models\Attribute;
use App\Models\AttributeValue;
use App\Models\Category;
use App\Models\Product;
use App\Models\Unit;
use Illuminate\Foundation\Testing\RefreshDatabase;
use RuntimeException;
use Tests\Concerns\ActingAsAdmin;
use Tests\Concerns\IsolatesImageUploads;
use Tests\TestCase;

class AttributeValueTest extends TestCase
{
    use RefreshDatabase, ActingAsAdmin, IsolatesImageUploads;

    private function attribute(): Attribute
    {
        return Attribute::create(['name' => 'Color', 'display_order' => 1, 'frontend_type' => 'image', 'status' => 1]);
    }

    private function imageValue(): AttributeValue
    {
        mkdir('img/attributes', 0777, true);
        $image = $this->pngUpload();
        file_put_contents('img/attributes/existing.png', file_get_contents($image->getPathname()));

        return AttributeValue::create(['attribute_id' => $this->attribute()->id, 'name' => 'Red', 'frontend_type_value' => 'existing.png']);
    }

    public function test_store_creates_color_value_with_back_redirect(): void
    {
        $attribute = $this->attribute();
        $this->actingAs($this->actingAsAdmin([]), 'admin')->from(route('attributes.show', $attribute->id))
            ->post(route('values.store'), ['attribute_id' => $attribute->id, 'name' => 'Red', 'color_code_value' => '#ff0000'])
            ->assertRedirect(route('attributes.show', $attribute->id))->assertSessionHas('add-success');

        $this->assertDatabaseHas('attribute_values', ['attribute_id' => $attribute->id, 'name' => 'Red', 'frontend_type_value' => '#ff0000']);
    }

    public function test_store_uploads_image_to_attributes_path(): void
    {
        $attribute = $this->attribute();
        $this->actingAs($this->actingAsAdmin([]), 'admin')
            ->post(route('values.store'), ['attribute_id' => $attribute->id, 'name' => 'Red', 'image_value' => $this->pngUpload()])
            ->assertRedirect()->assertSessionHas('add-success');

        $name = AttributeValue::firstOrFail()->frontend_type_value;
        $this->assertStringEndsWith('.png', $name);
        $this->assertFileExists('img/attributes/'.$name);
    }

    public function test_update_uses_body_id_and_keeps_attribute_and_image_without_replacement(): void
    {
        $value = $this->imageValue();
        $other = AttributeValue::create(['attribute_id' => $value->attribute_id, 'name' => 'Other']);
        $this->actingAs($this->actingAsAdmin([]), 'admin')
            ->put(route('values.update', $other->id), ['id' => $value->id, 'attribute_id' => $this->attribute()->id, 'name' => 'Renamed'])
            ->assertRedirect()->assertSessionHas('edit-success');

        $this->assertSame('Renamed', $value->refresh()->name);
        $this->assertSame('existing.png', $value->frontend_type_value);
        $this->assertSame('Other', $other->refresh()->name);
        $this->assertFileExists('img/attributes/existing.png');
    }

    public function test_update_replaces_image_and_removes_previous_file(): void
    {
        $value = $this->imageValue();
        $this->actingAs($this->actingAsAdmin([]), 'admin')
            ->put(route('values.update', $value->id), ['id' => $value->id, 'attribute_id' => $value->attribute_id, 'name' => 'New', 'image_value' => $this->pngUpload()])
            ->assertRedirect()->assertSessionHas('edit-success');

        $this->assertFileExists('img/attributes/'.$value->refresh()->frontend_type_value);
        $this->assertFileDoesNotExist('img/attributes/existing.png');
    }

    public function test_destroy_deletes_unused_value_and_file(): void
    {
        $value = $this->imageValue();
        $this->actingAs($this->actingAsAdmin([]), 'admin')
            ->delete(route('values.destroy', $value->id))->assertRedirect()->assertSessionHas('delete-success');

        $this->assertModelMissing($value);
        $this->assertFileDoesNotExist('img/attributes/existing.png');
    }

    public function test_destroy_preserves_value_used_by_product(): void
    {
        $value = $this->imageValue();
        $product = Product::create([
            'name' => 'Shirt', 'description_en' => 'Shirt', 'description_ar' => 'Shirt', 'sku' => 'SHIRT',
            'unit_id' => Unit::create(['name' => 'Piece'])->id, 'category_id' => Category::factory()->create()->id,
        ]);
        $value->products()->attach($product->id);
        $this->actingAs($this->actingAsAdmin([]), 'admin')->delete(route('values.destroy', $value->id))
            ->assertRedirect(route('attributes.index'))->assertSessionHas('delete-failed');

        $this->assertModelExists($value);
        $this->assertFileExists('img/attributes/existing.png');
    }

    public function test_failed_replacement_preserves_old_file_and_removes_new_upload(): void
    {
        $value = $this->imageValue();
        AttributeValue::updating(function () {
            throw new RuntimeException('Simulated value write failure');
        });
        $this->actingAs($this->actingAsAdmin([]), 'admin')
            ->put(route('values.update', $value->id), ['id' => $value->id, 'attribute_id' => $value->attribute_id, 'name' => 'New', 'image_value' => $this->pngUpload()])
            ->assertServerError();

        $this->assertFileExists('img/attributes/existing.png');
        $this->assertSame(['img/attributes/existing.png'], glob('img/attributes/*'));
        $this->assertSame('existing.png', $value->refresh()->frontend_type_value);
    }

    public function test_failed_delete_keeps_original_file(): void
    {
        $value = $this->imageValue();
        AttributeValue::deleting(function () {
            throw new RuntimeException('Simulated value delete failure');
        });
        $this->actingAs($this->actingAsAdmin([]), 'admin')->delete(route('values.destroy', $value->id))->assertServerError();

        $this->assertModelExists($value);
        $this->assertFileExists('img/attributes/existing.png');
    }

    public function test_failed_create_removes_unused_upload(): void
    {
        $attribute = $this->attribute();
        AttributeValue::creating(function () {
            throw new RuntimeException('Simulated value create failure');
        });
        $this->actingAs($this->actingAsAdmin([]), 'admin')
            ->post(route('values.store'), ['attribute_id' => $attribute->id, 'name' => 'Red', 'image_value' => $this->pngUpload()])
            ->assertServerError();

        $this->assertSame([], glob('img/attributes/*'));
        $this->assertDatabaseMissing('attribute_values', ['attribute_id' => $attribute->id]);
    }
}
