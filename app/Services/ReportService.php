<?php

namespace App\Services;

use App\Interfaces\ReportRepositoryInterface;
use Carbon\CarbonImmutable;
use Illuminate\Support\Facades\Log;
use Throwable;

class ReportService
{
    public function __construct(private ReportRepositoryInterface $report)
    {
    }

    public function summary(array $filters): array
    {
        try {
            $range = $filters['range'] ?? 'today';
            [$from, $to] = $this->dateBounds($range, $filters);

            return [
                'filters' => ['range' => $range],
                'salesSummary' => $this->report->salesSummary($from, $to),
                'revenueByPeriod' => $this->report->revenueByPeriod($from, $to, $range),
                'orderStatusBreakdown' => $this->report->orderStatusBreakdown($from, $to),
                'topSellingProducts' => $this->report->topSellingProducts($from, $to),
                'driverPerformance' => $this->report->driverPerformance($from, $to),
                'financialSummary' => $this->report->financialSummary($from, $to),
                'recentOrders' => $this->report->recentOrders($from, $to),
                'lastUpdatedAt' => CarbonImmutable::now(config('app.timezone'))->toIso8601String(),
            ];
        } catch (Throwable $e) {
            Log::error('Report summary failed', [
                'error' => $e->getMessage(),
                'filters' => $filters,
            ]);
            throw $e;
        }
    }

    private function dateBounds(string $range, array $filters): array
    {
        $today = CarbonImmutable::now('Asia/Riyadh')->startOfDay();

        [$fromDate, $toDate] = match ($range) {
            '7d' => [$today->subDays(6), $today],
            '30d' => [$today->subDays(29), $today],
            'custom' => [
                CarbonImmutable::parse($filters['from'], 'Asia/Riyadh')->startOfDay(),
                CarbonImmutable::parse($filters['to'], 'Asia/Riyadh')->startOfDay(),
            ],
            default => [$today, $today],
        };

        return [
            $fromDate->startOfDay()->setTimezone(config('app.timezone')),
            $toDate->endOfDay()->setTimezone(config('app.timezone')),
        ];
    }
}
