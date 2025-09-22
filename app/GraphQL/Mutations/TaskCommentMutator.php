<?php

namespace App\GraphQL\Mutations;

use App\Models\TaskComment;
use Illuminate\Support\Facades\Auth;

class TaskCommentMutator
{
    public function addTaskComment($_, array $args)
    {
        $user = Auth::user();
        if (!$user) {
            throw new \Exception('Not authenticated');
        }
        $comment = TaskComment::create([
            'task_id' => $args['task_id'],
            'user_id' => $user->id,
            'content' => $args['content'],
        ]);
        $comment->load('user');

        // Notification logic
        $task = $comment->task;
        $task->load('project', 'assignee', 'owner');
        if ($task) {
            $projectOwnerId = $task->project?->user_id;
            $assigneeId = $task->assignee_id;
            $taskTitle = $task->title;
            $taskId = $task->id;
            $message = "A new comment was added to the task <a href='/tasks/{$taskId}' class='font-bold text-blue-700'>{$taskTitle}</a>.";
            // Collect unique recipient IDs (owner and assignee, not the commenter)
            $recipientIds = collect([$projectOwnerId, $assigneeId])
                ->filter(fn($id) => $id && $id != $user->id)
                ->unique();
            foreach ($recipientIds as $recipientId) {
                \App\Models\Notification::create([
                    'sender_id' => $user->id,
                    'receiver_id' => $recipientId,
                    'project_id' => $task->project_id,
                    'message' => $message,
                ]);
            }
        }
        return $comment;
    }
} 