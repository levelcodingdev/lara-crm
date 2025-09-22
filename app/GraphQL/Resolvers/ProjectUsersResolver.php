<?php

namespace App\GraphQL\Resolvers;

use App\Models\Project;
use Illuminate\Support\Facades\Auth;
use App\Models\User;

class ProjectUsersResolver
{
    public function users($_, array $args)
    {
        $user = Auth::user();
        if (!$user) {
            throw new \Illuminate\Auth\AuthenticationException();
        }

        $projectId = $args['projectId'];
        
        // Get the project and ensure the user has access to it
        $project = Project::where('id', $projectId)
                         ->where('user_id', $user->id)
                         ->firstOrFail();
        
        // Return the users assigned to this project
        $users = $project->users;
        // Attach totalTimeTracked to each user
        foreach ($users as $user) {
            $user->totalTimeTracked = $user->timeEntries()
                ->where('project_id', $project->id)
                ->sum('duration');
        }
        return $users;
    }

    public function usersTime($_, array $args)
    {
        $project = \App\Models\Project::findOrFail($args['project_id']);
        $users = $project->users;
        $month = $args['month'] ?? null;
        foreach ($users as $user) {
            $query = $user->timeEntries()->where('project_id', $project->id);
            if ($month) {
                $query->whereRaw('DATE_FORMAT(created_at, "%Y-%m") = ?', [$month]);
            }
            $user->totalTimeTracked = $query->sum('duration');
        }
        return $users;
    }
} 