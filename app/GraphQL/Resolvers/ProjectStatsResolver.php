<?php

namespace App\GraphQL\Resolvers;

use App\Models\Project;
use Illuminate\Support\Facades\Auth;

class ProjectStatsResolver
{
    public function stats()
    {
        $user = Auth::user();
        $query = Project::query();
        if ($user) {
            $query->where('user_id', $user->id);
        }
        $total = (clone $query)->count();
        $active = (clone $query)->where('status', '!=', 'done')->count();
        $completed = (clone $query)->where('status', 'done')->count();
        return [
            'active' => $active,
            'completed' => $completed,
            'total' => $total,
        ];
    }
} 