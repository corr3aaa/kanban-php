<?php

use App\Models\Epic;
use App\Models\Project;
use App\Models\ProjectMember;
use App\Models\User;

// ── Helpers ────────────────────────────────────────────────────────────────────

function memberProject(User $user, string $role = 'admin'): Project
{
    $project = Project::factory()->create();
    ProjectMember::factory()->create([
        'project_id' => $project->id,
        'user_id' => $user->id,
        'role' => $role,
    ]);

    return $project;
}

// ── Index ──────────────────────────────────────────────────────────────────────

it('guests are redirected from epics index', function () {
    $project = Project::factory()->create();

    $this->get("/projects/{$project->id}/epics")
        ->assertRedirect(route('login'));
});

it('project member can view the epics page', function () {
    $user = User::factory()->create();
    $project = memberProject($user, 'member');

    $this->actingAs($user)
        ->get("/projects/{$project->id}/epics")
        ->assertOk()
        ->assertInertia(
            fn ($page) => $page->component('projects/epics')
                ->has('project'),
        );
});

it('non-member cannot view the epics page', function () {
    $user = User::factory()->create();
    $project = Project::factory()->create();

    $this->actingAs($user)
        ->get("/projects/{$project->id}/epics")
        ->assertForbidden();
});

// ── Store ──────────────────────────────────────────────────────────────────────

it('admin can create an epic', function () {
    $user = User::factory()->create();
    $project = memberProject($user, 'admin');

    $this->actingAs($user)
        ->post("/projects/{$project->id}/epics", [
            'name' => 'Authentication Overhaul',
        ])
        ->assertRedirect();

    $this->assertDatabaseHas('epics', [
        'project_id' => $project->id,
        'name' => 'Authentication Overhaul',
    ]);
});

it('member can create an epic', function () {
    $user = User::factory()->create();
    $project = memberProject($user, 'member');

    $this->actingAs($user)
        ->post("/projects/{$project->id}/epics", [
            'name' => 'New Feature Epic',
        ])
        ->assertRedirect();

    $this->assertDatabaseHas('epics', [
        'project_id' => $project->id,
        'name' => 'New Feature Epic',
    ]);
});

it('viewer cannot create an epic', function () {
    $user = User::factory()->create();
    $project = memberProject($user, 'viewer');

    $this->actingAs($user)
        ->post("/projects/{$project->id}/epics", [
            'name' => 'Should fail',
        ])
        ->assertForbidden();
});

it('epic name is required', function () {
    $user = User::factory()->create();
    $project = memberProject($user, 'admin');

    $this->actingAs($user)
        ->post("/projects/{$project->id}/epics", [
            'name' => '',
        ])
        ->assertSessionHasErrors('name');
});

// ── Update ─────────────────────────────────────────────────────────────────────

it('admin can update an epic', function () {
    $user = User::factory()->create();
    $project = memberProject($user, 'admin');
    $epic = Epic::factory()->create(['project_id' => $project->id]);

    $this->actingAs($user)
        ->patch("/projects/{$project->id}/epics/{$epic->id}", [
            'name' => 'Updated Epic Name',
        ])
        ->assertRedirect();

    $this->assertDatabaseHas('epics', [
        'id' => $epic->id,
        'name' => 'Updated Epic Name',
    ]);
});

it('viewer cannot update an epic', function () {
    $user = User::factory()->create();
    $project = memberProject($user, 'viewer');
    $epic = Epic::factory()->create(['project_id' => $project->id]);

    $this->actingAs($user)
        ->patch("/projects/{$project->id}/epics/{$epic->id}", [
            'name' => 'Should fail',
        ])
        ->assertForbidden();
});

// ── Destroy ────────────────────────────────────────────────────────────────────

it('admin can delete an epic', function () {
    $user = User::factory()->create();
    $project = memberProject($user, 'admin');
    $epic = Epic::factory()->create(['project_id' => $project->id]);

    $this->actingAs($user)
        ->delete("/projects/{$project->id}/epics/{$epic->id}")
        ->assertRedirect();

    $this->assertDatabaseMissing('epics', ['id' => $epic->id]);
});

it('viewer cannot delete an epic', function () {
    $user = User::factory()->create();
    $project = memberProject($user, 'viewer');
    $epic = Epic::factory()->create(['project_id' => $project->id]);

    $this->actingAs($user)
        ->delete("/projects/{$project->id}/epics/{$epic->id}")
        ->assertForbidden();

    $this->assertDatabaseHas('epics', ['id' => $epic->id]);
});
