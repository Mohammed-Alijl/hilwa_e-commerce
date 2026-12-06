<?php

namespace App\Http\Controllers\Dashboard;

use App\Http\Requests\Timeslot\IndexRequest;
use App\Http\Requests\Timeslot\StoreRequest;
use App\Http\Requests\Timeslot\UpdateRequest;
use App\Services\TimeslotService;
use Illuminate\Http\RedirectResponse;
use Inertia\Inertia;
use Inertia\Response;

class TimeslotController extends Controller
{
    public function __construct(private TimeslotService $timeslotService)
    {
        $this->middleware('permission:view_timeslot', ['only' => ['index', 'show']]);
        $this->middleware('permission:add_timeslot', ['only' => ['create', 'store']]);
        $this->middleware('permission:edit_timeslot', ['only' => ['edit', 'update']]);
        $this->middleware('permission:delete_timeslot', ['only' => ['destroy']]);
    }

    public function index(IndexRequest $request): Response
    {
        return Inertia::render('Dashboard/Timeslots/Index', $this->timeslotService->indexData($request->validated()));
    }

    public function create(): Response
    {
        return Inertia::render('Dashboard/Timeslots/Create', $this->timeslotService->formData());
    }

    public function store(StoreRequest $request): RedirectResponse
    {
        $this->timeslotService->create($request->validated());

        return redirect()->route('timeslots.index')->with('add-success', __('success_messages.timeslot.add.success'));
    }

    public function show(int $timeslot): Response
    {
        return Inertia::render('Dashboard/Timeslots/Show', $this->timeslotService->showData($timeslot));
    }

    public function edit(int $timeslot): Response
    {
        return Inertia::render('Dashboard/Timeslots/Edit', $this->timeslotService->editData($timeslot));
    }

    public function update(UpdateRequest $request, int $timeslot): RedirectResponse
    {
        $this->timeslotService->update($timeslot, $request->validated());

        return redirect()->route('timeslots.index')->with('edit-success', __('success_messages.timeslot.edit.success'));
    }

    public function destroy(int $timeslot): RedirectResponse
    {
        $this->timeslotService->delete($timeslot);

        return redirect()->route('timeslots.index')->with('delete-success', __('success_messages.timeslot.delete.success'));
    }
}
