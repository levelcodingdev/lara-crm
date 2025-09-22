<?php

namespace App\GraphQL\Mutations;

use App\Models\Project;
use App\Models\User;
use Illuminate\Support\Facades\Auth;
use Illuminate\Validation\ValidationException;

class ProjectMutator
{
    public function create($_, array $args)
    {
        $user = Auth::user();
        if (!$user) {
            throw new \Illuminate\Auth\AuthenticationException();
        }
        
        $input = $args['input'];
        
        // Validate that all user_ids exist
        $userIds = $input['user_ids'] ?? [];
        $existingUsers = User::whereIn('id', $userIds)->pluck('id')->toArray();
        
        if (count($existingUsers) !== count($userIds)) {
            throw ValidationException::withMessages([
                'user_ids' => ['One or more selected users do not exist.']
            ]);
        }
        
        $project = Project::create([
            'user_id' => $user->id,
            'name' => $input['name'],
            'description' => $input['description'] ?? null,
            'status' => $input['status'],
        ]);
        
        // Attach users to the project
        if (!empty($userIds)) {
            $project->users()->attach($userIds, ['role' => 'member']);
            // Send notification to each assigned user (except owner)
            foreach ($userIds as $assignedUserId) {
                if ($assignedUserId == $user->id) continue; // skip owner
                $message = "You have been assigned to the project <a href='/project/{$project->id}'>{$project->name}</a>.";
                \App\Models\Notification::create([
                    'sender_id' => $user->id,
                    'receiver_id' => $assignedUserId,
                    'project_id' => $project->id,
                    'message' => $message,
                ]);
            }
        }
        
        // Also attach the project owner if not already included
        if (!in_array($user->id, $userIds)) {
            $project->users()->attach($user->id, ['role' => 'owner']);
        }
        
        return $project->load('users');
    }

    public function delete($_, array $args)
    {
        $user = Auth::user();
        $project = Project::find($args['id']);
        if (!$project) return false;
        if ($project->user_id !== $user->id) {
            throw new \Exception('You do not have permission to delete this project.');
        }
        $project->delete();
        return true;
    }

    public function update($_, array $args)
    {
        $user = Auth::user();
        $project = Project::findOrFail($args['id']);
        if ($project->user_id !== $user->id) {
            throw new \Exception('You do not have permission to update this project.');
        }
        $input = $args['input'];
        $fields = ['name', 'description', 'status'];
        foreach ($fields as $field) {
            if (array_key_exists($field, $input)) {
                $project->$field = $input[$field];
            }
        }
        $project->save();
        
        // Handle team member updates if user_ids are provided
        if (isset($input['user_ids'])) {
            $userIds = $input['user_ids'];
            
            // Validate that all user_ids exist
            $existingUsers = User::whereIn('id', $userIds)->pluck('id')->toArray();
            
            if (count($existingUsers) !== count($userIds)) {
                throw ValidationException::withMessages([
                    'user_ids' => ['One or more selected users do not exist.']
                ]);
            }
            
            // Get current team members
            $currentUserIds = $project->users()->pluck('users.id')->toArray();
            
            // Find users to add (new members)
            $usersToAdd = array_diff($userIds, $currentUserIds);
            
            // Find users to remove (removed members)
            $usersToRemove = array_diff($currentUserIds, $userIds);
            
            // Add new team members
            if (!empty($usersToAdd)) {
                $project->users()->attach($usersToAdd, ['role' => 'member']);
                
                // Send notifications to new team members
                foreach ($usersToAdd as $newUserId) {
                    if ($newUserId == $user->id) continue; // skip owner
                    $message = "You have been added to the project <a href='/project/{$project->id}'>{$project->name}</a>.";
                    \App\Models\Notification::create([
                        'sender_id' => $user->id,
                        'receiver_id' => $newUserId,
                        'project_id' => $project->id,
                        'message' => $message,
                    ]);
                }
            }
            
            // Remove team members
            if (!empty($usersToRemove)) {
                $project->users()->detach($usersToRemove);
                
                // Send notifications to removed team members
                foreach ($usersToRemove as $removedUserId) {
                    if ($removedUserId == $user->id) continue; // skip owner
                    $message = "You have been removed from the project <a href='/project/{$project->id}'>{$project->name}</a>.";
                    \App\Models\Notification::create([
                        'sender_id' => $user->id,
                        'receiver_id' => $removedUserId,
                        'project_id' => $project->id,
                        'message' => $message,
                    ]);
                }
            }
        }
        
        return $project->fresh(['user', 'users']);
    }
} 