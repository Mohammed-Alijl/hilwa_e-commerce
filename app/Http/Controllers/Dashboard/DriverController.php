<?php

namespace App\Http\Controllers\Dashboard;

use App\Http\Requests\Driver\StoreRequest;
use App\Http\Requests\Driver\UpdateRequest;
use App\Services\DriverService;

class DriverController extends Controller
{
    public function __construct(private DriverService $driverService)
    {
        $this->middleware('permission:view_driver', ['only' => ['index', 'show']]);
        $this->middleware('permission:add_driver', ['only' => ['create', 'store']]);
        $this->middleware('permission:edit_driver', ['only' => ['edit', 'update']]);
        $this->middleware('permission:delete_driver', ['only' => ['destroy']]);
    }

    /**
     * Display a listing of the resource.
     */
    public function index()
    {
        return view('dashboard.drivers.index', ['drivers' => $this->driverService->list()]);
    }

    /**
     * Show the form for creating a new resource.
     */
    public function create()
    {
        return view('dashboard.drivers.create', ['states' => $this->driverService->states()]);
    }

    /**
     * Store a newly created resource in storage.
     */
    public function store(StoreRequest $request)
    {
        $this->driverService->create($request->validated(), $request->file('pic'));

        return redirect()->route('drivers.index')
            ->with('add-success', __('success_messages.driver.add.success'));
    }

    /**
     * Display the specified resource.
     */
    public function show(string $id)
    {
        return view('dashboard.drivers.show', ['driver' => $this->driverService->find((int) $id)]);
    }

    /**
     * Show the form for editing the specified resource.
     */
    public function edit(string $id)
    {
        return view('dashboard.drivers.edit', [
            'driver' => $this->driverService->find((int) $id),
            'states' => $this->driverService->states(),
        ]);
    }

    /**
     * Update the specified resource in storage.
     */
    public function update(UpdateRequest $request, string $id)
    {
        $this->driverService->update((int) $id, $request->validated(), $request->file('pic'));

        return redirect()->route('drivers.index')->with('edit-success', __('success_messages.driver.edit.success'));
    }

    /**
     * Remove the specified resource from storage.
     */
    public function destroy(string $id)
    {
        $this->driverService->delete((int) $id);

        return redirect()->route('drivers.index')->with('delete-success', __('success_messages.driver.delete.success'));
    }
}
