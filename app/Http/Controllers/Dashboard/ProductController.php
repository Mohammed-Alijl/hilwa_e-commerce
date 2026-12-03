<?php

namespace App\Http\Controllers\Dashboard;

use App\Http\Requests\Product\IndexRequest;
use App\Http\Requests\Product\StoreRequest;
use App\Http\Requests\Product\UpdateRequest;
use App\Models\Product;
use App\Services\ProductService;
use Inertia\Inertia;
use Inertia\Response;

class ProductController extends Controller
{
    public function __construct(private ProductService $productService)
    {
        $this->middleware('permission:view_product', ['only' => ['index', 'show']]);
        $this->middleware('permission:add_product', ['only' => ['create', 'store']]);
        $this->middleware('permission:edit_product', ['only' => ['edit', 'update', 'destroy']]);
    }

    /**
     * Display a listing of the resource.
     */
    public function index(IndexRequest $request): Response
    {
        $filters = $request->validated();
        $products = $this->productService->paginate($filters);

        return Inertia::render('Dashboard/Products/Index', [
            'products' => $products->appends($filters)->through(fn (Product $product): array => $this->mapSummary($product))->toArray(),
            'filters' => [
                'search' => $filters['search'] ?? '',
                'per_page' => $products->perPage(),
                'page' => $products->currentPage(),
            ],
        ]);
    }

    /**
     * Show the form for creating a new resource.
     */
    public function create(): Response
    {
        return Inertia::render('Dashboard/Products/Create', $this->mapFormData($this->productService->formData()));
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
    public function show(string $id): Response
    {
        $data = $this->productService->showData((int) $id);

        return Inertia::render('Dashboard/Products/Show', [
            'product' => $this->mapDetail($data['product']),
            'isComplex' => (bool) $data['isComplex'],
        ]);
    }

    /**
     * Show the form for editing the specified resource.
     */
    public function edit(string $id): Response
    {
        return Inertia::render('Dashboard/Products/Edit', $this->mapFormData($this->productService->formData((int) $id)));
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

    private function mapSummary(Product $product): array
    {
        $image = $product->images->first();

        return [
            'id' => $product->id,
            'name' => $this->name($product),
            'sku' => (string) $product->sku,
            'price' => (float) $product->price,
            'special_price' => (float) $product->special_price,
            'effective_price' => (float) ($product->special_price != 0 ? $product->special_price : $product->price),
            'stock_quantity' => (int) $product->stock_quantity,
            'stock_status' => (string) $product->stock_status,
            'status' => (bool) $product->status,
            'weight_in_points' => (float) $product->weight_in_points,
            'category' => $product->category ? $this->name($product->category) : null,
            'unit' => $product->unit ? $this->name($product->unit) : null,
            'image_url' => $image ? asset('img/products/'.$image->name) : null,
        ];
    }

    private function mapDetail(Product $product): array
    {
        return array_merge($this->mapSummary($product), [
            'name_en' => (string) $product->getTranslation('name', 'en'),
            'name_ar' => (string) $product->getTranslation('name', 'ar'),
            'description_en' => (string) $product->description_en,
            'description_ar' => (string) $product->description_ar,
            'min_quantity' => (int) $product->min_quantity,
            'max_quantity' => (int) $product->max_quantity,
            'category_id' => (int) $product->category_id,
            'unit_id' => (int) $product->unit_id,
            'show_customer_app' => (bool) $product->show_customer_app,
            'images' => $product->images->map(fn ($image): array => [
                'id' => $image->id,
                'name' => (string) $image->name,
                'url' => asset('img/products/'.$image->name),
            ])->values()->all(),
            'discounts' => $product->discounts->map(fn ($discount): array => [
                'id' => $discount->id,
                'discount_type' => (string) $discount->discount_type,
                'discount_value' => (float) $discount->discount_value,
                'start_date' => (string) $discount->start_date,
                'end_date' => (string) $discount->end_date,
            ])->values()->all(),
            'featured' => $product->featured ? [
                'start_date' => (string) $product->featured->start_at,
                'end_date' => (string) $product->featured->end_at,
                'display_order' => (int) $product->featured->display_order,
                'status' => (bool) $product->featured->status,
            ] : null,
            'cities' => $product->cities->map(fn ($city): array => [
                'id' => $city->id,
                'name' => (string) $city->name,
            ])->values()->all(),
            'related_products' => $product->relatedProducts->map(fn (Product $related): array => [
                'id' => $related->id,
                'name' => $this->name($related),
            ])->values()->all(),
            'attributes' => $product->attributes->map(fn ($attribute): array => [
                'id' => $attribute->id,
                'name' => $this->name($attribute),
            ])->values()->all(),
            'options' => $product->options->pluck('id')->values()->all(),
            'variants' => $product->variants->map(fn ($variant): array => [
                'id' => $variant->id,
                'price' => (float) $variant->price,
                'quantity' => (int) $variant->quantity,
                'image_url' => $variant->image ? asset('img/variants/'.$variant->image) : null,
                'values' => $variant->values->map(fn ($value): array => [
                    'id' => $value->id,
                    'name' => (string) $value->name,
                ])->values()->all(),
            ])->values()->all(),
        ]);
    }

    private function mapFormData(array $data): array
    {
        return [
            'product' => isset($data['product']) ? $this->mapDetail($data['product']) : null,
            'isComplex' => (bool) ($data['isComplex'] ?? false),
            'products' => $data['products']->map(fn (Product $product): array => [
                'id' => $product->id,
                'name' => $this->name($product),
            ])->values()->all(),
            'categories' => $data['categories']->map(fn ($category): array => [
                'id' => $category->id,
                'name' => $this->name($category),
            ])->values()->all(),
            'units' => $data['units']->map(fn ($unit): array => [
                'id' => $unit->id,
                'name' => $this->name($unit),
            ])->values()->all(),
            'states' => $data['states']->map(fn ($state): array => [
                'id' => $state->id,
                'name' => (string) $state->name,
            ])->values()->all(),
            'cities' => $data['cities']->map(fn ($city): array => [
                'id' => $city->id,
                'name' => (string) $city->name,
                'state_id' => (int) $city->state_id,
            ])->values()->all(),
            'attributes' => $data['attributes']->map(fn ($attribute): array => [
                'id' => $attribute->id,
                'name' => $this->name($attribute),
                'values' => $attribute->values->map(fn ($value): array => [
                    'id' => $value->id,
                    'name' => (string) $value->name,
                ])->values()->all(),
            ])->values()->all(),
        ];
    }

    private function name($model): string
    {
        return (string) $model->getTranslation('name', app()->getLocale());
    }
}
