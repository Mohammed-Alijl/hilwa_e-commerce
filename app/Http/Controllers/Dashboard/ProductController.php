<?php

namespace App\Http\Controllers\Dashboard;

use App\Http\Requests\Product\StoreRequest;
use App\Http\Requests\Product\UpdateRequest;
use App\Services\ProductService;

class ProductController extends Controller
{
    public function __construct(private ProductService $productService)
    {
    }

    /**
     * Display a listing of the resource.
     */
    public function index()
    {
        return view('dashboard.products.index', [
            'products' => $this->productService->list(),
        ]);
    }

    /**
     * Show the form for creating a new resource.
     */
    public function create()
    {
        return view('dashboard.products.create', $this->productService->formData());
    }

    /**
     * Store a newly created resource in storage.
     */
    public function store(StoreRequest $request)
    {
        $this->productService->createWithRelations($request->all());

        return redirect()->route('products.index')->with('add-success', __('success_messages.product.add.success'));
    }

    /**
     * Display the specified resource.
     */
    public function show(string $id)
    {
        return view('dashboard.products.show', $this->productService->showData((int) $id));
    }

    /**
     * Show the form for editing the specified resource.
     */
    public function edit(string $id)
    {
        return view('dashboard.products.edit', $this->productService->formData((int) $id));
    }

    /**
     * Update the specified resource in storage.
     */
    public function update(UpdateRequest $request, string $id)
    {
        $this->productService->updateWithRelations((int) $id, $request->all());

        return redirect()->route('products.index')->with('edit-success', __('success_messages.product.edit.success'));
    }

    /**
     * Remove the specified resource from storage.
     */
    public function destroy(string $id)
    {
        $this->productService->delete((int) $id);

        return redirect()->back()->with('delete-success', __('success_messages.product.delete.success'));
    }
}
