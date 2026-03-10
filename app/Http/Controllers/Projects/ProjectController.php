<?php

namespace App\Http\Controllers\Projects;

use App\Enums\ProjectRole;
use App\Http\Controllers\Controller;
use App\Http\Requests\Projects\StoreProjectRequest;
use App\Http\Requests\Projects\UpdateProjectRequest;
use App\Models\Board;
use App\Models\Column;
use App\Models\Project;
use App\Models\ProjectMember;
use Illuminate\Http\RedirectResponse;
use Inertia\Inertia;
use Inertia\Response;

class ProjectController extends Controller
{
    public function index(): Response
    {
        $projects = Project::query()
            ->whereHas('projectMembers', fn ($q) => $q->where('user_id', auth()->id()))
            ->withCount('issues')
            ->with('owner')
            ->latest()
            ->get();

        return Inertia::render('projects/index', [
            'projects' => $projects,
        ]);
    }

    public function create(): Response
    {
        return Inertia::render('projects/create');
    }

    public function store(StoreProjectRequest $request): RedirectResponse
    {
        $project = Project::create([
            ...$request->validated(),
            'owner_id' => auth()->id(),
        ]);

        ProjectMember::create([
            'project_id' => $project->id,
            'user_id' => auth()->id(),
            'role' => ProjectRole::Admin->value,
        ]);

        $board = Board::create([
            'project_id' => $project->id,
            'name' => 'Main Board',
        ]);

        $defaultColumns = [
            ['name' => 'To Do', 'position' => 0, 'is_done_column' => false],
            ['name' => 'In Progress', 'position' => 1, 'is_done_column' => false],
            ['name' => 'Review', 'position' => 2, 'is_done_column' => false],
            ['name' => 'Done', 'position' => 3, 'is_done_column' => true],
        ];

        foreach ($defaultColumns as $col) {
            Column::create(['board_id' => $board->id, ...$col]);
        }

        return redirect()->route('projects.board', $project)
            ->with('success', 'Project created successfully.');
    }

    public function show(Project $project): Response
    {
        $this->authorize('view', $project);

        $project->load(['owner', 'projectMembers.user', 'epics']);

        return Inertia::render('projects/show', [
            'project' => $project,
        ]);
    }

    public function edit(Project $project): Response
    {
        $this->authorize('update', $project);

        $project->load(['projectMembers.user', 'board.columns']);

        return Inertia::render('projects/edit', [
            'project' => $project,
        ]);
    }

    public function update(UpdateProjectRequest $request, Project $project): RedirectResponse
    {
        $this->authorize('update', $project);

        $project->update($request->validated());

        return redirect()->route('projects.settings', $project)
            ->with('success', 'Project updated successfully.');
    }

    public function destroy(Project $project): RedirectResponse
    {
        $this->authorize('delete', $project);

        $project->delete();

        return redirect()->route('projects.index')
            ->with('success', 'Project deleted successfully.');
    }

    public function archive(Project $project): RedirectResponse
    {
        $this->authorize('archive', $project);

        $project->update(['is_archived' => ! $project->is_archived]);

        return back()->with('success', $project->is_archived ? 'Project archived.' : 'Project unarchived.');
    }
}
