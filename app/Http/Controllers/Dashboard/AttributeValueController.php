<?php

namespace App\Http\Controllers\Dashboard;

use App\Http\Requests\AttributeValueRequest;
use App\Services\AttributeValueService;

class AttributeValueController extends Controller
{
    public function __construct(private AttributeValueService $attributeValueService)
    {

    }

    /**
     * Display a listing of the resource.
     */
    public function index()
    {
        //
    }

    /**
     * Show the form for creating a new resource.
     */
    public function create()
    {
        //
    }

    /**
     * Store a newly created resource in storage.
     */
    public function store(AttributeValueRequest $request)
    {
        $this->attributeValueService->create($request->validated());

        return redirect()->back()->with('add-success', __('success_messages.attribute.value.add.success'));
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
        //
    }

    /**
     * Update the specified resource in storage.
     */
    public function update(AttributeValueRequest $request)
    {
        $this->attributeValueService->update((int) $request->input('id'), $request->validated());

        return redirect()->back()->with('edit-success', __('success_messages.attribute.value.edit.success'));
    }

    /**
     * Remove the specified resource from storage.
     */
    public function destroy(string $id)
    {
        if (! $this->attributeValueService->delete((int) $id)) {
            return redirect()->route('attributes.index')->with('delete-failed', __('failed_messages.attribute.delete.failed'));
        }

        return redirect()->back()->with('delete-success', __('success_messages.attribute.value.delete.success'));
    }
}
