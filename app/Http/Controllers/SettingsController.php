<?php

namespace App\Http\Controllers;

use Illuminate\Http\Request;
use Illuminate\Support\Facades\Hash;
use Illuminate\Validation\Rules\Password;
use Inertia\Inertia;

class SettingsController extends Controller
{
    public function index(Request $request)
    {
        $user = $request->user();

        return Inertia::render('Settings/Index', [
            'settings' => [
                'currency' => $user->currency ?? 'IDR',
                'date_format' => $user->date_format ?? 'd/m/Y',
                'timezone' => $user->timezone ?? 'Asia/Jakarta',
                'language' => $user->language ?? 'id',
                'notifications_enabled' => (bool) ($user->notifications_enabled ?? true),
            ],
        ]);
    }

    public function updateProfile(Request $request)
    {
        $validated = $request->validate([
            'name' => ['required', 'string', 'max:100'],
            'email' => ['required', 'email', 'max:255', 'unique:users,email,' . $request->user()->id],
        ]);

        $request->user()->update($validated);

        return back()->with('success', 'Profil berhasil diperbarui.');
    }

    public function updatePreferences(Request $request)
    {
        $validated = $request->validate([
            'currency' => ['required', 'in:IDR'],
            'date_format' => ['required', 'in:d/m/Y,Y-m-d,d M Y'],
            'timezone' => ['required', 'in:Asia/Jakarta,Asia/Makassar,Asia/Jayapura'],
            'language' => ['required', 'in:id,en'],
            'notifications_enabled' => ['required', 'boolean'],
        ]);

        $request->user()->update($validated);

        return back()->with('success', 'Preferensi berhasil disimpan.');
    }

    public function updatePassword(Request $request)
    {
        $validated = $request->validate([
            'current_password' => ['required', 'current_password'],
            'password' => [
                'required',
                'confirmed',
                Password::min(8)->mixedCase()->numbers(),
            ],
        ]);

        $request->user()->update([
            'password' => Hash::make($validated['password']),
        ]);

        return back()->with('success', 'Password berhasil diperbarui.');
    }
}
