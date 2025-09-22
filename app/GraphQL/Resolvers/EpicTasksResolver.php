<?php

namespace App\GraphQL\Resolvers;

use App\Models\Task;
use App\Models\Epic;
use Illuminate\Support\Facades\Auth;

class EpicTasksResolver
{
    /**
     * Create a new class instance.
     */
    public function __construct()
    {
        //
    }

    public function tasks($_, array $args)
    {
        $user = Auth::user();
        $epicId = $args['epicId'];
        $status = $args['status'] ?? null;
        $sprintId = $args['sprintId'] ?? null;
        
        // Verify that the epic belongs to the user
        $epic = Epic::where('id', $epicId)
                   ->where('user_id', $user->id)
                   ->firstOrFail();
        
        $query = Task::where('epic_id', $epicId);
        
        // Filter by status if provided
        if ($status) {
            $query->where('status', $status);
        }
        
        // Filter by sprint if provided
        if ($sprintId) {
            $query->where('sprint_id', $sprintId);
        }
        
        return $query->with(['owner', 'assignee', 'sprint'])
                    ->orderBy('priority', 'desc')
                    ->orderBy('created_at', 'desc')
                    ->get();
    }
}
