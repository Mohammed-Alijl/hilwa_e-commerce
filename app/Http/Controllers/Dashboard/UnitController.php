<?php

namespace App\Http\Controllers\Dashboard;

use App\Http\Requests\Unit\StoreRequest;
use App\Http\Requests\Unit\UpdateRequest;
use App\Services\UnitService;

class UnitController extends Controller
{
    public function __construct(private UnitService $unitService)
    {
        $this->middleware('permission:view_unit', ['only' => ['index', 'show']]);
        $this->middleware('permission:add_unit', ['only' => ['create', 'store']]);
        $this->middleware('permission:edit_unit', ['only' => ['edit', 'update']]);
        $this->middleware('permission:delete_unit', ['only' => ['destroy']]);
    }

    /**
     * Display a listing of the resource.
     */
    public function index()
    {
        $rowNumber = 1;
        $units = $this->unitService->list();
        $languages = $this->unitService->listLanguages();

        return view('dashboard.units.index', compact('rowNumber', 'units', 'languages'));
    }

    /**
     * Show the form for creating a new resource.
     */
    public function create()
    {
        //
    }

    /**
     * Store a newly created resource in storage.
     */
    public function store(StoreRequest $request)
    {
        $this->unitService->create($request->validated());

        return redirect()->back()->with('add-success', __('success_messages.unit.add.success'));
    }

    /**
     * Display the specified resource.
     */
    public function show(string $id)
    {
        //
    }

    /**
     * Show the form for editing the specified resource.
     */
    public function edit(string $id)
    {
        //
    }

    /**
     * Update the specified resource in storage.
     */
    public function update(UpdateRequest $request, string $id)
    {
        $this->unitService->update((int) $id, $request->validated());

        return redirect()->back()->with('edit-success', __('success_messages.unit.edit.success'));
    }

    /**
     * Remove the specified resource from storage.
     */
    public function destroy(string $id)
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
