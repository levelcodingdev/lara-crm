<?php

namespace App\GraphQL\Resolvers;

use App\Models\Notification;

class NotificationResolver
{
    public function forUser($_, array $args)
    {
        $userId = $args['user_id'];
        return Notification::where('receiver_id', $userId)
            ->whereNull('read_at')
            ->orderBy('created_at', 'desc')
            ->get();
    }

    public function markAllAsRead($_, array $args)
    {
        $userId = $args['user_id'];
        $count = \App\Models\Notification::where('receiver_id', $userId)
            ->whereNull('read_at')
            ->update(['read_at' => now()]);
        return $count;
    }
} 