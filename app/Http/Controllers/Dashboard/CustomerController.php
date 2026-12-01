<?php

namespace App\Http\Controllers\Dashboard;

use App\Http\Requests\Customer\IndexRequest;
use App\Http\Requests\Customer\StoreRequest;
use App\Http\Requests\Customer\UpdateRequest;
use App\Services\CustomerService;
use Illuminate\Http\RedirectResponse;
use Illuminate\Http\Request;
use Inertia\Inertia;
use Inertia\Response;

class CustomerController extends Controller
{
    public function __construct(private CustomerService $customerService)
    {
        $this->middleware('permission:view_customer', ['only' => ['index', 'show']]);
        $this->middleware('permission:add_customer', ['only' => ['create', 'store']]);
        $this->middleware('permission:edit_customer', ['only' => ['edit', 'update']]);
        $this->middleware('permission:delete_customer', ['only' => ['destroy']]);
    }

    public function index(IndexRequest $request): Response
    {
        return Inertia::render('Dashboard/Customers/Index', $this->customerService->indexData($request->validated()));
    }

    public function create(): Response
    {
        return Inertia::render('Dashboard/Customers/Create', $this->customerService->formData());
    }

    public function store(StoreRequest $request): RedirectResponse
    {
        $this->customerService->createWithAddresses(
            $request->only(['first_name', 'last_name', 'email', 'password', 'mobile_number']),
            $request->only(['latitude', 'longitude', 'isDefault', 'address_type', 'use_for', 'status', 'address_two']),
            $request->file('pic'),
        );

        return redirect()->route('customers.index')->with('add-success', __('success_messages.customer.add.success'));
    }

    public function show(string $id): Response
    {
        return Inertia::render('Dashboard/Customers/Show', $this->customerService->showData((int) $id));
    }

    public function edit(string $id): Response
    {
        return Inertia::render('Dashboard/Customers/Edit', $this->customerService->formData((int) $id));
    }

    public function update(UpdateRequest $request, string $id): RedirectResponse
    {
        $this->customerService->updateWithAddresses(
            (int) $id,
            $request->only(['first_name', 'last_name', 'name', 'email', 'mobile_number', 'password']),
            $request->only(['latitude', 'longitude', 'isDefault', 'address_type', 'use_for', 'status', 'address_two']),
            $request->file('pic'),
            $request->input('address_id', []),
            $request->input('deleted_address_ids', []),
        );

        return redirect()->route('customers.index')->with('edit-success', __('success_messages.customer.edit.success'));
    }

    public function destroy(string $id): RedirectResponse
    {
        if (! $this->customerService->delete((int) $id)) {
            return redirect()->route('customers.index')->with('delete-failed', __('failed_messages.customer.delete.failed'));
        }

        return redirect()->route('customers.index')->with('delete-success', __('success_messages.customer.delete.success'));
    }

    public function lookupLocation(Request $request)
    {
        return response()->json($this->customerService->lookupLocation(
            (float) $request->input('latitude'),
            (float) $request->input('longitude'),
        ));
    }
}
