<?php

namespace App\GraphQL\Mutations;

use App\Models\Sprint;
use App\Models\Epic;
use Illuminate\Support\Facades\Auth;
use Carbon\Carbon;

class SprintMutator
{
    /**
     * Create a new class instance.
     */
    public function __construct()
    {
        //
    }

    public function create($_, array $args)
    {
        $user = Auth::user();
        $input = $args['input'];
        
        // Verify that the epic belongs to the user
        $epic = Epic::where('id', $input['epic_id'])
                   ->where('user_id', $user->id)
                   ->firstOrFail();
        
        // Verify that the project_id matches the epic's project_id
        if ($epic->project_id != $input['project_id']) {
            throw new \Exception('Project ID does not match the epic\'s project');
        }
        
        $sprint = Sprint::create([
            'project_id' => $input['project_id'],
            'epic_id' => $input['epic_id'],
            'name' => $input['name'],
            'description' => $input['description'] ?? null,
            'start_date' => $input['start_date'] ? Carbon::parse($input['start_date']) : null,
            'end_date' => $input['end_date'] ? Carbon::parse($input['end_date']) : null,
            'status' => 'planning',
        ]);
        
        return $sprint;
    }

    public function delete($_, array $args)
    {
        $user = Auth::user();
        $sprint = Sprint::find($args['id']);
        if (!$sprint) return false;
        $epic = $sprint->epic;
        if (!$epic || $epic->user_id !== $user->id) {
            throw new \Exception('You do not have permission to delete this sprint.');
        }
        $sprint->delete();
        return true;
    }

    public function update($_, array $args)
    {
        $user = Auth::user();
        $sprint = Sprint::findOrFail($args['id']);
        $epic = $sprint->epic;
        if (!$epic || $epic->user_id !== $user->id) {
            throw new \Exception('You do not have permission to update this sprint.');
        }
        $input = $args['input'];
        $fields = ['name', 'description', 'start_date', 'end_date', 'status'];
        foreach ($fields as $field) {
            if (array_key_exists($field, $input)) {
                if (($field === 'start_date' || $field === 'end_date') && $input[$field]) {
                    $sprint->$field = \Carbon\Carbon::parse($input[$field]);
                } else {
                    $sprint->$field = $input[$field];
                }
            }
        }
        $sprint->save();
        return $sprint->fresh(['epic', 'project', 'tasks']);
    }
}
