<?php

namespace App\Http\Controllers\Dashboard;

use App\Http\Requests\Coupon\IndexRequest;
use App\Http\Requests\Coupon\StoreRequest;
use App\Http\Requests\Coupon\UpdateRequest;
use App\Services\CouponService;
use Illuminate\Support\Facades\Redirect;
use Inertia\Inertia;
use Inertia\Response;

class CouponController extends Controller
{
    public function __construct(private CouponService $coupon)
    {
        $this->middleware('permission:view_coupon', ['only' => ['index', 'show']]);
        $this->middleware('permission:add_coupon', ['only' => ['create', 'store']]);
        $this->middleware('permission:edit_coupon', ['only' => ['edit', 'update']]);
        $this->middleware('permission:delete_coupon', ['only' => ['destroy']]);
    }

    public function index(IndexRequest $request): Response
    {
        return Inertia::render('Dashboard/Coupons/Index', $this->coupon->indexData($request->validated()));
    }

    public function create(): Response
    {
        return Inertia::render('Dashboard/Coupons/Create', $this->coupon->formData());
    }

    public function store(StoreRequest $request)
    {
        $this->coupon->create($request->validated());

        return Redirect::route('coupons.index')->with('add-success', __('success_messages.coupon.add.success'));
    }

    public function show(int $id): Response
    {
        return Inertia::render('Dashboard/Coupons/Show', $this->coupon->showData($id));
    }

    public function edit(int $id): Response
    {
        return Inertia::render('Dashboard/Coupons/Edit', array_merge(
            $this->coupon->showData($id),
            $this->coupon->formData($id)
        ));
    }

    public function update(UpdateRequest $request, int $id)
    {
        $this->coupon->update($id, $request->validated());

        return Redirect::route('coupons.index')->with('edit-success', __('success_messages.coupon.edit.success'));
    }

    public function destroy(int $id)
    {
        $this->coupon->destroy($id);

        return Redirect::route('coupons.index')->with('delete-success', __('success_messages.coupon.delete.success'));
    }
}
