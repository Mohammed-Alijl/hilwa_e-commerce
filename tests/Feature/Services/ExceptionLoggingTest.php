<?php

namespace Tests\Feature\Services;

use App\Interfaces\CityRepositoryInterface;
use App\Interfaces\StateRepositoryInterface;
use App\Interfaces\UnitRepositoryInterface;
use App\Interfaces\ZoneRepositoryInterface;
use App\Services\CityService;
use App\Services\StateService;
use App\Services\UnitService;
use App\Services\ZoneService;
use Illuminate\Foundation\Testing\RefreshDatabase;
use Illuminate\Support\Facades\Log;
use Mockery;
use PHPUnit\Framework\Attributes\DataProvider;
use RuntimeException;
use Tests\TestCase;

class ExceptionLoggingTest extends TestCase
{
    use RefreshDatabase;

    public static function services(): array
    {
        return [
            'city' => [CityService::class, CityRepositoryInterface::class, 'list', []],
            'state' => [StateService::class, StateRepositoryInterface::class, 'find', [1]],
            'unit' => [UnitService::class, UnitRepositoryInterface::class, 'list', []],
            'zone' => [ZoneService::class, ZoneRepositoryInterface::class, 'list', []],
        ];
    }

    #[DataProvider('services')]
    public function test_service_logs_and_rethrows_repository_failures(
        string $service,
        string $repository,
        string $method,
        array $args,
    ): void {
        $mock = Mockery::mock($repository);
        $mock->shouldReceive($method)->once()->andThrow(new RuntimeException('db down'));
        $this->app->instance($repository, $mock);

        Log::shouldReceive('error')->once();

        try {
            $this->app->make($service)->{$method}(...$args);
            $this->fail('Expected the repository failure to be rethrown');
        } catch (RuntimeException $e) {
            $this->assertSame('db down', $e->getMessage());
        }
    }
}
