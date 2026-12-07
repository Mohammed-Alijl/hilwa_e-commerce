<?php

namespace App\Http\Controllers\Dashboard;

use App\Http\Requests\ReturnRequest\IndexRequest;
use App\Http\Requests\ReturnRequest\StoreRequest;
use App\Http\Requests\ReturnRequest\UpdateRequest;
use App\Services\ReturnRequestService;
use Illuminate\Support\Facades\Redirect;
use Inertia\Inertia;
use Inertia\Response;

class ReturnRequestController extends Controller
{
    public function __construct(private ReturnRequestService $returnRequest)
    {
        $this->middleware('permission:view_return', ['only' => ['index', 'show']]);
        $this->middleware('permission:add_return', ['only' => ['create', 'store']]);
        $this->middleware('permission:edit_return', ['only' => ['edit', 'update']]);
        $this->middleware('permission:delete_return', ['only' => ['destroy']]);
    }

    public function index(IndexRequest $request): Response
    {
        return Inertia::render('Dashboard/ReturnRequests/Index', $this->returnRequest->indexData($request->validated()));
    }

    public function create(): Response
    {
        return Inertia::render('Dashboard/ReturnRequests/Create', $this->returnRequest->formData());
    }

    public function store(StoreRequest $request)
    {
        $this->returnRequest->create($request->validated());

        return Redirect::route('return-requests.index')->with('add-success', __('success_messages.return-request.add.success'));
    }

    public function show(int $id): Response
    {
        return Inertia::render('Dashboard/ReturnRequests/Show', $this->returnRequest->showData($id));
    }

    public function edit(int $id): Response
    {
        return Inertia::render('Dashboard/ReturnRequests/Edit', array_merge(
            $this->returnRequest->showData($id),
            $this->returnRequest->formData()
        ));
    }

    public function update(UpdateRequest $request, int $id)
    {
        $this->returnRequest->update($id, $request->validated());

        return Redirect::route('return-requests.index')->with('edit-success', __('success_messages.return-request.edit.success'));
    }

    public function destroy(int $id)
    {
        $this->returnRequest->destroy($id);

        return Redirect::route('return-requests.index')->with('delete-success', __('success_messages.return-request.delete.success'));
    }
}
