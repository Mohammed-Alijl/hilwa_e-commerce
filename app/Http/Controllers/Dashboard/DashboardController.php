<?php

namespace App\Http\Controllers\Dashboard;

use App\Http\Requests\Dashboard\SummaryRequest;
use App\Services\DashboardService;
use Inertia\Inertia;
use Inertia\Response;

class DashboardController extends Controller
{
    public function __construct(private DashboardService $dashboard)
    {
    }

    public function index(SummaryRequest $request): Response
    {
        return Inertia::render('Dashboard/Index', $this->dashboard->summary($request->validated()));
    }
}
