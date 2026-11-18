<?php

namespace App\Http\Controllers\Dashboard;

use App\Http\Requests\Customer\StoreRequest;
use App\Http\Requests\Customer\UpdateRequest;
use App\Services\CustomerService;
use Illuminate\Http\Request;

class CustomerController extends Controller
{
    public function __construct(private CustomerService $customerService)
    {
        $this->middleware('permission:view_customer', ['only' => ['index', 'show']]);
        $this->middleware('permission:add_customer', ['only' => ['create', 'store']]);
        $this->middleware('permission:edit_customer', ['only' => ['edit', 'update']]);
        $this->middleware('permission:delete_customer', ['only' => ['destroy']]);
    }

    /**
     * Display a listing of the resource.
     */
    public function index()
    {
        return view('dashboard.customers.index', [
            'rowNumber' => 1,
            'customers' => $this->customerService->list(),
        ]);
    }

    /**
     * Show the form for creating a new resource.
     */
    public function create()
    {
        return view('dashboard..customers.create', $this->customerService->formData());
    }

    /**
     * Store a newly created resource in storage.
     */
    public function store(StoreRequest $request)
    {
        $this->customerService->createWithAddresses(
            $request->only(['first_name', 'last_name', 'email', 'password', 'mobile_number']),
            $request->only(['latitude', 'longitude', 'isDefault', 'address_type', 'use_for', 'status', 'address_two']),
            $request->file('pic'),
        );

        return redirect()->route('customers.index')->with('add-success', __('success_messages.customer.add.success'));
    }

    /**
     * Display the specified resource.
     */
    public function show(string $id)
    {
        return view('dashboard.customers.show', [
            'customer' => $this->customerService->find((int) $id),
        ]);
    }

    /**
     * Show the form for editing the specified resource.
     */
    public function edit(string $id)
    {
        return view('dashboard.customers.edit', $this->customerService->formData((int) $id));
    }

    /**
     * Update the specified resource in storage.
     */
    public function update(UpdateRequest $request, string $id)
    {
        $this->customerService->updateWithAddresses(
            (int) $id,
            $request->only(['name', 'email', 'mobile_number', 'password']),
            $request->only(['latitude', 'longitude', 'isDefault', 'address_type', 'use_for', 'status', 'address_two']),
            $request->file('pic'),
            $request->input('address_id', []),
        );

        return redirect()->route('customers.index')->with('edit-success', __('success_messages.customer.edit.success'));
    }

    /**
     * Remove the specified resource from storage.
     */
    public function destroy(string $id)
    {
        $this->customerService->delete((int) $id);

        return redirect()->back()->with('delete-success', __('success_messages.customer.delete.success'));
    }

    public function lookupLocation(Request $request)
    {
        return response()->json($this->customerService->lookupLocation(
            (float) $request->input('latitude'),
            (float) $request->input('longitude'),
        ));
    }
}
