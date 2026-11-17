<?php

namespace App\Http\Controllers\Dashboard;

use App\Http\Requests\StoreRequest;
use App\Services\StoreService;

class StoreController extends Controller
{
    public function __construct(private StoreService $storeService)
    {
        $this->middleware('permission:view_store', ['only' => ['index', 'show']]);
        $this->middleware('permission:add_store', ['only' => ['create', 'store']]);
        $this->middleware('permission:edit_store', ['only' => ['edit', 'update']]);
        $this->middleware('permission:delete_store', ['only' => ['destroy']]);
    }

    /**
     * Display a listing of the resource.
     */
    public function index()
    {
        $rowNumber = 1;
        $stores = $this->storeService->list();

        return view('dashboard.stores.index', compact('stores', 'rowNumber'));
    }

    /**
     * Show the form for creating a new resource.
     */
    public function create()
    {
        $states = $this->storeService->states();

        return view('dashboard.stores.create', compact('states'));
    }

    /**
     * Store a newly created resource in storage.
     */
    public function store(StoreRequest $request)
    {
        $this->storeService->create($request->validated());

        return redirect()->route('stores.index')->with('add-success', __('success_messages.store.add.success'));
    }

    /**
     * Display the specified resource.
     */
    public function show(string $id)
    {
        //
    }

    /**
     * Show the form for editing the specified resource.
     */
    public function edit(string $id)
    {
        return view('dashboard.stores.edit', $this->storeService->editData((int) $id));
    }

    /**
     * Update the specified resource in storage.
     */
    public function update(StoreRequest $request, string $id)
    {
        $this->storeService->update((int) $id, $request->validated());

        return redirect()->route('stores.index')->with('edit-success', __('success_messages.store.edit.success'));
    }

    /**
     * Remove the specified resource from storage.
     */
    public function destroy(string $id)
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
