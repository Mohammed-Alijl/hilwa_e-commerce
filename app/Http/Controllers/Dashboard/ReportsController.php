<?php

namespace App\Http\Controllers\Dashboard;

use App\Http\Requests\Dashboard\SummaryRequest;
use App\Services\ReportService;
use Inertia\Inertia;
use Inertia\Response;

class ReportsController extends Controller
{
    public function __construct(private ReportService $report)
    {
    }

    public function index(SummaryRequest $request): Response
    {
        return Inertia::render('Dashboard/Reports/Index', $this->report->summary($request->validated()));
    }
}
