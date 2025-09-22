<?php

namespace Database\Factories;

use App\Models\User;
use Illuminate\Database\Eloquent\Factories\Factory;

/**
 * @extends \Illuminate\Database\Eloquent\Factories\Factory<\App\Models\Project>
 */
class ProjectFactory extends Factory
{
    /**
     * Define the model's default state.
     *
     * @return array<string, mixed>
     */
    public function definition(): array
    {
        $projectTypes = [
            'E-commerce Platform',
            'Mobile App',
            'Web Application',
            'API Development',
            'Dashboard System',
            'CRM System',
            'Learning Management System',
            'Social Media Platform',
            'Analytics Dashboard',
            'Inventory Management',
            'Booking System',
            'Content Management System',
            'Payment Gateway',
            'Reporting Tool',
            'Customer Portal'
        ];

        $projectName = fake()->randomElement($projectTypes);
        $status = fake()->randomElement(['planning', 'in progress', 'done']);

        return [
            'user_id' => User::factory(),
            'name' => $projectName,
            'description' => fake()->paragraph(3),
            'status' => $status,
            'completed_at' => $status === 'done' ? fake()->dateTimeBetween('-6 months', 'now') : null,
        ];
    }

    /**
     * Indicate that the project is in progress.
     */
    public function inProgress(): static
    {
        return $this->state(fn (array $attributes) => [
            'status' => 'in progress',
            'completed_at' => null,
        ]);
    }

    /**
     * Indicate that the project is done.
     */
    public function done(): static
    {
        return $this->state(fn (array $attributes) => [
            'status' => 'done',
            'completed_at' => fake()->dateTimeBetween('-6 months', 'now'),
        ]);
    }

    /**
     * Indicate that the project is in planning.
     */
    public function planning(): static
    {
        return $this->state(fn (array $attributes) => [
            'status' => 'planning',
            'completed_at' => null,
        ]);
    }
} 