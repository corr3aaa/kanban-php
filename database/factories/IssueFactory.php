<?php

namespace Database\Factories;

use App\Enums\IssuePriority;
use App\Enums\IssueType;
use App\Models\Column;
use App\Models\Project;
use App\Models\User;
use Illuminate\Database\Eloquent\Factories\Factory;

/**
 * @extends \Illuminate\Database\Eloquent\Factories\Factory<\App\Models\Issue>
 */
class IssueFactory extends Factory
{
    public function definition(): array
    {
        return [
            'project_id' => Project::factory(),
            'column_id' => null,
            'epic_id' => null,
            'reporter_id' => User::factory(),
            'assignee_id' => null,
            'title' => fake()->sentence(6, false),
            'description' => fake()->optional()->paragraphs(2, true),
            'type' => fake()->randomElement(IssueType::cases())->value,
            'priority' => fake()->randomElement(IssuePriority::cases())->value,
            'story_points' => fake()->optional()->randomElement([1, 2, 3, 5, 8, 13, 21]),
            'position' => fake()->numberBetween(0, 1000),
            'resolved_at' => null,
        ];
    }

    public function resolved(): static
    {
        return $this->state(fn (array $attributes) => [
            'resolved_at' => now(),
        ]);
    }

    public function inColumn(Column $column): static
    {
        return $this->state(fn (array $attributes) => [
            'column_id' => $column->id,
            'project_id' => $column->board->project_id,
        ]);
    }
}
