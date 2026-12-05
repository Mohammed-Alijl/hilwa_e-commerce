<?php

namespace App\Http\Controllers\Dashboard;

use App\Http\Requests\FeaturedProduct\IndexRequest;
use App\Http\Requests\FeaturedProduct\StoreRequest;
use App\Http\Requests\FeaturedProduct\UpdateRequest;
use App\Services\FeaturedProductService;
use Illuminate\Support\Facades\Redirect;
use Inertia\Inertia;
use Inertia\Response;

class FeaturedProductController extends Controller
{
    public function __construct(private FeaturedProductService $featuredProduct)
    {
        $this->middleware('permission:view_marketing', ['only' => ['index', 'show']]);
        $this->middleware('permission:add_marketing', ['only' => ['create', 'store']]);
        $this->middleware('permission:edit_marketing', ['only' => ['edit', 'update']]);
        $this->middleware('permission:delete_marketing', ['only' => ['destroy']]);
    }

    public function index(IndexRequest $request): Response
    {
        return Inertia::render('Dashboard/FeaturedProducts/Index', $this->featuredProduct->indexData($request->validated()));
    }

    public function create(): Response
    {
        return Inertia::render('Dashboard/FeaturedProducts/Create', $this->featuredProduct->formData());
    }

    public function store(StoreRequest $request)
    {
        $this->featuredProduct->create($request->validated());

        return Redirect::route('featured-products.index')->with('add-success', __('success_messages.featured-product.add.success'));
    }

    public function show(int $id): Response
    {
        return Inertia::render('Dashboard/FeaturedProducts/Show', $this->featuredProduct->showData($id));
    }

    public function edit(int $id): Response
    {
        return Inertia::render('Dashboard/FeaturedProducts/Edit', array_merge(
            $this->featuredProduct->showData($id),
            $this->featuredProduct->formData()
        ));
    }

    public function update(UpdateRequest $request, int $id)
    {
        $this->featuredProduct->update($id, $request->validated());

        return Redirect::route('featured-products.index')->with('edit-success', __('success_messages.featured-product.edit.success'));
    }

    public function destroy(int $id)
    {
        $this->featuredProduct->destroy($id);

        return Redirect::route('featured-products.index')->with('delete-success', __('success_messages.featured-product.delete.success'));
    }
}
