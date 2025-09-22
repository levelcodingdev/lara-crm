<?php

namespace App\GraphQL\Resolvers;

use App\Models\Project;
use App\Models\Task;
use App\Models\Epic;
use App\Models\Sprint;
use Illuminate\Support\Facades\Auth;

class ProjectTasksResolver
{
    public function tasks($root, array $args)
    {
        $projectId = $args['projectId'];
        $project = Project::findOrFail($projectId);
        $activeEpics = $project->epics()->where('status', 'active')->get();
        $taskIds = [];

        foreach ($activeEpics as $epic) {
            $activeSprints = $epic->sprints()->where('status', 'active')->pluck('id');
            if ($activeSprints->count() > 0) {
                // Only tasks from active sprints
                $sprintTaskIds = Task::whereIn('sprint_id', $activeSprints)->pluck('id');
                $taskIds = array_merge($taskIds, $sprintTaskIds->toArray());
            } else {
                // All tasks from the epic
                $epicTaskIds = $epic->tasks()->pluck('id');
                $taskIds = array_merge($taskIds, $epicTaskIds->toArray());
            }
        }

        $tasks = Task::whereIn('id', $taskIds)
            ->with(['epic', 'sprint', 'assignee', 'owner'])
            ->orderBy('created_at', 'desc')
            ->get();

        return $tasks;
    }
} 