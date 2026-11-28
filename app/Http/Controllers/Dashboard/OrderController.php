<?php

namespace App\Http\Controllers\Dashboard;

use App\Enums\OrderStatus;
use App\Http\Requests\Order\CancelRequest;
use App\Http\Requests\Order\DriverAssignmentRequest;
use App\Http\Requests\Order\IndexRequest;
use App\Http\Requests\Order\StatusRequest;
use App\Http\Requests\Order\StoreRequest;
use App\Http\Requests\Order\UpdateRequest;
use App\Services\OrderService;
use Illuminate\Http\RedirectResponse;
use Inertia\Inertia;
use Inertia\Response;

class OrderController extends Controller
{
    public function __construct(private OrderService $orders)
    {
        $this->middleware('permission:view_order', ['only' => ['index', 'show']]);
        $this->middleware('permission:add_order', ['only' => ['create', 'store']]);
        $this->middleware('permission:edit_order', ['only' => ['edit', 'update', 'updateStatus', 'updateDriver', 'cancel']]);
    }

    public function index(IndexRequest $request): Response
    {
        return Inertia::render('Dashboard/Orders/Index', $this->orders->indexData($request->validated()));
    }

    public function create(): Response
    {
        return Inertia::render('Dashboard/Orders/Create', $this->orders->formData());
    }

    public function store(StoreRequest $request): RedirectResponse
    {
        $order = $this->orders->create($request->validated());

        return redirect()->route('orders.show', $order->id)->with('add-success', __('success_messages.order.add.success'));
    }

    public function show(string $order): Response
    {
        return Inertia::render('Dashboard/Orders/Show', $this->orders->showData((int) $order));
    }

    public function edit(string $order): Response
    {
        return Inertia::render('Dashboard/Orders/Edit', $this->orders->formData((int) $order));
    }

    public function update(UpdateRequest $request, string $order): RedirectResponse
    {
        $updated = $this->orders->update((int) $order, $request->validated());

        return redirect()->route('orders.show', $updated->id)->with('edit-success', __('success_messages.order.edit.success'));
    }

    public function updateStatus(StatusRequest $request, string $order): RedirectResponse
    {
        $updated = $this->orders->changeStatus((int) $order, OrderStatus::from($request->validated()['status']));

        return redirect()->route('orders.show', $updated->id)->with('edit-success', __('success_messages.order.edit.success'));
    }

    public function updateDriver(DriverAssignmentRequest $request, string $order): RedirectResponse
    {
        $driverId = $request->validated()['driver_id'] ?? null;
        $updated = $this->orders->assignDriver((int) $order, $driverId === null ? null : (int) $driverId);

        return redirect()->route('orders.show', $updated->id)->with('edit-success', __('success_messages.order.edit.success'));
    }

    public function cancel(CancelRequest $request, string $order): RedirectResponse
    {
        $updated = $this->orders->cancel((int) $order);

        return redirect()->route('orders.show', $updated->id)->with('edit-success', __('success_messages.order.edit.success'));
    }
}
