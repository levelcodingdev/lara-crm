<?php

namespace Database\Seeders;

use App\Models\User;
use App\Models\Project;
use App\Models\Epic;
use App\Models\Sprint;
use App\Models\Task;
// use Illuminate\Database\Console\Seeds\WithoutModelEvents;
use Illuminate\Database\Seeder;

class DatabaseSeeder extends Seeder
{
    /**
     * Seed the application's database.
     */
    public function run(): void
    {
        // Create test user
        $testUser = User::factory()->create([
            'name' => 'Test User2',
            'email' => 'test2@example.com',
        ]);

        // // Create additional users for assignees
        // $users = User::factory(1)->create();

        // // Create projects for the test user
        // $projects = Project::factory(1)
        //     ->for($testUser)
        //     ->create();

        // // Create epics for each project
        // foreach ($projects as $project) {
        //     $epics = Epic::factory(rand(3, 6))
        //         ->for($testUser)
        //         ->for($project)
        //         ->create();

        //     // Create sprints for each epic
        //     foreach ($epics as $epic) {
        //         $sprints = Sprint::factory(rand(2, 4))
        //             ->for($project)
        //             ->for($epic)
        //             ->create();

        //         // Create tasks for each epic
        //         $tasks = Task::factory(rand(8, 15))
        //             ->for($project)
        //             ->for($epic)
        //             ->for($testUser, 'owner')
        //             ->create();

        //         // Assign some tasks to sprints
        //         foreach ($tasks->take(rand(3, 8)) as $task) {
        //             $task->update([
        //                 'sprint_id' => $sprints->random()->id,
        //                 'assignee_id' => $users->random()->id,
        //             ]);
        //         }

        //         // Assign remaining tasks to random users
        //         foreach ($tasks->skip(rand(3, 8)) as $task) {
        //             $task->update([
        //                 'assignee_id' => $users->random()->id,
        //             ]);
        //         }
        //     }
        // }

        // // Create some completed projects with their data
        // $completedProject = Project::factory()
        //     ->done()
        //     ->for($testUser)
        //     ->create();

        // $completedEpics = Epic::factory(2)
        //     ->completed()
        //     ->for($testUser)
        //     ->for($completedProject)
        //     ->create();

        // foreach ($completedEpics as $epic) {
        //     $completedSprints = Sprint::factory(2)
        //         ->completed()
        //         ->for($completedProject)
        //         ->for($epic)
        //         ->create();

        //     $completedTasks = Task::factory(rand(5, 10))
        //         ->done()
        //         ->for($completedProject)
        //         ->for($epic)
        //         ->for($testUser, 'owner')
        //         ->create();

        //     foreach ($completedTasks as $task) {
        //         $task->update([
        //             'sprint_id' => $completedSprints->random()->id,
        //             'assignee_id' => $users->random()->id,
        //         ]);
        //     }
        // }

        // // Create some planning projects
        // $planningProject = Project::factory()
        //     ->planning()
        //     ->for($testUser)
        //     ->create();

        // $planningEpics = Epic::factory(2)
        //     ->planning()
        //     ->for($testUser)
        //     ->for($planningProject)
        //     ->create();

        // foreach ($planningEpics as $epic) {
        //     $planningSprints = Sprint::factory(2)
        //         ->planning()
        //         ->for($planningProject)
        //         ->for($epic)
        //         ->create();

        //     $planningTasks = Task::factory(rand(3, 6))
        //         ->todo()
        //         ->for($planningProject)
        //         ->for($epic)
        //         ->for($testUser, 'owner')
        //         ->create();

        //     foreach ($planningTasks as $task) {
        //         $task->update([
        //             'sprint_id' => $planningSprints->random()->id,
        //             'assignee_id' => $users->random()->id,
        //         ]);
        //     }
        // }

        // // Create some high priority epics and tasks
        // $highPriorityEpic = Epic::factory()
        //     ->highPriority()
        //     ->active()
        //     ->for($testUser)
        //     ->for($projects->first())
        //     ->create();

        // $highPrioritySprint = Sprint::factory()
        //     ->active()
        //     ->for($projects->first())
        //     ->for($highPriorityEpic)
        //     ->create();

        // $highPriorityTasks = Task::factory(5)
        //     ->highPriority()
        //     ->for($projects->first())
        //     ->for($highPriorityEpic)
        //     ->for($testUser, 'owner')
        //     ->create();

        // foreach ($highPriorityTasks as $task) {
        //     $task->update([
        //         'sprint_id' => $highPrioritySprint->id,
        //         'assignee_id' => $users->random()->id,
        //     ]);
        // }

        // // Create some critical priority tasks
        // $criticalTasks = Task::factory(3)
        //     ->criticalPriority()
        //     ->inProgress()
        //     ->for($projects->first())
        //     ->for($epics->first())
        //     ->for($testUser, 'owner')
        //     ->create();

        // foreach ($criticalTasks as $task) {
        //     $task->update([
        //         'assignee_id' => $users->random()->id,
        //     ]);
        // }

        // $this->command->info('Database seeded successfully!');
        // $this->command->info('Test user: test@example.com / password');
        // $this->command->info('Created:');
        // $this->command->info('- ' . User::count() . ' users');
        // $this->command->info('- ' . Project::count() . ' projects');
        // $this->command->info('- ' . Epic::count() . ' epics');
        // $this->command->info('- ' . Sprint::count() . ' sprints');
        // $this->command->info('- ' . Task::count() . ' tasks');
    }
}
