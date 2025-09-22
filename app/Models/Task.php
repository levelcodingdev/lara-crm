<?php

namespace App\Models;

use Illuminate\Database\Eloquent\Factories\HasFactory;
use Illuminate\Database\Eloquent\Model;
use Carbon\Carbon;

class Task extends Model
{
    use HasFactory;

    protected $fillable = [
        'project_id',
        'epic_id',
        'sprint_id',
        'user_id',
        'assignee_id',
        'title',
        'short_description',
        'description',
        'priority',
        'estimated_hours',
        'due_date',
        'completed_at',
        'status',
    ];

    protected $dates = [
        'due_date',
        'completed_at',
    ];

    protected $casts = [
        'due_date' => 'date',
        'completed_at' => 'datetime',
        'estimated_hours' => 'decimal:2',
    ];

    public function project()
    {
        return $this->belongsTo(Project::class);
    }

    public function epic()
    {
        return $this->belongsTo(Epic::class);
    }

    public function sprint()
    {
        return $this->belongsTo(Sprint::class);
    }

    public function owner()
    {
        return $this->belongsTo(User::class, 'user_id');
    }

    public function assignee()
    {
        return $this->belongsTo(User::class, 'assignee_id');
    }

    /**
     * Get the due_date as a formatted string for GraphQL
     */
    public function getDueDateAttribute($value)
    {
        return $value ? Carbon::parse($value)->format('Y-m-d') : null;
    }

    /**
     * Get the completed_at as a formatted string for GraphQL
     */
    public function getCompletedAtAttribute($value)
    {
        return $value ? Carbon::parse($value)->format('Y-m-d H:i:s') : null;
    }

    public function comments()
    {
        return $this->hasMany(TaskComment::class);
    }
}
