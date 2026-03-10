<?php

namespace Database\Seeders;

use App\Enums\IssuePriority;
use App\Enums\IssueType;
use App\Enums\ProjectRole;
use App\Models\Board;
use App\Models\Column;
use App\Models\Epic;
use App\Models\Issue;
use App\Models\Project;
use App\Models\ProjectMember;
use App\Models\User;
use Illuminate\Database\Seeder;

class DatabaseSeeder extends Seeder
{
    /**
     * Seed the application's database.
     */
    public function run(): void
    {
        $admin = User::factory()->create([
            'name' => 'Admin User',
            'email' => 'admin@example.com',
        ]);

        $developer = User::factory()->create([
            'name' => 'Developer User',
            'email' => 'dev@example.com',
        ]);

        $viewer = User::factory()->create([
            'name' => 'Viewer User',
            'email' => 'viewer@example.com',
        ]);

        $project = Project::factory()->create([
            'name' => 'TaskFlow Demo',
            'key' => 'TF',
            'description' => 'Demo project for TaskFlow Kanban system.',
            'owner_id' => $admin->id,
        ]);

        ProjectMember::factory()->create([
            'project_id' => $project->id,
            'user_id' => $admin->id,
            'role' => ProjectRole::Admin->value,
        ]);

        ProjectMember::factory()->create([
            'project_id' => $project->id,
            'user_id' => $developer->id,
            'role' => ProjectRole::Member->value,
        ]);

        ProjectMember::factory()->create([
            'project_id' => $project->id,
            'user_id' => $viewer->id,
            'role' => ProjectRole::Viewer->value,
        ]);

        $board = Board::factory()->create([
            'project_id' => $project->id,
            'name' => 'Main Board',
        ]);

        $columns = [
            ['name' => 'To Do', 'position' => 0, 'is_done_column' => false],
            ['name' => 'In Progress', 'position' => 1, 'is_done_column' => false],
            ['name' => 'Review', 'position' => 2, 'is_done_column' => false],
            ['name' => 'Done', 'position' => 3, 'is_done_column' => true],
        ];

        $createdColumns = collect($columns)->map(function (array $col) use ($board) {
            return Column::factory()->create([
                'board_id' => $board->id,
                'name' => $col['name'],
                'position' => $col['position'],
                'is_done_column' => $col['is_done_column'],
            ]);
        });

        $epic = Epic::factory()->create([
            'project_id' => $project->id,
            'name' => 'Authentication System',
            'description' => 'All issues related to user authentication.',
            'color' => '#8b5cf6',
        ]);

        $todoColumn = $createdColumns->first();
        $inProgressColumn = $createdColumns->get(1);
        $doneColumn = $createdColumns->last();

        $issues = [
            [
                'title' => 'Setup login page',
                'type' => IssueType::Story->value,
                'priority' => IssuePriority::High->value,
                'story_points' => 5,
                'column_id' => $inProgressColumn->id,
                'assignee_id' => $developer->id,
                'epic_id' => $epic->id,
            ],
            [
                'title' => 'Fix broken logout button',
                'type' => IssueType::Bug->value,
                'priority' => IssuePriority::Highest->value,
                'story_points' => 2,
                'column_id' => $todoColumn->id,
                'assignee_id' => null,
                'epic_id' => null,
            ],
            [
                'title' => 'Write unit tests for auth',
                'type' => IssueType::Task->value,
                'priority' => IssuePriority::Medium->value,
                'story_points' => 3,
                'column_id' => $todoColumn->id,
                'assignee_id' => $developer->id,
                'epic_id' => $epic->id,
            ],
            [
                'title' => 'Design dashboard layout',
                'type' => IssueType::Story->value,
                'priority' => IssuePriority::Low->value,
                'story_points' => 8,
                'column_id' => $doneColumn->id,
                'assignee_id' => $admin->id,
                'epic_id' => null,
                'resolved_at' => now()->subDays(2),
            ],
        ];

        foreach ($issues as $position => $issueData) {
            Issue::factory()->create(array_merge($issueData, [
                'project_id' => $project->id,
                'reporter_id' => $admin->id,
                'position' => $position,
            ]));
        }
    }
}
