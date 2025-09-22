<?php

namespace App\GraphQL\Resolvers;

use App\Models\Task;
use Illuminate\Support\Facades\Auth;

class TaskDetailResolver
{
    public function task($_, array $args)
    {
        $user = Auth::user();
        $task = Task::with(['owner', 'assignee', 'epic', 'sprint', 'project'])
            ->findOrFail($args['id']);
        return $task;
    }
} 