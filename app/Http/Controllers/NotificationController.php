<?php

namespace App\Http\Controllers;

use Illuminate\Http\Request;
use Illuminate\Notifications\DatabaseNotification;
use Inertia\Inertia;

class NotificationController extends Controller
{
    public function index(Request $request)
    {
        $user = $request->user();

        $notifications = $user->notifications()
            ->latest()
            ->get()
            ->map(function ($notification) {
                $data = $notification->data;

                return [
                    'id' => $notification->id,
                    'title' => $data['title'] ?? 'Notifikasi CASHKU',
                    'message' => $data['message'] ?? 'Ada informasi baru untuk Anda.',
                    'type' => $data['type'] ?? 'info',
                    'read_at' => $notification->read_at,
                    'created_at' => $notification->created_at,
                ];
            });

        return Inertia::render('Notifications/Index', [
            'notifications' => $notifications,
            'summary' => [
                'total' => $notifications->count(),
                'unread' => $notifications->whereNull('read_at')->count(),
                'read' => $notifications->whereNotNull('read_at')->count(),
            ],
        ]);
    }

    public function markAsRead(Request $request, string $id)
    {
        $notification = $request->user()
            ->notifications()
            ->where('id', $id)
            ->firstOrFail();

        if (is_null($notification->read_at)) {
            $notification->markAsRead();
        }

        return back()->with('success', 'Notifikasi berhasil ditandai dibaca.');
    }

    public function markAllAsRead(Request $request)
    {
        $request->user()
            ->unreadNotifications()
            ->update([
                'read_at' => now(),
            ]);

        return back()->with('success', 'Semua notifikasi sudah dibaca.');
    }

    public function destroy(Request $request, string $id)
    {
        $notification = $request->user()
            ->notifications()
            ->where('id', $id)
            ->firstOrFail();

        $notification->delete();

        return back()->with('success', 'Notifikasi berhasil dihapus.');
    }

    public function clearRead(Request $request)
    {
        $request->user()
            ->readNotifications()
            ->delete();

        return back()->with('success', 'Notifikasi yang sudah dibaca berhasil dihapus.');
    }
}
