<?php

namespace App\GraphQL\Resolvers;

use App\Models\Task;
use App\Models\TaskComment;

class TaskCommentsResolver
{
    public function taskComments($_, array $args)
    {
        $taskId = $args['task_id'];
        return TaskComment::where('task_id', $taskId)->with('user')->orderBy('created_at', 'asc')->get();
    }
} 