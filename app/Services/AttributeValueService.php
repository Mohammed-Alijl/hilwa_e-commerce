<?php

namespace App\Services;

use App\Interfaces\AttributeValueRepositoryInterface;
use App\Interfaces\ImageServiceInterface;
use App\Models\AttributeValue;
use Illuminate\Support\Facades\Log;
use Throwable;

class AttributeValueService
{
    public function __construct(
        private AttributeValueRepositoryInterface $values,
        private ImageServiceInterface $images,
    ) {
    }

    public function create(array $data): AttributeValue
    {
        $imageName = null;
        try {
            if (isset($data['image_value'])) {
                $imageName = $this->images->save($data['image_value'], 'img/attributes');
            }

            return $this->values->create([
                'name' => $data['name'],
                'attribute_id' => $data['attribute_id'],
                'frontend_type_value' => ! empty($data['color_code_value']) ? $data['color_code_value'] : $imageName,
            ]);
        } catch (Throwable $e) {
            Log::error('Attribute value creation failed', ['error' => $e->getMessage()]);
            $this->discardImage($imageName);
            throw $e;
        }
    }

    public function update(int $id, array $data): AttributeValue
    {
        $imageName = null;
        $persisted = false;
        try {
            $value = $this->values->find($id);
            $oldImage = $value->frontend_type_value;
            if (isset($data['image_value'])) {
                $imageName = $this->images->save($data['image_value'], 'img/attributes');
            }
            $value = $this->values->update($id, [
                'name' => $data['name'],
                'frontend_type_value' => ! empty($data['color_code_value']) ? $data['color_code_value'] : ($imageName ?? $oldImage),
            ]);
            $persisted = true;
            if ($imageName !== null && $oldImage !== null) {
                $this->images->delete('img/attributes/'.$oldImage);
            }

            return $value;
        } catch (Throwable $e) {
            Log::error('Attribute value update failed', ['error' => $e->getMessage(), 'id' => $id]);
            if (! $persisted) {
                $this->discardImage($imageName);
            }
            throw $e;
        }
    }

    public function delete(int $id): bool
    {
        try {
            $value = $this->values->find($id);
            if ($this->values->hasProducts($id)) {
                return false;
            }
            $deleted = $this->values->delete($id);
            if ($deleted && $value->frontend_type_value !== null) {
                $this->images->delete('img/attributes/'.$value->frontend_type_value);
            }

            return $deleted;
        } catch (Throwable $e) {
            Log::error('Attribute value deletion failed', ['error' => $e->getMessage(), 'id' => $id]);
            throw $e;
        }
    }

    private function discardImage(?string $imageName): void
    {
        if ($imageName === null) {
            return;
        }
        try {
            $this->images->delete('img/attributes/'.$imageName);
        } catch (Throwable $e) {
            // Preserve the original write failure if cleanup also fails.
            Log::error('Attribute upload cleanup failed', ['error' => $e->getMessage(), 'image' => $imageName]);
        }
    }
}
