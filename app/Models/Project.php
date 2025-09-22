<?php

namespace App\Models;

use Illuminate\Database\Eloquent\Factories\HasFactory;
use Illuminate\Database\Eloquent\Model;

class Project extends Model
{
    use HasFactory;

    protected $fillable = [
        'user_id',
        'name',
        'code',
        'description',
        'status',
        'completed_at',
    ];

    protected $dates = [
        'completed_at',
    ];

    public function user()
    {
        return $this->belongsTo(User::class);
    }

    public function users()
    {
        return $this->belongsToMany(User::class, 'project_users')
                    ->withPivot('role')
                    ->withTimestamps();
    }

    public function epics()
    {
        return $this->hasMany(Epic::class);
    }

    public function sprints()
    {
        return $this->hasMany(Sprint::class);
    }

    public function tasks()
    {
        return $this->hasMany(Task::class);
    }

    public function getTasksCountAttribute()
    {
        return $this->tasks()->count();
    }

    public function getTasksCompletedAttribute()
    {
        return $this->tasks()->where('status', 'done')->count();
    }
} 