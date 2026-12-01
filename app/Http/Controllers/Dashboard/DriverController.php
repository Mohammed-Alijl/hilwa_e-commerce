<?php

namespace App\Http\Controllers\Dashboard;

use App\Http\Requests\Driver\IndexRequest;
use App\Http\Requests\Driver\StoreRequest;
use App\Http\Requests\Driver\UpdateRequest;
use App\Services\DriverService;
use Illuminate\Http\RedirectResponse;
use Inertia\Inertia;
use Inertia\Response;

class DriverController extends Controller
{
    public function __construct(private DriverService $driverService)
    {
        $this->middleware('permission:view_driver', ['only' => ['index', 'show']]);
        $this->middleware('permission:add_driver', ['only' => ['create', 'store']]);
        $this->middleware('permission:edit_driver', ['only' => ['edit', 'update']]);
        $this->middleware('permission:delete_driver', ['only' => ['destroy']]);
    }

    public function index(IndexRequest $request): Response
    {
        return Inertia::render('Dashboard/Drivers/Index', $this->driverService->indexData($request->validated()));
    }

    public function create(): Response
    {
        return Inertia::render('Dashboard/Drivers/Create', $this->driverService->formData());
    }

    public function store(StoreRequest $request): RedirectResponse
    {
        $this->driverService->create($request->validated(), $request->file('pic'));

        return redirect()->route('drivers.index')
            ->with('add-success', __('success_messages.driver.add.success'));
    }

    public function show(string $id): Response
    {
        return Inertia::render('Dashboard/Drivers/Show', $this->driverService->showData((int) $id));
    }

    public function edit(string $id): Response
    {
        return Inertia::render('Dashboard/Drivers/Edit', $this->driverService->formData((int) $id));
    }

    public function update(UpdateRequest $request, string $id): RedirectResponse
    {
        $this->driverService->update((int) $id, $request->validated(), $request->file('pic'));

        return redirect()->route('drivers.index')->with('edit-success', __('success_messages.driver.edit.success'));
    }

    public function destroy(string $id): RedirectResponse
    {
        $this->driverService->delete((int) $id);

        return redirect()->route('drivers.index')->with('delete-success', __('success_messages.driver.delete.success'));
    }
}
