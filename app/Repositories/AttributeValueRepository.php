<?php

namespace App\Repositories;

use App\Interfaces\AttributeValueRepositoryInterface;
use App\Models\AttributeValue;

class AttributeValueRepository implements AttributeValueRepositoryInterface
{
    public function find(int $id): AttributeValue
    {
        return AttributeValue::findOrFail($id);
    }

    public function create(array $data): AttributeValue
    {
        return AttributeValue::create($data);
    }

    public function update(int $id, array $data): AttributeValue
    {
        $value = $this->find($id);
        $value->update($data);

        return $value;
    }

    public function delete(int $id): bool
    {
        return (bool) $this->find($id)->delete();
    }

    public function hasProducts(int $id): bool
    {
        return $this->find($id)->products()->exists();
    }
}
