<?php

namespace App\Interfaces;

use App\Models\AttributeValue;

interface AttributeValueRepositoryInterface
{
    /** Find a value or fail. */
    public function find(int $id): AttributeValue;

    /** Persist a prepared value. */
    public function create(array $data): AttributeValue;

    /** Update a value or fail. */
    public function update(int $id, array $data): AttributeValue;

    /** Delete a value or fail. */
    public function delete(int $id): bool;

    /** Whether products use this value. */
    public function hasProducts(int $id): bool;
}
