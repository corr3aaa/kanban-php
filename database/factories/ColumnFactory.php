<?php

namespace Database\Factories;

use App\Models\Board;
use Illuminate\Database\Eloquent\Factories\Factory;

/**
 * @extends \Illuminate\Database\Eloquent\Factories\Factory<\App\Models\Column>
 */
class ColumnFactory extends Factory
{
    public function definition(): array
    {
        return [
            'board_id' => Board::factory(),
            'name' => fake()->randomElement(['To Do', 'In Progress', 'Review', 'Done']),
            'position' => fake()->numberBetween(0, 10),
            'color' => null,
            'is_done_column' => false,
        ];
    }

    public function done(): static
    {
        return $this->state(fn (array $attributes) => [
            'name' => 'Done',
            'is_done_column' => true,
        ]);
    }
}
