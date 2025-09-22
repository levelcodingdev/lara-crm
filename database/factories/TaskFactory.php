<?php

namespace Database\Factories;

use App\Models\User;
use App\Models\Project;
use App\Models\Epic;
use App\Models\Sprint;
use Illuminate\Database\Eloquent\Factories\Factory;

/**
 * @extends \Illuminate\Database\Eloquent\Factories\Factory<\App\Models\Task>
 */
class TaskFactory extends Factory
{
    /**
     * Define the model's default state.
     *
     * @return array<string, mixed>
     */
    public function definition(): array
    {
        $taskTypes = [
            'Implement user registration flow',
            'Create login authentication system',
            'Design database schema',
            'Build API endpoints',
            'Create responsive UI components',
            'Write unit tests',
            'Set up CI/CD pipeline',
            'Configure deployment environment',
            'Create documentation',
            'Implement error handling',
            'Add logging functionality',
            'Optimize database queries',
            'Create admin dashboard',
            'Implement search functionality',
            'Add file upload feature',
            'Create reporting system',
            'Implement notifications',
            'Add data validation',
            'Create user profile page',
            'Implement payment processing',
            'Add email notifications',
            'Create mobile responsive design',
            'Implement caching system',
            'Add analytics tracking',
            'Create backup system',
            'Implement security features',
            'Add multi-language support',
            'Create data export feature',
            'Implement real-time updates',
            'Add user permissions system'
        ];

        $taskTitle = fake()->randomElement($taskTypes);
        $priority = fake()->randomElement(['low', 'medium', 'high', 'critical']);
        $status = fake()->randomElement(['todo', 'in_progress', 'review', 'done']);
        $estimatedHours = fake()->randomFloat(1, 0.5, 16.0);
        
        $dueDate = fake()->dateTimeBetween('now', '+2 months');
        $completedAt = $status === 'done' ? fake()->dateTimeBetween('-1 month', 'now') : null;

        return [
            'project_id' => Project::factory(),
            'epic_id' => Epic::factory(),
            'sprint_id' => Sprint::factory(),
            'user_id' => User::factory(),
            'assignee_id' => User::factory(),
            'title' => $taskTitle,
            'short_description' => fake()->sentence(),
            'description' => fake()->paragraph(3),
            'priority' => $priority,
            'estimated_hours' => $estimatedHours,
            'due_date' => $dueDate,
            'status' => $status,
            'completed_at' => $completedAt,
        ];
    }

    /**
     * Indicate that the task is to do.
     */
    public function todo(): static
    {
        return $this->state(fn (array $attributes) => [
            'status' => 'todo',
            'completed_at' => null,
        ]);
    }

    /**
     * Indicate that the task is in progress.
     */
    public function inProgress(): static
    {
        return $this->state(fn (array $attributes) => [
            'status' => 'in_progress',
            'completed_at' => null,
        ]);
    }

    /**
     * Indicate that the task is in review.
     */
    public function review(): static
    {
        return $this->state(fn (array $attributes) => [
            'status' => 'review',
            'completed_at' => null,
        ]);
    }

    /**
     * Indicate that the task is done.
     */
    public function done(): static
    {
        return $this->state(fn (array $attributes) => [
            'status' => 'done',
            'completed_at' => fake()->dateTimeBetween('-1 month', 'now'),
        ]);
    }

    /**
     * Indicate that the task is high priority.
     */
    public function highPriority(): static
    {
        return $this->state(fn (array $attributes) => [
            'priority' => 'high',
        ]);
    }

    /**
     * Indicate that the task is critical priority.
     */
    public function criticalPriority(): static
    {
        return $this->state(fn (array $attributes) => [
            'priority' => 'critical',
        ]);
    }

    /**
     * Create a quick task (0.5-2 hours).
     */
    public function quick(): static
    {
        return $this->state(fn (array $attributes) => [
            'estimated_hours' => fake()->randomFloat(1, 0.5, 2.0),
        ]);
    }

    /**
     * Create a medium task (2-8 hours).
     */
    public function medium(): static
    {
        return $this->state(fn (array $attributes) => [
            'estimated_hours' => fake()->randomFloat(1, 2.0, 8.0),
        ]);
    }

    /**
     * Create a large task (8-16 hours).
     */
    public function large(): static
    {
        return $this->state(fn (array $attributes) => [
            'estimated_hours' => fake()->randomFloat(1, 8.0, 16.0),
        ]);
    }
} 