<?php

namespace App\Services;

use App\Interfaces\DashboardRepositoryInterface;
use Carbon\CarbonImmutable;
use Illuminate\Support\Facades\Log;
use Throwable;

class DashboardService
{
    private const BUSINESS_TIMEZONE = 'Asia/Riyadh';

    public function __construct(private DashboardRepositoryInterface $dashboard)
    {
    }

    public function summary(array $filters): array
    {
        try {
            $range = $filters['range'] ?? 'today';
            [$from, $to, $fromDate, $toDate] = $this->dateBounds($range, $filters);

            return [
                'filters' => ['range' => $range, 'from' => $fromDate, 'to' => $toDate],
                'kpis' => $this->dashboard->kpis($from, $to),
                'revenueSeries' => $this->dashboard->revenueSeries($from, $to, $range),
                'statusCounts' => $this->dashboard->statusCounts($from, $to),
                'latestOrders' => $this->dashboard->latestOrders($from, $to),
                'lowStock' => $this->dashboard->lowStockProducts(),
                'topSelling' => $this->dashboard->topSellingProducts($from, $to),
                'alerts' => $this->dashboard->alerts($from, $to),
                'driverSnapshot' => $this->dashboard->driverSnapshot(),
                'cashOnHand' => $this->dashboard->cashOnHand(),
                'lastUpdatedAt' => CarbonImmutable::now(config('app.timezone'))->toIso8601String(),
            ];
        } catch (Throwable $e) {
            Log::error('Dashboard summary failed', [
                'error' => $e->getMessage(),
                'filters' => $filters,
            ]);
            throw $e;
        }
    }

    /** @return array{0: CarbonImmutable, 1: CarbonImmutable, 2: string, 3: string} */
    private function dateBounds(string $range, array $filters): array
    {
        $today = CarbonImmutable::now(self::BUSINESS_TIMEZONE)->startOfDay();
        [$fromDate, $toDate] = match ($range) {
            '7d' => [$today->subDays(6), $today],
            '30d' => [$today->subDays(29), $today],
            'custom' => [
                CarbonImmutable::parse($filters['from'], self::BUSINESS_TIMEZONE)->startOfDay(),
                CarbonImmutable::parse($filters['to'], self::BUSINESS_TIMEZONE)->startOfDay(),
            ],
            default => [$today, $today],
        };
        $from = $fromDate->startOfDay()->setTimezone(config('app.timezone'));
        $to = $toDate->endOfDay()->setTimezone(config('app.timezone'));

        return [$from, $to, $fromDate->toDateString(), $toDate->toDateString()];
    }
}
