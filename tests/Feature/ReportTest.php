<?php

use App\Models\Board;
use App\Models\Column;
use App\Models\Project;
use App\Models\ProjectMember;
use App\Models\User;

// ── Index ──────────────────────────────────────────────────────────────────────

it('guests are redirected from reports index', function () {
    $project = Project::factory()->create();

    $this->get("/projects/{$project->id}/reports")
        ->assertRedirect(route('login'));
});

it('project member can view the reports page', function () {
    $user = User::factory()->create();
    $project = Project::factory()->create();
    ProjectMember::factory()->create([
        'project_id' => $project->id,
        'user_id' => $user->id,
        'role' => 'member',
    ]);

    // Create a board + column so the report query doesn't fail
    $board = Board::factory()->create(['project_id' => $project->id]);
    Column::factory()->create([
        'board_id' => $board->id,
        'is_done_column' => true,
    ]);

    $this->actingAs($user)
        ->get("/projects/{$project->id}/reports")
        ->assertOk()
        ->assertInertia(
            fn ($page) => $page->component('projects/reports')
                ->has('project')
                ->has('throughput')
                ->has('leadTimeData')
                ->has('burndown')
                ->has('totalPoints')
                ->has('issuesByType')
                ->has('issuesByPriority'),
        );
});

it('non-member cannot view reports', function () {
    $user = User::factory()->create();
    $project = Project::factory()->create();
    $board = Board::factory()->create(['project_id' => $project->id]);
    Column::factory()->create(['board_id' => $board->id, 'is_done_column' => true]);

    $this->actingAs($user)
        ->get("/projects/{$project->id}/reports")
        ->assertForbidden();
});
