<?php

namespace App\Http\Controllers\Dashboard;

use App\Http\Requests\CityRequest;
use App\Services\CityService;

class CityController extends Controller
{
    public function __construct(private CityService $cityService)
    {
        $this->middleware('permission:view_city', ['only' => ['index', 'show']]);
        $this->middleware('permission:add_city', ['only' => ['create', 'store']]);
        $this->middleware('permission:edit_city', ['only' => ['edit', 'update']]);
        $this->middleware('permission:delete_city', ['only' => ['destroy']]);
    }

    public function index()
    {
        $cities = $this->cityService->list();
        $states = $this->cityService->listStates();
        $rowNumber = 1;

        return view('dashboard.cities.index', compact('cities', 'rowNumber', 'states'));
    }

    public function store(CityRequest $request)
    {
        $this->cityService->create($request->validated());

        return redirect()->back()->with('add-success', __('success_messages.city.add.success'));
    }

    public function update(CityRequest $request)
    {
        $this->cityService->update((int) $request->id, $request->validated());

        return redirect()->back()->with('edit-success', __('success_messages.city.edit.success'));
    }

    public function getCityZones($id)
    {
        return $this->cityService->zonesForCity((int) $id);
    }
}
