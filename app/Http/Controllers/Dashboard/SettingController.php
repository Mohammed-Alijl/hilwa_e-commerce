<?php

namespace App\Http\Controllers\Dashboard;

use App\Http\Requests\SettingRequest;
use App\Http\Requests\ZipCodeRequest;
use App\Services\SettingService;
use Illuminate\Http\Request;

class SettingController extends Controller
{
    public function __construct(private SettingService $settingService)
    {
        $this->middleware('permission:view_setting', ['only' => ['index', 'show']]);
        $this->middleware('permission:add_setting', ['only' => ['create', 'store']]);
        $this->middleware('permission:edit_setting', ['only' => ['edit', 'update']]);
        $this->middleware('permission:delete_setting', ['only' => ['destroy']]);
    }

    /**
     * Display a listing of the resource.
     */
    public function index()
    {
        return view('dashboard.settings.index', $this->settingService->indexData());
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
    public function store(SettingRequest $request)
    {
        $this->settingService->create($request->validated() + [
            'value' => $request->input('value'),
            'boolean_value' => $request->input('boolean_value'),
        ]);

        return redirect()->back()->with('add-success', __('success_messages.setting.add.success'));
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
    public function update(SettingRequest $request)
    {
        $this->settingService->update((int) $request->input('id'), $request->validated() + [
            'value' => $request->input('value'),
            'boolean_value' => $request->input('boolean_value'),
        ]);

        return redirect()->route('settings.index')->with('edit-success', __('success_messages.setting.edit.success'));
    }

    /**
     * Remove the specified resource from storage.
     */
    public function destroy(string $id)
    {
        $this->settingService->delete((int) $id);

        return redirect()->route('settings.index')->with('delete-success', __('success_messages.setting.delete.success'));
    }

    public function staticSetting(Request $request)
    {
        $this->settingService->updateStaticSettings([
            'update_open' => $request->has('update_open'),
            'confirm_place_order' => $request->has('confirm_place_order'),
            'create_new_order_back_office' => $request->has('create_new_order_back_office'),
            'show_unavailable_offers' => $request->has('show_unavailable_offers'),
        ]);

        return redirect()->back();
    }

    public function addZipCode(ZipCodeRequest $request)
    {
        $zipCode = $this->settingService->addZipCode($request->validated());

        return response()->json(['zip_code' => $zipCode->zip_code]);
    }
}
