<?php

namespace App\GraphQL\Mutations;

use App\Models\Epic;
use Illuminate\Support\Facades\Auth;
use Carbon\Carbon;

class EpicMutator
{
    public function create($_, array $args)
    {
        $user = Auth::user();
        $input = $args['input'];
        $epic = Epic::create([
            'user_id' => $user->id,
            'project_id' => $input['project_id'],
            'name' => $input['name'],
            'description' => $input['description'] ?? null,
            'short_description' => $input['short_description'] ?? null,
            'priority' => $input['priority'],
            'status' => 'planning',
            'end_date' => isset($input['end_date']) && $input['end_date'] ? Carbon::parse($input['end_date']) : null,
            'estimated_hours' => $input['estimated_hours'] ?? null,
        ]);
        return $epic;
    }

    public function update($_, array $args)
    {
        $user = Auth::user();
        $epic = Epic::where('id', $args['id'])
                   ->where('user_id', $user->id)
                   ->firstOrFail();
        
        $input = $args['input'];
        
        // Only update the fields that are provided in EpicUpdateInput
        $epic->update([
            'name' => $input['name'],
            'description' => $input['description'] ?? null,
            'short_description' => $input['short_description'] ?? null,
            'priority' => $input['priority'],
            'status' => $input['status'],
            'end_date' => isset($input['end_date']) && $input['end_date'] ? Carbon::parse($input['end_date']) : null,
            'estimated_hours' => array_key_exists('estimated_hours', $input) ? $input['estimated_hours'] : $epic->estimated_hours,
        ]);
        
        return $epic->fresh();
    }

    public function delete($_, array $args)
    {
        $user = Auth::user();
        $epic = Epic::find($args['id']);
        if (!$epic) return false;
        if ($epic->user_id !== $user->id) {
            throw new \Exception('You do not have permission to delete this epic.');
        }
        $epic->delete();
        return true;
    }
} 