<?php

namespace App\GraphQL\Resolvers;

use App\Models\Sprint;
use Illuminate\Support\Facades\Auth;

class SprintDetailResolver
{
    public function sprint($_, array $args)
    {
        $user = Auth::user();
        $sprintId = $args['id'];
        // Only allow access if the user owns the epic this sprint belongs to
        $sprint = Sprint::with(['tasks.owner', 'tasks.assignee', 'tasks.sprint'])
            ->where('id', $sprintId)
            ->firstOrFail();
        // Optionally, check if the user owns the epic
        if ($sprint->epic && $sprint->epic->user_id !== $user->id) {
            abort(403, 'Unauthorized');
        }
        return $sprint;
    }
} 