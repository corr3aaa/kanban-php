<?php

namespace App\Http\Controllers\Projects;

use App\Http\Controllers\Controller;
use App\Http\Requests\Projects\StoreEpicRequest;
use App\Http\Requests\Projects\UpdateEpicRequest;
use App\Models\Epic;
use App\Models\Project;
use Illuminate\Http\RedirectResponse;
use Inertia\Inertia;
use Inertia\Response;

class EpicController extends Controller
{
    public function index(Project $project): Response
    {
        $this->authorize('view', $project);

        $project->load([
            'epics' => fn ($q) => $q->withCount('issues')
                ->with(['issues' => fn ($q) => $q->with(['assignee', 'column'])]),
        ]);

        return Inertia::render('projects/epics', [
            'project' => $project,
        ]);
    }

    public function store(StoreEpicRequest $request, Project $project): RedirectResponse
    {
        $this->authorize('update', $project);

        Epic::create([
            ...$request->validated(),
            'project_id' => $project->id,
        ]);

        return back()->with('success', 'Epic created.');
    }

    public function update(UpdateEpicRequest $request, Project $project, Epic $epic): RedirectResponse
    {
        $this->authorize('update', $project);

        $epic->update($request->validated());

        return back()->with('success', 'Epic updated.');
    }

    public function destroy(Project $project, Epic $epic): RedirectResponse
    {
        $this->authorize('update', $project);

        // Unlink issues from this epic before deleting
        $epic->issues()->update(['epic_id' => null]);
        $epic->delete();

        return back()->with('success', 'Epic deleted.');
    }
}
