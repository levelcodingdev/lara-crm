<?php

namespace App\GraphQL\Mutations;

use App\Models\Task;
use App\Models\Epic;
use App\Models\Sprint;
use App\Models\Project;
use Illuminate\Support\Facades\Auth;
use Carbon\Carbon;

class TaskMutator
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
        
        // Verify that the epic belongs to the user (if epic_id is provided)
        if ($input['epic_id']) {
            $epic = Epic::where('id', $input['epic_id'])
                       ->where('user_id', $user->id)
                       ->firstOrFail();
            
            // Verify that the project_id matches the epic's project_id
            if ($epic->project_id != $input['project_id']) {
                throw new \Exception('Project ID does not match the epic\'s project');
            }
        }
        
        // Verify that the sprint belongs to the epic (if sprint_id is provided)
        if ($input['sprint_id'] && $input['epic_id']) {
            $sprint = Sprint::where('id', $input['sprint_id'])
                           ->where('epic_id', $input['epic_id'])
                           ->firstOrFail();
        }
        
        // Verify that the assignee is a member of the project (if assignee_id is provided)
        if ($input['assignee_id']) {
            $project = Project::where('id', $input['project_id'])
                             ->where('user_id', $user->id)
                             ->firstOrFail();
            
            $isProjectMember = $project->users()->where('user_id', $input['assignee_id'])->exists();
            
            if (!$isProjectMember) {
                throw new \Exception('Assignee must be a member of the project');
            }
        }
        
        $task = Task::create([
            'project_id' => $input['project_id'],
            'epic_id' => $input['epic_id'] ?? null,
            'sprint_id' => $input['sprint_id'] ?? null,
            'user_id' => $user->id, // owner
            'assignee_id' => $input['assignee_id'] ?? null,
            'title' => $input['title'],
            'short_description' => $input['short_description'] ?? null,
            'description' => $input['description'] ?? null,
            'priority' => $input['priority'],
            'estimated_hours' => $input['estimated_hours'] ?? null,
            'due_date' => $input['due_date'] ? Carbon::parse($input['due_date']) : null,
            'status' => 'todo',
        ]);
        
        // Send notification to assignee if provided
        if (!empty($input['assignee_id'])) {
            $message = "You have been assigned to the task <a href='/tasks/{$task->id}' class='font-bold text-blue-700'>{$task->title}</a>.";
            \App\Models\Notification::create([
                'sender_id' => $user->id,
                'receiver_id' => $input['assignee_id'],
                'project_id' => $input['project_id'],
                'message' => $message,
            ]);
        }
        
        return $task;
    }

    private function notifyProjectOwnerOnReview($task, $user, $project, $newStatus)
    {
        if ($newStatus === 'review' && $project->user_id != $user->id) {
            $message = "A task has been moved to review: <a href='/tasks/{$task->id}' class='font-bold text-blue-700'>{$task->title}</a>.";
            \App\Models\Notification::create([
                'sender_id' => $user->id,
                'receiver_id' => $project->user_id,
                'project_id' => $project->id,
                'message' => $message,
            ]);
        }
    }

    private function notifyAssigneeOnStatusChange($task, $user, $project, $oldStatus, $newStatus)
    {
        // Notify assignee when owner changes status from review back to progress/todo
        if (($newStatus === 'progress' || $newStatus === 'todo') && 
            $oldStatus === 'review' && 
            $project->user_id == $user->id && 
            $task->assignee_id && 
            $task->assignee_id != $user->id) {
            
            $statusText = $newStatus === 'progress' ? 'in progress' : 'to do';
            $message = "Your task has been moved back to {$statusText}: <a href='/tasks/{$task->id}' class='font-bold text-blue-700'>{$task->title}</a>.";
            \App\Models\Notification::create([
                'sender_id' => $user->id,
                'receiver_id' => $task->assignee_id,
                'project_id' => $project->id,
                'message' => $message,
            ]);
        }
    }

    public function updateStatusAndOrder($_, array $args)
    {
        $user = Auth::user();
        $task = Task::findOrFail($args['id']);

        // Check if the user is the owner or a project member
        $project = $task->project;
        $isProjectMember = $project->users()->where('user_id', $user->id)->exists() || $project->user_id == $user->id;
        if (!$isProjectMember) {
            throw new \Exception('You do not have permission to update this task.');
        }

        $oldStatus = $task->status;
        $task->status = $args['status'];
        $task->order = $args['order'];
        $task->save();

        // Notify project owner if task moved to review
        $this->notifyProjectOwnerOnReview($task, $user, $project, $args['status']);
        
        // Notify assignee if owner changes status from review back to progress/todo
        $this->notifyAssigneeOnStatusChange($task, $user, $project, $oldStatus, $args['status']);

        return $task;
    }

    public function update($_, array $args)
    {
        $user = Auth::user();
        $task = Task::findOrFail($args['id']);

        // Check if the user is the owner or a project member
        $project = $task->project;
        $isProjectMember = $project->users()->where('user_id', $user->id)->exists() || $project->user_id == $user->id;
        if (!$isProjectMember) {
            throw new \Exception('You do not have permission to update this task.');
        }

        $input = $args['input'];
        $fields = [
            'title', 'short_description', 'description', 'priority', 'estimated_hours', 'due_date', 'status', 'assignee_id', 'sprint_id'
        ];
        $assigneeChanged = false;
        $newAssigneeId = $task->assignee_id;
        $oldAssigneeId = $task->assignee_id;
        $oldStatus = $task->status;
        $newStatus = $oldStatus;
        foreach ($fields as $field) {
            if (array_key_exists($field, $input)) {
                if ($field === 'due_date' && $input[$field]) {
                    $task->$field = Carbon::parse($input[$field]);
                } else {
                    if ($field === 'assignee_id' && $input[$field] != $task->assignee_id) {
                        $assigneeChanged = true;
                        $newAssigneeId = $input[$field];
                    }
                    if ($field === 'status') {
                        $newStatus = $input[$field];
                    }
                    $task->$field = $input[$field];
                }
            }
        }
        $task->save();
        // Notify project owner if task moved to review
        $this->notifyProjectOwnerOnReview($task, $user, $project, $newStatus);
        
        // Notify assignee if owner changes status from review back to progress/todo
        $this->notifyAssigneeOnStatusChange($task, $user, $project, $oldStatus, $newStatus);
        
        if ($assigneeChanged) {
            if (!empty($newAssigneeId)) {
                $message = "You have been assigned to the task <a href='/tasks/{$task->id}' class='font-bold text-blue-700'>{$task->title}</a>.";
                \App\Models\Notification::create([
                    'sender_id' => $user->id,
                    'receiver_id' => $newAssigneeId,
                    'project_id' => $task->project_id,
                    'message' => $message,
                ]);
            }
            if (!empty($oldAssigneeId) && $oldAssigneeId != $newAssigneeId) {
                $message = "You have been unassigned from the task <a href='/tasks/{$task->id}' class='font-bold text-blue-700'>{$task->title}</a>.";
                \App\Models\Notification::create([
                    'sender_id' => $user->id,
                    'receiver_id' => $oldAssigneeId,
                    'project_id' => $task->project_id,
                    'message' => $message,
                ]);
            }
        }
        return $task->fresh(['owner', 'assignee', 'sprint', 'project']);
    }

    public function createTimeEntry($_, array $args)
    {


        $input = $args['input'];
        $user = Auth::user();
        $task = Task::findOrFail($input['task_id']);
        
        $entry = new \App\Models\TimeEntry();
        $entry->task_id = $input['task_id'];
        $entry->project_id = $task->project_id;
        $entry->epic_id = $task?->project_id ?? null;
        $entry->sprint_id = $task?->sprint_id ?? null;
        $entry->duration = $input['duration'];
        $entry->description = $input['description'] ?? null;
        $entry->user_id = auth()->id();
        $entry->save();
        return $entry;
    }

    public function deleteTimeEntry($_, array $args)
    {
        $entry = \App\Models\TimeEntry::find($args['id']);
        if (!$entry) return false;
        $entry->delete();
        return true;
    }

    public function delete($_, array $args)
    {
        $user = Auth::user();
        $task = Task::find($args['id']);
        if (!$task) return false;
        $project = $task->project;
        $isProjectMember = $project->users()->where('user_id', $user->id)->exists() || $project->user_id == $user->id;
        if (!$isProjectMember) {
            throw new \Exception('You do not have permission to delete this task.');
        }
        $task->delete();
        return true;
    }
}
