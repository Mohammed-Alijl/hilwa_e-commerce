<?php

namespace App\Interfaces;

use Carbon\CarbonImmutable;

interface ReportRepositoryInterface
{
    public function salesSummary(CarbonImmutable $from, CarbonImmutable $to): array;

    public function revenueByPeriod(CarbonImmutable $from, CarbonImmutable $to, string $range): array;

    public function orderStatusBreakdown(CarbonImmutable $from, CarbonImmutable $to): array;

    public function topSellingProducts(CarbonImmutable $from, CarbonImmutable $to): array;

    public function driverPerformance(CarbonImmutable $from, CarbonImmutable $to): array;

    public function financialSummary(CarbonImmutable $from, CarbonImmutable $to): array;

    public function recentOrders(CarbonImmutable $from, CarbonImmutable $to): array;
}
