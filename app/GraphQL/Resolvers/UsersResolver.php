<?php

namespace App\GraphQL\Resolvers;

use App\Models\User;
use Illuminate\Support\Facades\Auth;

class UsersResolver
{
    /**
     * Create a new class instance.
     */
    public function __construct()
    {
        //
    }

    public function users($_, array $args)
    {
        // Ensure user is authenticated
        $user = Auth::user();
        
        if (!$user) {
            throw new \Exception('User not authenticated');
        }
        
        // Return all users for task assignment
        // In a real application, you might want to filter this based on permissions
        // For now, we'll return all users
        return User::orderBy('name')->get();
    }

    public function myAssignedTasks()
    {
        $user = Auth::user();
        if (!$user) throw new \Exception('Not authenticated');
        return $user->assignedTasks()->with(['project', 'epic', 'sprint', 'owner'])->get();
    }
}
