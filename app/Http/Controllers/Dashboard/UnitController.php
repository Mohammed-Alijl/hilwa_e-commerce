<?php

namespace App\Http\Controllers\Dashboard;

use App\Http\Requests\Unit\IndexRequest;
use App\Http\Requests\Unit\StoreRequest;
use App\Http\Requests\Unit\UpdateRequest;
use App\Services\UnitService;
use Illuminate\Http\RedirectResponse;
use Inertia\Inertia;
use Inertia\Response;

class UnitController extends Controller
{
    public function __construct(private UnitService $unitService)
    {
        $this->middleware('permission:view_unit', ['only' => ['index', 'show']]);
        $this->middleware('permission:add_unit', ['only' => ['create', 'store']]);
        $this->middleware('permission:edit_unit', ['only' => ['edit', 'update']]);
        $this->middleware('permission:delete_unit', ['only' => ['destroy']]);
    }

    public function index(IndexRequest $request): Response
    {
        return Inertia::render('Dashboard/Units/Index', $this->unitService->indexData($request->validated()));
    }

    public function create(): Response
    {
        return Inertia::render('Dashboard/Units/Create', $this->unitService->formData());
    }

    public function store(StoreRequest $request): RedirectResponse
    {
        $this->unitService->create($request->validated());

        return redirect()->back()->with('add-success', __('success_messages.unit.add.success'));
    }

    public function show(string $id): Response
    {
        return Inertia::render('Dashboard/Units/Show', $this->unitService->showData((int) $id));
    }

    public function edit(string $id): Response
    {
        return Inertia::render('Dashboard/Units/Edit', $this->unitService->formData((int) $id));
    }

    public function update(UpdateRequest $request, string $id): RedirectResponse
    {
        $this->unitService->update((int) $id, $request->validated());

        return redirect()->back()->with('edit-success', __('success_messages.unit.edit.success'));
    }

    public function destroy(string $id): RedirectResponse
    {
        if (! $this->unitService->delete((int) $id)) {
            return redirect()->back()->with('delete-failed', __('failed_messages.unit.delete.failed'));
        }

        return redirect()->back()->with('delete-success', __('success_messages.unit.delete.success'));
    }

    public function getUnitLanguages($langId, $unitId)
    {
        $unitTranslation = $this->unitService->languagesForUnit((int) $langId, (int) $unitId);

        if (! $unitTranslation) {
            return json_decode('');
        }

        return response()->json(['unit_name' => $unitTranslation]);
    }
}
