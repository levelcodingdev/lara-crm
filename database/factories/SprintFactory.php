<?php

namespace Database\Factories;

use App\Models\Project;
use App\Models\Epic;
use Illuminate\Database\Eloquent\Factories\Factory;

/**
 * @extends \Illuminate\Database\Eloquent\Factories\Factory<\App\Models\Sprint>
 */
class SprintFactory extends Factory
{
    /**
     * Define the model's default state.
     *
     * @return array<string, mixed>
     */
    public function definition(): array
    {
        $sprintNames = [
            'Sprint 1 - Foundation',
            'Sprint 2 - Core Features',
            'Sprint 3 - User Interface',
            'Sprint 4 - Integration',
            'Sprint 5 - Testing',
            'Sprint 6 - Optimization',
            'Sprint 7 - Documentation',
            'Sprint 8 - Deployment',
            'Sprint 9 - Bug Fixes',
            'Sprint 10 - Final Polish',
            'Alpha Sprint',
            'Beta Sprint',
            'Release Sprint',
            'Hotfix Sprint',
            'Feature Sprint'
        ];

        $sprintName = fake()->randomElement($sprintNames);
        $status = fake()->randomElement(['planning', 'active', 'completed']);
        
        $startDate = fake()->dateTimeBetween('-2 months', '+1 month');
        // Add 7-21 days to startDate for endDate
        $endDate = (clone $startDate)->modify('+' . fake()->numberBetween(7, 21) . ' days');

        return [
            'project_id' => Project::factory(),
            'epic_id' => Epic::factory(),
            'name' => $sprintName,
            'description' => fake()->paragraph(2),
            'start_date' => $startDate,
            'end_date' => $endDate,
            'status' => $status,
            'completed_at' => $status === 'completed' ? fake()->dateTimeBetween($startDate, $endDate) : null,
        ];
    }

    /**
     * Indicate that the sprint is in planning.
     */
    public function planning(): static
    {
        return $this->state(fn (array $attributes) => [
            'status' => 'planning',
            'start_date' => fake()->dateTimeBetween('+1 week', '+2 weeks'),
            'end_date' => fake()->dateTimeBetween('+3 weeks', '+4 weeks'),
            'completed_at' => null,
        ]);
    }

    /**
     * Indicate that the sprint is active.
     */
    public function active(): static
    {
        return $this->state(fn (array $attributes) => [
            'status' => 'active',
            'start_date' => fake()->dateTimeBetween('-1 week', 'now'),
            'end_date' => fake()->dateTimeBetween('now', '+2 weeks'),
            'completed_at' => null,
        ]);
    }

    /**
     * Indicate that the sprint is completed.
     */
    public function completed(): static
    {
        return $this->state(fn (array $attributes) => [
            'status' => 'completed',
            'start_date' => fake()->dateTimeBetween('-4 weeks', '-2 weeks'),
            'end_date' => fake()->dateTimeBetween('-2 weeks', '-1 week'),
            'completed_at' => fake()->dateTimeBetween('-2 weeks', '-1 week'),
        ]);
    }

    /**
     * Create a short sprint (1 week).
     */
    public function short(): static
    {
        return $this->state(fn (array $attributes) => [
            'start_date' => fake()->dateTimeBetween('now', '+1 week'),
            'end_date' => fake()->dateTimeBetween('+1 week', '+2 weeks'),
        ]);
    }

    /**
     * Create a long sprint (3-4 weeks).
     */
    public function long(): static
    {
        return $this->state(fn (array $attributes) => [
            'start_date' => fake()->dateTimeBetween('now', '+1 week'),
            'end_date' => fake()->dateTimeBetween('+3 weeks', '+4 weeks'),
        ]);
    }
} 