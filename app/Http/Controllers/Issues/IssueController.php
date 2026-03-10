<?php

namespace App\Http\Controllers\Issues;

use App\Enums\ActivityType;
use App\Http\Controllers\Controller;
use App\Http\Requests\Issues\StoreIssueRequest;
use App\Http\Requests\Issues\UpdateIssueRequest;
use App\Models\ActivityLog;
use App\Models\Issue;
use App\Models\Project;
use Illuminate\Http\RedirectResponse;
use Inertia\Inertia;
use Inertia\Response;

class IssueController extends Controller
{
    public function index(Project $project): Response
    {
        $this->authorize('view', $project);

        $project->load([
            'board.columns.issues' => fn ($q) => $q->with(['assignee', 'reporter', 'epic', 'subtasks']),
            'projectMembers.user',
            'epics',
        ]);

        return Inertia::render('projects/board', [
            'project' => $project,
        ]);
    }

    public function store(StoreIssueRequest $request, Project $project): RedirectResponse
    {
        $this->authorize('view', $project);

        $column = $project->board->columns()->first();

        $position = Issue::query()
            ->where('column_id', $request->validated('column_id', $column?->id))
            ->max('position') ?? -1;

        $issue = Issue::create([
            ...$request->validated(),
            'project_id' => $project->id,
            'reporter_id' => auth()->id(),
            'column_id' => $request->validated('column_id') ?? $column?->id,
            'position' => $position + 1,
        ]);

        ActivityLog::create([
            'issue_id' => $issue->id,
            'user_id' => auth()->id(),
            'type' => ActivityType::IssueCreated->value,
            'description' => ActivityType::IssueCreated->label(),
        ]);

        return back()->with('success', 'Issue created.');
    }

    public function show(Project $project, Issue $issue): Response
    {
        $this->authorize('view', $issue);

        $issue->load([
            'assignee',
            'reporter',
            'epic',
            'column',
            'subtasks.assignee',
            'comments.user',
            'attachments.user',
            'activityLogs.user',
            'timeLogs.user',
        ]);

        $project->load(['projectMembers.user', 'epics', 'board.columns']);

        return Inertia::render('projects/issue', [
            'project' => $project,
            'issue' => $issue,
        ]);
    }

    public function update(UpdateIssueRequest $request, Project $project, Issue $issue): RedirectResponse
    {
        $this->authorize('update', $issue);

        $old = $issue->only(['column_id', 'assignee_id', 'priority', 'story_points']);
        $issue->update($request->validated());

        $this->logChanges($issue, $old, $request->validated());

        return back()->with('success', 'Issue updated.');
    }

    public function destroy(Project $project, Issue $issue): RedirectResponse
    {
        $this->authorize('delete', $issue);

        $issue->delete();

        return redirect()->route('projects.board', $project)
            ->with('success', 'Issue deleted.');
    }

    /** @param array<string, mixed> $old @param array<string, mixed> $new */
    private function logChanges(Issue $issue, array $old, array $new): void
    {
        if (isset($new['assignee_id']) && $old['assignee_id'] !== $new['assignee_id']) {
            ActivityLog::create([
                'issue_id' => $issue->id,
                'user_id' => auth()->id(),
                'type' => ActivityType::AssigneeChanged->value,
                'description' => ActivityType::AssigneeChanged->label(),
            ]);
        }

        if (isset($new['priority']) && $old['priority'] !== $new['priority']) {
            ActivityLog::create([
                'issue_id' => $issue->id,
                'user_id' => auth()->id(),
                'type' => ActivityType::PriorityChanged->value,
                'description' => ActivityType::PriorityChanged->label(),
            ]);
        }

        if (isset($new['story_points']) && $old['story_points'] !== $new['story_points']) {
            ActivityLog::create([
                'issue_id' => $issue->id,
                'user_id' => auth()->id(),
                'type' => ActivityType::StoryPointsUpdated->value,
                'description' => ActivityType::StoryPointsUpdated->label(),
            ]);
        }

        if (isset($new['epic_id'])) {
            ActivityLog::create([
                'issue_id' => $issue->id,
                'user_id' => auth()->id(),
                'type' => ActivityType::EpicLinked->value,
                'description' => ActivityType::EpicLinked->label(),
            ]);
        }
    }
}
