<?php

namespace App\Http\Controllers\Dashboard;

use App\Http\Requests\Category\IndexRequest;
use App\Http\Requests\CategoryRequest;
use App\Services\CategoryService;
use Illuminate\Http\RedirectResponse;
use Inertia\Inertia;
use Inertia\Response;

class CategoryController extends Controller
{
    public function __construct(private CategoryService $categoryService)
    {
        $this->middleware('permission:view_category', ['only' => ['index', 'show']]);
        $this->middleware('permission:add_category', ['only' => ['create', 'store']]);
        $this->middleware('permission:edit_category', ['only' => ['edit', 'update']]);
        $this->middleware('permission:delete_category', ['only' => ['destroy']]);
    }

    /**
     * Display a listing of the resource.
     */
    public function index(IndexRequest $request): Response
    {
        return Inertia::render('Dashboard/Categories/Index', $this->categoryService->indexData($request->validated()));
    }

    /**
     * Show the form for creating a new resource.
     */
    public function create(): Response
    {
        return Inertia::render('Dashboard/Categories/Create', $this->categoryService->formData());
    }

    /**
     * Store a newly created resource in storage.
     */
    public function store(CategoryRequest $request): RedirectResponse
    {
        $category = $this->categoryService->create($request->validated());

        return redirect()->route($category->parent_category_id ? 'categories.show' : 'categories.index', $category->parent_category_id)
            ->with('add-success', __('success_messages.category.add.success'));
    }

    /**
     * Display the specified resource.
     */
    public function show(string $id): Response
    {
        return Inertia::render('Dashboard/Categories/Show', $this->categoryService->showData((int) $id));
    }

    /**
     * Show the form for editing the specified resource.
     */
    public function edit(string $id): Response
    {
        return Inertia::render('Dashboard/Categories/Edit', $this->categoryService->formData((int) $id));
    }

    /**
     * Update the specified resource in storage.
     */
    public function update(CategoryRequest $request, string $id): RedirectResponse
    {
        $this->categoryService->update((int) $id, $request->validated());

        return redirect()->route('categories.index')->with('edit-success', __('success_messages.category.edit.success'));
    }

    /**
     * Remove the specified resource from storage.
     */
    public function destroy(string $id): RedirectResponse
    {
        if (! $this->categoryService->delete((int) $id)) {
            return redirect()->route('categories.index')->with('delete-failed', __('failed_messages.category.delete.failed'));
        }

        return redirect()->route('categories.index')->with('delete-success', __('success_messages.category.delete.success'));
    }

    public function createChild($id): Response
    {
        $this->categoryService->find((int) $id);

        return Inertia::render('Dashboard/Categories/Create', [
            ...$this->categoryService->formData(),
            'parent_category_id' => (int) $id,
        ]);
    }

    public function getCategoryLanguages($langId, $categoryId)
    {
        $categoryTranslation = $this->categoryService->languagesForCategory((int) $langId, (int) $categoryId);

        if (! $categoryTranslation) {
            return json_decode('');
        }

        return response()->json(['category_name' => $categoryTranslation]);
    }
}
