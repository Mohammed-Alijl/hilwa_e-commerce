<?php

namespace App\Http\Controllers\Dashboard;

use App\Http\Requests\ZoneRequest;
use App\Services\ZoneService;

class ZoneController extends Controller
{
    public function __construct(private ZoneService $zoneService)
    {
        $this->middleware('permission:view_zone', ['only' => ['index', 'show']]);
        $this->middleware('permission:add_zone', ['only' => ['create', 'store']]);
        $this->middleware('permission:edit_zone', ['only' => ['edit', 'update']]);
        $this->middleware('permission:delete_zone', ['only' => ['destroy']]);
    }

    /**
     * Display a listing of the resource.
     */
    public function index()
    {
        $zones = $this->zoneService->list();
        $rowNumber = 1;

        return view('dashboard.zones.index', compact('zones', 'rowNumber'));
    }

    /**
     * Show the form for creating a new resource.
     */
    public function create()
    {
        $stores = $this->zoneService->listActiveStores();
        $states = $this->zoneService->listStates();

        return view('dashboard.zones.create', compact('stores', 'states'));
    }

    /**
     * Store a newly created resource in storage.
     */
    public function store(ZoneRequest $request)
    {
        $this->zoneService->create($request->validated());

        return redirect()->route('zones.index')->with('add-success', __('success_messages.zone.add.success'));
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
        $zone = $this->zoneService->find((int) $id);
        $stores = $this->zoneService->listActiveStores();
        $states = $this->zoneService->listStates();
        $postal_codes = implode(',', $zone->postal_codes);

        return view('dashboard.zones.edit', compact('zone', 'stores', 'states', 'postal_codes'));
    }

    /**
     * Update the specified resource in storage.
     */
    public function update(ZoneRequest $request, string $id)
    {
        $this->zoneService->update((int) $id, $request->validated());

        return redirect()->route('zones.index')->with('edit-success', __('success_messages.zone.edit.success'));
    }

    /**
     * Remove the specified resource from storage.
     */
    public function destroy(string $id)
    {
        $this->zoneService->delete((int) $id);

        return redirect()->back()->with('delete-success', __('success_messages.zone.delete.success'));
    }
}
