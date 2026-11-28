<?php

namespace App\Http\Controllers\Dashboard;

use App\Http\Requests\Setting\StoreRequest;
use App\Http\Requests\Setting\UpdateRequest;
use App\Http\Requests\ZipCodeRequest;
use App\Services\SettingService;
use Illuminate\Http\Request;
use Illuminate\Support\Facades\Redirect;
use Inertia\Inertia;
use Inertia\Response;

class SettingController extends Controller
{
    public function __construct(private SettingService $setting)
    {
        $this->middleware('permission:view_setting', ['only' => ['index', 'show']]);
        $this->middleware('permission:add_setting', ['only' => ['create', 'store']]);
        $this->middleware('permission:edit_setting', ['only' => ['edit', 'update']]);
        $this->middleware('permission:delete_setting', ['only' => ['destroy']]);
    }

    public function index(): Response
    {
        return Inertia::render('Dashboard/Settings/Index', $this->setting->indexData());
    }

    public function create(): Response
    {
        return Inertia::render('Dashboard/Settings/Create', $this->setting->formData());
    }

    public function store(StoreRequest $request)
    {
        $this->setting->create($request->validated() + [
            'value' => $request->input('value'),
            'boolean_value' => $request->input('boolean_value'),
        ]);

        return Redirect::route('settings.index')->with('add-success', __('success_messages.setting.add.success'));
    }

    public function show(int $id): Response
    {
        return Inertia::render('Dashboard/Settings/Show', $this->setting->showData($id));
    }

    public function edit(int $id): Response
    {
        return Inertia::render('Dashboard/Settings/Edit', $this->setting->showData($id));
    }

    public function update(UpdateRequest $request, int $id)
    {
        $this->setting->update($id, $request->validated() + [
            'value' => $request->input('value'),
            'boolean_value' => $request->input('boolean_value'),
        ]);

        return Redirect::route('settings.index')->with('edit-success', __('success_messages.setting.edit.success'));
    }

    public function destroy(int $id)
    {
        $this->setting->delete($id);

        return Redirect::route('settings.index')->with('delete-success', __('success_messages.setting.delete.success'));
    }

    public function staticSetting(Request $request)
    {
        $this->setting->updateStaticSettings([
            'update_open' => $request->has('update_open'),
            'confirm_place_order' => $request->has('confirm_place_order'),
            'create_new_order_back_office' => $request->has('create_new_order_back_office'),
            'show_unavailable_offers' => $request->has('show_unavailable_offers'),
        ]);

        return redirect()->back();
    }

    public function addZipCode(ZipCodeRequest $request)
    {
        $zipCode = $this->setting->addZipCode($request->validated());

        return response()->json(['zip_code' => $zipCode->zip_code]);
    }
}
