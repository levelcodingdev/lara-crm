<?php

namespace App\GraphQL\Resolvers;

use App\Models\Project;
use Illuminate\Support\Facades\Auth;

class ProjectsResolver
{
    public function projects()
    {
        $user = Auth::user();
        if (!$user) {
            throw new \Illuminate\Auth\AuthenticationException();
        }

        $owned = Project::where('user_id', $user->id);
        $assigned = Project::whereHas('users', function ($q) use ($user) {
            $q->where('user_id', $user->id);
        });

        $projects = $owned->union($assigned)->with(['user', 'users'])->get()->unique('id')->values();
        return $projects;
    }
} 