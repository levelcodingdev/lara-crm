<?php

namespace App\GraphQL\Resolvers;

use App\Models\Task;
use App\Models\Sprint;
use Illuminate\Support\Facades\Auth;

class SprintTasksResolver
{
    public function tasksBySprint($_, array $args)
    {
        $user = Auth::user();
        $sprintId = $args['sprintId'];
        $status = $args['status'] ?? null;

        $sprint = Sprint::findOrFail($sprintId);
        // Optionally, check if the user owns the epic
        if ($sprint->epic && $sprint->epic->user_id !== $user->id) {
            abort(403, 'Unauthorized');
        }

        $query = Task::where('sprint_id', $sprintId);
        if ($status) {
            $query->where('status', $status);
        }
        return $query->with(['owner', 'assignee', 'sprint'])
                    ->orderBy('priority', 'desc')
                    ->orderBy('created_at', 'desc')
                    ->get();
    }
} 