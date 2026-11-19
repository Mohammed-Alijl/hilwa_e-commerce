<?php

namespace Tests;

use Database\Seeders\DatabaseSeeder;
use Illuminate\Foundation\Testing\TestCase as BaseTestCase;

abstract class TestCase extends BaseTestCase
{
    use CreatesApplication;

    protected function setUp(): void
    {
        parent::setUp();
        // The app assumes its seeded baseline data (languages, days, address
        // types, permissions) exists — see DatabaseSeeder.
        $this->seed(DatabaseSeeder::class);
    }
}
