<?php

namespace App\GraphQL\Resolvers;

use App\Models\Sprint;
use App\Models\Epic;
use Illuminate\Support\Facades\Auth;

class EpicSprintsResolver
{
    /**
     * Create a new class instance.
     */
    public function __construct()
    {
        //
    }

    public function sprints($_, array $args)
    {
        $user = Auth::user();
        $epicId = $args['epicId'];
        $status = $args['status'] ?? null;
        
        // Verify that the epic belongs to the user
        $epic = Epic::where('id', $epicId)
                   ->where('user_id', $user->id)
                   ->firstOrFail();
        
        $query = Sprint::where('epic_id', $epicId);
        
        // Filter by status if provided
        if ($status) {
            $query->where('status', $status);
        }
        
        return $query->orderBy('start_date', 'asc')->get();
    }
}
