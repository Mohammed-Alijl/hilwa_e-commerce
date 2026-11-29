<?php

namespace Tests;

use Database\Seeders\TestFixtureSeeder;
use Illuminate\Foundation\Testing\TestCase as BaseTestCase;

abstract class TestCase extends BaseTestCase
{
    use CreatesApplication;

    protected function setUp(): void
    {
        parent::setUp();
        // The app assumes its seeded reference data and permissions exist —
        // see TestFixtureSeeder. Demo rows are seeded only by tests that need them.
        $this->seed(TestFixtureSeeder::class);
    }
}
