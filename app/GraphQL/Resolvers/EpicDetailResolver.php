<?php

namespace App\GraphQL\Resolvers;

use App\Models\Epic;
use Illuminate\Support\Facades\Auth;

class EpicDetailResolver
{
    public function epic($_, array $args)
    {
        $user = Auth::user();
        $epicId = $args['id'];
        
        return Epic::where('id', $epicId)
                   ->where('user_id', $user->id)
                   ->withCount([
                       'tasks',
                       'sprints',
                       'tasks as tasks_completed' => function ($query) {
                           $query->where('status', 'done');
                       }
                   ])
                   ->firstOrFail();
    }
} 