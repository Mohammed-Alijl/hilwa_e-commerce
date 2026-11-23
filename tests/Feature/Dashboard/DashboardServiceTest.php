<?php

namespace Tests\Feature\Dashboard;

use App\Http\Requests\Dashboard\SummaryRequest;
use App\Interfaces\DashboardRepositoryInterface;
use App\Services\DashboardService;
use Carbon\CarbonImmutable;
use Illuminate\Support\Facades\Log;
use Illuminate\Support\Facades\Validator;
use Mockery;
use Tests\TestCase;

class DashboardServiceTest extends TestCase
{
    protected function tearDown(): void
    {
        CarbonImmutable::setTestNow();
        parent::tearDown();
    }

    public function test_today_uses_riyadh_day_boundaries_converted_to_app_timezone_near_midnight(): void
    {
        config(['app.timezone' => 'UTC']);
        CarbonImmutable::setTestNow('2026-11-22 23:59:00 Asia/Riyadh');
        $repository = Mockery::mock(DashboardRepositoryInterface::class);
        $repository->shouldReceive('kpis')->once()->withArgs(fn ($from, $to) => $from->toDateTimeString() === '2026-11-21 21:00:00'
            && $to->toDateTimeString() === '2026-11-22 20:59:59'
        )->andReturn([]);
        $this->allowEmptyDashboardSections($repository);

        $summary = (new DashboardService($repository))->summary(['range' => 'today']);

        $this->assertSame('2026-11-22', $summary['filters']['from']);
        $this->assertSame('2026-11-22', $summary['filters']['to']);
    }

    public function test_range_and_custom_dates_are_inclusive_riyadh_calendar_days(): void
    {
        config(['app.timezone' => 'UTC']);
        CarbonImmutable::setTestNow('2026-11-22 00:01:00 Asia/Riyadh');

        foreach ([
            ['range' => '7d', 'from' => '2026-11-16', 'to' => '2026-11-22'],
            ['range' => '30d', 'from' => '2026-10-24', 'to' => '2026-11-22'],
            ['range' => 'custom', 'from' => '2026-11-10', 'to' => '2026-11-12'],
        ] as $filters) {
            $repository = Mockery::mock(DashboardRepositoryInterface::class);
            $expectedFrom = $filters['from'] === '2026-11-22' ? '2026-11-21 21:00:00' : CarbonImmutable::parse($filters['from'].' 00:00:00', 'Asia/Riyadh')->setTimezone('UTC')->toDateTimeString();
            $expectedTo = CarbonImmutable::parse($filters['to'].' 23:59:59', 'Asia/Riyadh')->setTimezone('UTC')->toDateTimeString();
            $repository->shouldReceive('kpis')->once()->withArgs(fn ($from, $to) => $from->toDateTimeString() === $expectedFrom && $to->toDateTimeString() === $expectedTo
            )->andReturn([]);
            $this->allowEmptyDashboardSections($repository);

            $summary = (new DashboardService($repository))->summary($filters);
            $this->assertSame($filters['from'], $summary['filters']['from']);
            $this->assertSame($filters['to'], $summary['filters']['to']);
        }
    }

    public function test_summary_returns_the_stable_dashboard_prop_contract(): void
    {
        $repository = Mockery::mock(DashboardRepositoryInterface::class);
        $repository->shouldReceive('kpis')->andReturn([]);
        $this->allowEmptyDashboardSections($repository);

        $summary = (new DashboardService($repository))->summary([]);

        $this->assertSame([
            'filters', 'kpis', 'revenueSeries', 'statusCounts', 'latestOrders', 'lowStock',
            'topSelling', 'alerts', 'driverSnapshot', 'cashOnHand', 'lastUpdatedAt',
        ], array_keys($summary));
        $this->assertSame('today', $summary['filters']['range']);
    }

    public function test_summary_logs_repository_errors_and_rethrows_them(): void
    {
        $repository = Mockery::mock(DashboardRepositoryInterface::class);
        $repository->shouldReceive('kpis')->once()->andThrow(new \RuntimeException('query failed'));
        Log::shouldReceive('error')->once()->with('Dashboard summary failed', Mockery::type('array'));

        $this->expectException(\RuntimeException::class);
        (new DashboardService($repository))->summary(['range' => 'today']);
    }

    public function test_summary_request_rejects_invalid_ranges_and_custom_date_pairs(): void
    {
        foreach ([
            ['range' => 'year'],
            ['range' => 'custom', 'from' => '2026-11-15'],
            ['range' => 'custom', 'from' => '2026-11-18', 'to' => '2026-11-17'],
            ['range' => 'custom', 'from' => 'not-a-date', 'to' => '2026-11-17'],
        ] as $input) {
            $request = SummaryRequest::create('/', 'GET', $input);
            $validator = Validator::make($input, $request->rules());
            $this->assertTrue($validator->fails());
        }
    }

    private function allowEmptyDashboardSections(DashboardRepositoryInterface $repository): void
    {
        $repository->shouldReceive('revenueSeries')->andReturn([]);
        $repository->shouldReceive('statusCounts')->andReturn([]);
        $repository->shouldReceive('latestOrders')->andReturn([]);
        $repository->shouldReceive('lowStockProducts')->andReturn([]);
        $repository->shouldReceive('topSellingProducts')->andReturn([]);
        $repository->shouldReceive('alerts')->andReturn([]);
        $repository->shouldReceive('driverSnapshot')->andReturn([]);
        $repository->shouldReceive('cashOnHand')->andReturn([]);
    }
}
