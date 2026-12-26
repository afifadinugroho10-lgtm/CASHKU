<?php

namespace App\Http\Controllers;

use App\Models\Category;
use Illuminate\Http\Request;
use Illuminate\Validation\Rule;
use Illuminate\Support\Facades\DB;
use Inertia\Inertia;

class CategoryController extends Controller
{
    /**
     * Menampilkan seluruh kategori pengguna.
     */
    public function index(Request $request)
    {
        $categories = $request->user()
            ->categories()
            ->withCount('transactions')
            ->orderBy('type')
            ->orderBy('name')
            ->get();

        return Inertia::render('Categories/Index', [
            'categories' => $categories,
        ]);
    }

    /**
     * Menambahkan kategori.
     */
    public function store(Request $request)
    {
        $user = $request->user();

        $validated = $request->validate([
            'name' => [
                'required',
                'string',
                'max:255',
                Rule::unique('categories', 'name')
                    ->where('user_id', $user->id)
                    ->where('type', $request->input('type')),
            ],

            'type' => [
                'required',
                Rule::in(['income', 'expense']),
            ],

            'icon' => [
                'nullable',
                'string',
                'max:255',
            ],

            'color' => [
                'nullable',
                'regex:/^#[0-9A-Fa-f]{6}$/',
            ],
        ]);

        DB::transaction(function () use ($user, $validated) {
            $user->categories()->create($validated);
        });

        return back()->with('success', 'Kategori berhasil ditambahkan.');
    }

    /**
     * Memperbarui kategori.
     */
    public function update(Request $request, $id)
    {
        $user = $request->user();

        $category = $user->categories()->findOrFail($id);

        $validated = $request->validate([
            'name' => [
                'required',
                'string',
                'max:255',
                Rule::unique('categories', 'name')
                    ->where('user_id', $user->id)
                    ->where('type', $request->input('type'))
                    ->ignore($category->id),
            ],

            'type' => [
                'required',
                Rule::in(['income', 'expense']),
            ],

            'icon' => [
                'nullable',
                'string',
                'max:255',
            ],

            'color' => [
                'nullable',
                'regex:/^#[0-9A-Fa-f]{6}$/',
            ],
        ]);

        // Jenis kategori tidak boleh berubah jika sudah dipakai transaksi.
        if (
            $category->transactions()->exists()
            && $category->type !== $validated['type']
        ) {
            return back()->withErrors([
                'type' => 'Jenis kategori tidak dapat diubah karena sudah digunakan dalam transaksi.',
            ]);
        }

        DB::transaction(function () use ($category, $validated) {
            $category->update($validated);
        });

        return back()->with('success', 'Kategori berhasil diperbarui.');
    }

    /**
     * Menghapus kategori.
     */
    public function destroy(Request $request, $id)
    {
        $category = $request->user()
            ->categories()
            ->findOrFail($id);

        if ($category->transactions()->exists()) {
            return back()->withErrors([
                'category' => 'Kategori tidak dapat dihapus karena masih digunakan dalam transaksi.',
            ]);
        }

        DB::transaction(function () use ($category) {
            $category->delete();
        });

        return back()->with('success', 'Kategori berhasil dihapus.');
    }
}
