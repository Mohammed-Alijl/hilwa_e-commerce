<?php

namespace App\Http\Controllers\Dashboard;

use App\Http\Requests\Zone\IndexRequest;
use App\Http\Requests\ZoneRequest;
use App\Services\ZoneService;
use Illuminate\Http\RedirectResponse;
use Inertia\Inertia;
use Inertia\Response;

class ZoneController extends Controller
{
    public function __construct(private ZoneService $zone)
    {
        $this->middleware('permission:view_zone', ['only' => ['index', 'show']]);
        $this->middleware('permission:add_zone', ['only' => ['create', 'store']]);
        $this->middleware('permission:edit_zone', ['only' => ['edit', 'update']]);
        $this->middleware('permission:delete_zone', ['only' => ['destroy']]);
    }

    public function index(IndexRequest $request): Response
    {
        return Inertia::render('Dashboard/Zones/Index', $this->zone->indexData($request->validated()));
    }

    public function create(): Response
    {
        return Inertia::render('Dashboard/Zones/Create', $this->zone->formData());
    }

    public function store(ZoneRequest $request): RedirectResponse
    {
        $this->zone->create($request->validated());

        return redirect()->route('zones.index')->with('add-success', __('success_messages.zone.add.success'));
    }

    public function show(int $id): Response
    {
        return Inertia::render('Dashboard/Zones/Show', $this->zone->showData($id));
    }

    public function edit(int $id): Response
    {
        return Inertia::render('Dashboard/Zones/Edit', $this->zone->editData($id));
    }

    public function update(ZoneRequest $request, int $id): RedirectResponse
    {
        $this->zone->update($id, $request->validated());

        return redirect()->route('zones.index')->with('edit-success', __('success_messages.zone.edit.success'));
    }

    public function destroy(int $id): RedirectResponse
    {
        $this->zone->delete($id);

        return redirect()->route('zones.index')->with('delete-success', __('success_messages.zone.delete.success'));
    }
}
