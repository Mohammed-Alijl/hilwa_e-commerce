<?php

namespace App\Http\Controllers\Dashboard;

use App\Http\Requests\User\IndexRequest;
use App\Http\Requests\User\LookupRequest;
use App\Http\Requests\User\StoreRequest;
use App\Http\Requests\User\UpdateRequest;
use App\Services\AdminService;
use Illuminate\Http\RedirectResponse;
use Inertia\Inertia;
use Inertia\Response;

class AdminController extends Controller
{
    public function __construct(private AdminService $adminService)
    {
        $this->middleware('permission:view_user', ['only' => ['index', 'show']]);
        $this->middleware('permission:add_user', ['only' => ['create', 'store']]);
        $this->middleware('permission:edit_user', ['only' => ['edit', 'update']]);
        $this->middleware('permission:delete_user', ['only' => ['destroy']]);
    }

    public function index(IndexRequest $request): Response
    {
        return Inertia::render('Dashboard/Users/Index', $this->adminService->indexData($request->validated()));
    }

    public function create(): Response
    {
        return Inertia::render('Dashboard/Users/Create', $this->adminService->formData());
    }

    public function store(StoreRequest $request): RedirectResponse
    {
        $this->adminService->create($request->validated(), $request->file('pic'));

        return redirect()->route('users.index')->with('add-success', __('success_messages.user.add.success'));
    }

    public function show(int $id): Response
    {
        return Inertia::render('Dashboard/Users/Show', $this->adminService->showData($id));
    }

    public function edit(int $id): Response
    {
        return Inertia::render('Dashboard/Users/Edit', $this->adminService->editData($id));
    }

    public function update(UpdateRequest $request, int $id): RedirectResponse
    {
        $this->adminService->update($id, $request->validated(), $request->file('pic'));

        return redirect()->route('users.index')->with('edit-success', __('success_messages.user.edit.success'));
    }

    public function destroy(int $id): RedirectResponse
    {
        $this->adminService->delete($id);

        return redirect()->route('users.index')->with('delete-success', __('success_messages.user.delete.success'));
    }

    public function checkEmail(LookupRequest $request)
    {
        $exists = $this->adminService->emailExists($request->validated('email') ?? '');

        return response()->json(['exists' => $exists]);
    }

    public function checkMobile(LookupRequest $request)
    {
        $exists = $this->adminService->mobileExists($request->validated('mobile_number') ?? '');

        return response()->json(['exists' => $exists]);
    }

    public function checkCode(LookupRequest $request)
    {
        $exists = $this->adminService->codeExists($request->validated('code') ?? '');

        return response()->json(['exists' => $exists]);
    }
}
