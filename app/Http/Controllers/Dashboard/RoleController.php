<?php

namespace App\Http\Controllers\Dashboard;

use App\Http\Requests\Role\IndexRequest;
use App\Http\Requests\RoleRequest;
use App\Services\RoleService;
use Illuminate\Http\RedirectResponse;
use Inertia\Inertia;
use Inertia\Response;

class RoleController extends Controller
{
    public function __construct(private RoleService $role)
    {
        $this->middleware('permission:view_role', ['only' => ['index', 'show']]);
        $this->middleware('permission:add_role', ['only' => ['create', 'store']]);
        $this->middleware('permission:edit_role', ['only' => ['edit', 'update']]);
        $this->middleware('permission:delete_role', ['only' => ['destroy']]);
    }

    public function index(IndexRequest $request): Response
    {
        return Inertia::render('Dashboard/Roles/Index', $this->role->indexData($request->validated()));
    }

    public function create(): Response
    {
        return Inertia::render('Dashboard/Roles/Create', $this->role->formData());
    }

    public function store(RoleRequest $request): RedirectResponse
    {
        $this->role->create($request->validated());

        return redirect()->route('roles.index')->with('add-success', __('success_messages.role.add'));
    }

    public function show(int $id): Response
    {
        return Inertia::render('Dashboard/Roles/Show', $this->role->showData($id));
    }

    public function edit(int $id): Response
    {
        return Inertia::render('Dashboard/Roles/Edit', $this->role->editData($id));
    }

    public function update(RoleRequest $request, int $id): RedirectResponse
    {
        $this->role->update($id, $request->validated());

        return redirect()->route('roles.index')->with('edit-success', __('success_messages.role.edit'));
    }

    public function destroy(int $id): RedirectResponse
    {
        if (! $this->role->delete($id)) {
            return redirect()->route('roles.index')->with('error', __('failed_messages.role.delete.used'));
        }

        return redirect()->route('roles.index')->with('delete-success', __('success_messages.role.destroy'));
    }
}
