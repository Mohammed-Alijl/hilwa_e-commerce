<?php

namespace App\Http\Controllers\Dashboard;

use App\Http\Requests\CategoryRequest;
use App\Services\CategoryService;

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
    public function index()
    {
        $categories = $this->categoryService->list();

        return view('dashboard.categories.index', compact('categories'));
    }

    /**
     * Show the form for creating a new resource.
     */
    public function create()
    {
        $categories = $this->categoryService->active();

        return view('dashboard.categories.create', compact('categories'));
    }

    /**
     * Store a newly created resource in storage.
     */
    public function store(CategoryRequest $request)
    {
        $category = $this->categoryService->create($request->validated());

        return redirect()->route($category->parent_category_id ? 'categories.show' : 'categories.index', $category->parent_category_id)
            ->with('add-success', __('success_messages.category.add.success'));
    }

    /**
     * Display the specified resource.
     */
    public function show(string $id)
    {
        $categories = $this->categoryService->children((int) $id);

        return view('dashboard.categories.show', compact('categories', 'id'));
    }

    /**
     * Show the form for editing the specified resource.
     */
    public function edit(string $id)
    {
        return view('dashboard.categories.edit', $this->categoryService->editData((int) $id));
    }

    /**
     * Update the specified resource in storage.
     */
    public function update(CategoryRequest $request, string $id)
    {
        $this->categoryService->update((int) $id, $request->validated());

        return redirect()->route('categories.index')->with('edit-success', __('success_messages.category.edit.success'));
    }

    /**
     * Remove the specified resource from storage.
     */
    public function destroy(string $id)
    {
        if (! $this->categoryService->delete((int) $id)) {
            return redirect()->route('categories.index')->with('delete-failed', __('failed_messages.category.delete.failed'));
        }

        return redirect()->route('categories.index')->with('delete-success', __('success_messages.category.delete.success'));
    }

    public function createChild($id)
    {
        $this->categoryService->find((int) $id);

        return view('dashboard.categories.create_child_category', compact('id'));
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
