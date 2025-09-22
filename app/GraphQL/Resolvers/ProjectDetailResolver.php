<?php

namespace App\GraphQL\Resolvers;

use App\Models\Project;
use Illuminate\Support\Facades\Auth;

class ProjectDetailResolver
{
    public function project($_, array $args)
    {
        $user = Auth::user();
        $projectId = $args['id'];
        
        return Project::where('id', $projectId)
            ->where(function($query) use ($user) {
                $query->where('user_id', $user->id)
                      ->orWhereHas('users', function($q) use ($user) {
                          $q->where('users.id', $user->id);
                      });
            })
            ->with(['user', 'users'])
            ->firstOrFail();
    }
} 