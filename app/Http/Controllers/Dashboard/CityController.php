<?php

namespace App\Http\Controllers\Dashboard;

use App\Http\Requests\City\IndexRequest;
use App\Http\Requests\City\LookupRequest;
use App\Http\Requests\CityRequest;
use App\Services\CityService;
use Illuminate\Http\JsonResponse;
use Illuminate\Http\RedirectResponse;
use Inertia\Inertia;
use Inertia\Response;

class CityController extends Controller
{
    public function __construct(private CityService $city)
    {
        $this->middleware('permission:view_city', ['only' => ['index', 'show']]);
        $this->middleware('permission:add_city', ['only' => ['create', 'store']]);
        $this->middleware('permission:edit_city', ['only' => ['edit', 'update']]);
        $this->middleware('permission:delete_city', ['only' => ['destroy']]);
    }

    public function index(IndexRequest $request): Response
    {
        return Inertia::render('Dashboard/Cities/Index', $this->city->indexData($request->validated()));
    }

    public function lookup(LookupRequest $request): JsonResponse
    {
        return response()->json($this->city->lookup((string) ($request->validated('search') ?? '')));
    }

    public function create(): Response
    {
        return Inertia::render('Dashboard/Cities/Create', $this->city->formData());
    }

    public function store(CityRequest $request): RedirectResponse
    {
        $this->city->create($request->validated());

        return redirect()->route('cities.index')->with('add-success', __('success_messages.city.add.success'));
    }

    public function show(int $id): Response
    {
        return Inertia::render('Dashboard/Cities/Show', $this->city->showData($id));
    }

    public function edit(int $id): Response
    {
        return Inertia::render('Dashboard/Cities/Edit', $this->city->editData($id));
    }

    public function update(CityRequest $request, int $id): RedirectResponse
    {
        $this->city->update($id, $request->validated());

        return redirect()->route('cities.index')->with('edit-success', __('success_messages.city.edit.success'));
    }

    public function destroy(int $id): RedirectResponse
    {
        $this->city->delete($id);

        return redirect()->route('cities.index')->with('delete-success', __('success_messages.city.delete.success'));
    }

    public function getCityZones(int $id)
    {
        return $this->city->zonesForCity($id);
    }
}
