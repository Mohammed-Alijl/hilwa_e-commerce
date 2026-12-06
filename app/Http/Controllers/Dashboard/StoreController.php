<?php

namespace App\Http\Controllers\Dashboard;

use App\Http\Requests\Store\IndexRequest;
use App\Http\Requests\StoreRequest;
use App\Services\StoreService;
use Illuminate\Http\RedirectResponse;
use Inertia\Inertia;
use Inertia\Response;

class StoreController extends Controller
{
    public function __construct(private StoreService $storeService)
    {
        $this->middleware('permission:view_store', ['only' => ['index', 'show']]);
        $this->middleware('permission:add_store', ['only' => ['create', 'store']]);
        $this->middleware('permission:edit_store', ['only' => ['edit', 'update']]);
        $this->middleware('permission:delete_store', ['only' => ['destroy']]);
    }

    public function index(IndexRequest $request): Response
    {
        return Inertia::render('Dashboard/Stores/Index', $this->storeService->indexData($request->validated()));
    }

    public function create(): Response
    {
        return Inertia::render('Dashboard/Stores/Create', $this->storeService->formData());
    }

    public function store(StoreRequest $request): RedirectResponse
    {
        $this->storeService->create($request->validated());

        return redirect()->route('stores.index')->with('add-success', __('success_messages.store.add.success'));
    }

    public function show(string $id): Response
    {
        return Inertia::render('Dashboard/Stores/Show', $this->storeService->showData((int) $id));
    }

    public function edit(string $id): Response
    {
        return Inertia::render('Dashboard/Stores/Edit', $this->storeService->formData((int) $id));
    }

    public function update(StoreRequest $request, string $id): RedirectResponse
    {
        $this->storeService->update((int) $id, $request->validated());

        return redirect()->route('stores.index')->with('edit-success', __('success_messages.store.edit.success'));
    }

    public function destroy(string $id): RedirectResponse
    {
        if (! $this->storeService->delete((int) $id)) {
            return redirect()->route('stores.index')->with('delete-failed', __('failed_messages.store.delete.failed'));
        }

        return redirect()->route('stores.index')->with('delete-success', __('success_messages.store.delete.success'));
    }

    public function getStoreLanguages($langId, $storeId)
    {
        $storeTranslation = $this->storeService->languagesForStore((int) $langId, (int) $storeId);

        if (! $storeTranslation) {
            return json_decode('');
        }

        return response()->json(['store_name' => $storeTranslation]);
    }
}
