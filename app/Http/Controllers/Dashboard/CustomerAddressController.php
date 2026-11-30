<?php

namespace App\Http\Controllers\Dashboard;

use App\Services\CustomerAddressService;
use Illuminate\Http\RedirectResponse;
use Inertia\Inertia;
use Inertia\Response;

class CustomerAddressController extends Controller
{
    public function __construct(private CustomerAddressService $address)
    {
        $this->middleware('permission:view_customer', ['only' => ['index', 'show']]);
        $this->middleware('permission:edit_customer', ['only' => ['destroy']]);
    }

    public function index(): Response
    {
        return Inertia::render('Dashboard/Addresses/Index', $this->address->indexData());
    }

    public function show(int $id): Response
    {
        return Inertia::render('Dashboard/Addresses/Show', $this->address->showData($id));
    }

    public function destroy(int $id): RedirectResponse
    {
        $this->address->delete($id);

        return redirect()->back()->with('delete-success', __('success_messages.address.delete.success'));
    }
}
