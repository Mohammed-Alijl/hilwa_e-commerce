<?php

namespace App\Http\Controllers\Dashboard;

use App\Http\Requests\Attribute\IndexRequest;
use App\Http\Requests\AttributeRequest;
use App\Services\AttributeService;
use Illuminate\Http\RedirectResponse;
use Inertia\Inertia;
use Inertia\Response;

class AttributeController extends Controller
{
    public function __construct(private AttributeService $attributeService)
    {
        $this->middleware('permission:view_attribute', ['only' => ['index', 'show']]);
        $this->middleware('permission:add_attribute', ['only' => ['create', 'store']]);
        $this->middleware('permission:edit_attribute', ['only' => ['edit', 'update']]);
        $this->middleware('permission:delete_attribute', ['only' => ['destroy']]);
    }

    public function index(IndexRequest $request): Response
    {
        return Inertia::render('Dashboard/Attributes/Index', $this->attributeService->indexData($request->validated()));
    }

    public function create(): Response
    {
        return Inertia::render('Dashboard/Attributes/Create', $this->attributeService->formData());
    }

    public function store(AttributeRequest $request): RedirectResponse
    {
        $this->attributeService->create($request->validated());

        return redirect()->route('attributes.index')->with('add-success', __('success_messages.attribute.add.success'));
    }

    public function show(string $id): Response
    {
        return Inertia::render('Dashboard/Attributes/Show', $this->attributeService->showData((int) $id));
    }

    public function edit(string $id): Response
    {
        return Inertia::render('Dashboard/Attributes/Edit', $this->attributeService->formData((int) $id));
    }

    public function update(AttributeRequest $request, string $id): RedirectResponse
    {
        $this->attributeService->update((int) $id, $request->validated());

        return redirect()->route('attributes.index')->with('edit-success', __('success_messages.attribute.edit.success'));
    }

    public function destroy(string $id): RedirectResponse
    {
        if (! $this->attributeService->delete((int) $id)) {
            return redirect()->route('attributes.index')->with('delete-failed', __('failed_messages.attribute.delete.failed'));
        }

        return redirect()->route('attributes.index')->with('delete-success', __('success_messages.attribute.delete.success'));
    }

    public function getAttributeLanguages($langId, $attributeId)
    {
        $attributeTranslation = $this->attributeService->languagesForAttribute((int) $langId, (int) $attributeId);

        if (! $attributeTranslation) {
            return json_decode('');
        }

        return response()->json(['attribute_name' => $attributeTranslation]);
    }

    public function getAttributeValues($id)
    {
        return $this->attributeService->valuesForAttribute((int) $id);
    }
}
