<?php

namespace App\GraphQL\Resolvers;

use App\Models\TimeEntry;

class TimeEntryResolver
{
    public function list($_, array $args)
    {
        return TimeEntry::with('user')
            ->where('task_id', $args['task_id'])
            ->orderByDesc('created_at')
            ->get();
    }
} 