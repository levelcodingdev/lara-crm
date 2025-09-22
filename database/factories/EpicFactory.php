<?php

namespace Database\Factories;

use App\Models\User;
use App\Models\Project;
use Illuminate\Database\Eloquent\Factories\Factory;

/**
 * @extends \Illuminate\Database\Eloquent\Factories\Factory<\App\Models\Epic>
 */
class EpicFactory extends Factory
{
    /**
     * Define the model's default state.
     *
     * @return array<string, mixed>
     */
    public function definition(): array
    {
        $epicTypes = [
            'User Authentication & Authorization',
            'Dashboard & Analytics',
            'Payment Processing',
            'User Management',
            'Content Management',
            'Reporting & Analytics',
            'Mobile App Development',
            'API Integration',
            'Database Design',
            'UI/UX Implementation',
            'Testing & Quality Assurance',
            'Performance Optimization',
            'Security Implementation',
            'Deployment & DevOps',
            'Documentation',
            'Third-party Integrations',
            'Notification System',
            'Search & Filtering',
            'Data Import/Export',
            'Backup & Recovery'
        ];

        $epicName = fake()->randomElement($epicTypes);
        $priority = fake()->randomElement(['low', 'medium', 'high', 'critical']);
        $status = fake()->randomElement(['planning', 'active', 'completed']);
        
        $startDate = fake()->dateTimeBetween('-3 months', '+1 month');
        $endDate = (clone $startDate)->modify('+' . fake()->numberBetween(14, 120) . ' days');

        return [
            'user_id' => User::factory(),
            'project_id' => Project::factory(),
            'name' => $epicName,
            'description' => fake()->paragraph(4),
            'short_description' => fake()->sentence(),
            'priority' => $priority,
            'start_date' => $startDate,
            'end_date' => $endDate,
            'status' => $status,
        ];
    }

    /**
     * Indicate that the epic is in planning.
     */
    public function planning(): static
    {
        return $this->state(fn (array $attributes) => [
            'status' => 'planning',
            'start_date' => fake()->dateTimeBetween('+1 month', '+3 months'),
            'end_date' => fake()->dateTimeBetween('+3 months', '+6 months'),
        ]);
    }

    /**
     * Indicate that the epic is active.
     */
    public function active(): static
    {
        return $this->state(fn (array $attributes) => [
            'status' => 'active',
            'start_date' => fake()->dateTimeBetween('-2 months', 'now'),
            'end_date' => fake()->dateTimeBetween('now', '+3 months'),
        ]);
    }

    /**
     * Indicate that the epic is completed.
     */
    public function completed(): static
    {
        return $this->state(fn (array $attributes) => [
            'status' => 'completed',
            'start_date' => fake()->dateTimeBetween('-6 months', '-1 month'),
            'end_date' => fake()->dateTimeBetween('-1 month', 'now'),
        ]);
    }

    /**
     * Indicate that the epic is high priority.
     */
    public function highPriority(): static
    {
        return $this->state(fn (array $attributes) => [
            'priority' => 'high',
        ]);
    }

    /**
     * Indicate that the epic is critical priority.
     */
    public function criticalPriority(): static
    {
        return $this->state(fn (array $attributes) => [
            'priority' => 'critical',
        ]);
    }
} 