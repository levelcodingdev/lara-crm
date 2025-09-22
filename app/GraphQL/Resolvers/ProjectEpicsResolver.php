<?php

namespace App\GraphQL\Resolvers;

use App\Models\Epic;

class ProjectEpicsResolver
{
    /**
     * Return all epics for a project, optionally filtered by status.
     */
    public function epics($_, array $args)
    {
        $query = Epic::where('project_id', $args['projectId']);
        if (isset($args['status']) && in_array($args['status'], ['planning', 'active', 'completed'])) {
            $query->where('status', $args['status']);
        }
        return $query
            ->withCount([
                'tasks',
                'tasks as tasks_completed' => function ($q) { $q->where('status', 'done'); }
            ])
            ->orderBy('end_date', 'asc')
            ->get();
    }
} 