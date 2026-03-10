<?php

namespace Database\Factories;

use App\Models\Issue;
use App\Models\User;
use Illuminate\Database\Eloquent\Factories\Factory;

/**
 * @extends \Illuminate\Database\Eloquent\Factories\Factory<\App\Models\TimeLog>
 */
class TimeLogFactory extends Factory
{
    public function definition(): array
    {
        return [
            'issue_id' => Issue::factory(),
            'user_id' => User::factory(),
            'minutes' => fake()->randomElement([15, 30, 60, 90, 120, 180, 240, 480]),
            'description' => fake()->optional()->sentence(),
            'logged_date' => fake()->dateTimeBetween('-1 month', 'now'),
        ];
    }
}
