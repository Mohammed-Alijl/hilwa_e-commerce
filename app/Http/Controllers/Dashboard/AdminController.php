<?php

namespace App\Http\Controllers\Dashboard;

use App\Http\Requests\User\LookupRequest;
use App\Http\Requests\User\StoreRequest;
use App\Http\Requests\User\UpdateRequest;
use App\Services\AdminService;

class AdminController extends Controller
{
    public function __construct(private AdminService $adminService)
    {
        $this->middleware('permission:view_user', ['only' => ['index', 'show']]);
        $this->middleware('permission:add_user', ['only' => ['create', 'store']]);
        $this->middleware('permission:edit_user', ['only' => ['edit', 'update']]);
        $this->middleware('permission:delete_user', ['only' => ['destroy']]);
    }

    /**
     * Display a listing of the resource.
     *
     * @return \Illuminate\Http\Response
     */
    public function index()
    {
        $users = $this->adminService->list();
        $rowNumber = 1;

        return view('dashboard.users.index', compact('users', 'rowNumber'));
    }

    /**
     * Show the form for creating a new resource.
     *
     * @return \Illuminate\Http\Response
     */
    public function create()
    {
        return view('dashboard.users.create', $this->adminService->createData());
    }

    /**
     * Store a newly created resource in storage.
     *
     * @param  \Illuminate\Http\Request  $request
     * @return \Illuminate\Http\Response
     */
    public function store(StoreRequest $request)
    {
        $this->adminService->create($request->validated(), $request->file('pic'));

        return redirect()->route('users.index')->with('add-success', __('success_messages.user.add.success'));
    }

    /**
     * Display the specified resource.
     *
     * @param  int  $id
     * @return \Illuminate\Http\Response
     */
    public function show($id)
    {
        return view('dashboard.users.show', $this->adminService->showData((int) $id));
    }

    /**
     * Show the form for editing the specified resource.
     *
     * @param  int  $id
     * @return \Illuminate\Http\Response
     */
    public function edit($id)
    {
        return view('dashboard.users.edit', $this->adminService->editData((int) $id));
    }

    /**
     * Update the specified resource in storage.
     *
     * @param  \Illuminate\Http\Request  $request
     * @param  int  $id
     * @return \Illuminate\Http\Response
     */
    public function update(UpdateRequest $request, $id)
    {
        $this->adminService->update((int) $id, $request->validated(), $request->file('pic'));

        return redirect()->route('users.index')->with('edit-success', __('success_messages.data.edit'));
    }

    /**
     * Remove the specified resource from storage.
     *
     * @param  int  $id
     * @return \Illuminate\Http\Response
     */
    public function destroy(UpdateRequest $request)
    {
        $this->adminService->delete((int) $request->validated('id'));

        return redirect()->back()->with('delete-message', __('success_messages.user.destroy'));

    }

    public function checkEmail(LookupRequest $request)
    {
        $exists = $this->adminService->emailExists($request->validated('email') ?? '');

        return response()->json(['exists' => $exists]);
    }

    public function checkMobile(LookupRequest $request)
    {
        $exists = $this->adminService->mobileExists($request->validated('mobile_number') ?? '');

        return response()->json(['exists' => $exists]);
    }

    public function checkCode(LookupRequest $request)
    {
        $exists = $this->adminService->codeExists($request->validated('code') ?? '');

        return response()->json(['exists' => $exists]);
    }
}
