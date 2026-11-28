<?php

namespace App\Http\Controllers\Dashboard;

use App\Http\Requests\Timeslot\StoreRequest;
use App\Http\Requests\Timeslot\UpdateRequest;
use App\Services\TimeslotService;

class TimeslotController extends Controller
{
    public function __construct(private TimeslotService $timeslotService)
    {
        $this->middleware('permission:view_timeslot', ['only' => ['index', 'show']]);
        $this->middleware('permission:add_timeslot', ['only' => ['create', 'store']]);
        $this->middleware('permission:edit_timeslot', ['only' => ['edit', 'update']]);
        $this->middleware('permission:delete_timeslot', ['only' => ['destroy']]);
    }

    /**
     * Display a listing of the resource.
     */
    public function index()
    {
        $days = $this->timeslotService->days();
        $rowNumber = 1;

        return view('dashboard.timeslots.index', compact('days', 'rowNumber'));
    }

    /**
     * Show the form for creating a new resource.
     */
    public function create()
    {
        $days = $this->timeslotService->days();

        return view('dashboard.timeslots.create', compact('days'));
    }

    /**
     * Store a newly created resource in storage.
     */
    public function store(StoreRequest $request)
    {
        $this->timeslotService->create($request->validated());

        return redirect()->route('timeslots.index')->with('add-success', __('success_messages.timeslot.add.success'));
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
        return view('dashboard.timeslots.edit', $this->timeslotService->editData((int) $id));
    }

    /**
     * Update the specified resource in storage.
     */
    public function update(UpdateRequest $request, string $id)
    {
        $this->timeslotService->update($request->validated());

        return redirect()->route('timeslots.index')->with('edit-success', __('success_messages.timeslot.edit.success'));
    }

    /**
     * Remove the specified resource from storage.
     */
    public function destroy(string $id)
    {
        //
    }
}
