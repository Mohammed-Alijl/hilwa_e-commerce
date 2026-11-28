<?php

namespace App\Interfaces;

use Carbon\CarbonImmutable;

interface DashboardRepositoryInterface
{
    public function kpis(CarbonImmutable $from, CarbonImmutable $to): array;

    public function revenueSeries(CarbonImmutable $from, CarbonImmutable $to, string $range): array;

    public function statusCounts(CarbonImmutable $from, CarbonImmutable $to): array;

    public function latestOrders(CarbonImmutable $from, CarbonImmutable $to): array;

    public function lowStockProducts(): array;

    public function topSellingProducts(CarbonImmutable $from, CarbonImmutable $to): array;

    public function alerts(CarbonImmutable $from, CarbonImmutable $to): array;

    public function driverSnapshot(): array;

    public function cashOnHand(): array;
}
