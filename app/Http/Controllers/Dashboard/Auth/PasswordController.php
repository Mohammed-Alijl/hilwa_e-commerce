<?php

namespace App\Http\Controllers\Dashboard\Auth;

use App\Http\Controllers\Dashboard\Controller;
use App\Http\Requests\ProfilePasswordUpdateRequest;
use App\Services\ProfileService;
use Illuminate\Http\RedirectResponse;

class PasswordController extends Controller
{
    public function __construct(private ProfileService $profiles)
    {
    }

    /**
     * Update the user's password.
     */
    public function update(ProfilePasswordUpdateRequest $request): RedirectResponse
    {
        $this->profiles->update($request->user()->id, $request->validated());

        return back()->with('status', 'password-updated');
    }
}
