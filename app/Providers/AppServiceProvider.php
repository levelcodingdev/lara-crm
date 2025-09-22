<?php

namespace App\Providers;

use Illuminate\Support\ServiceProvider;

class AppServiceProvider extends ServiceProvider
{
    /**
     * Register any application services.
     */
    public function register(): void
    {
        // Register GraphQL resolvers/mutators for task comments
        \App\GraphQL\Resolvers\TaskCommentsResolver::class;
        \App\GraphQL\Mutations\TaskCommentMutator::class;
    }

    /**
     * Bootstrap any application services.
     */
    public function boot(): void
    {
        //
    }
}
