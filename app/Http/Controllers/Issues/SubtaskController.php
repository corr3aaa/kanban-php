<?php

namespace App\Http\Controllers\Issues;

use App\Enums\ActivityType;
use App\Http\Controllers\Controller;
use App\Http\Requests\Issues\StoreSubtaskRequest;
use App\Models\ActivityLog;
use App\Models\Issue;
use App\Models\Project;
use App\Models\Subtask;
use Illuminate\Http\RedirectResponse;

class SubtaskController extends Controller
{
    public function store(StoreSubtaskRequest $request, Project $project, Issue $issue): RedirectResponse
    {
        $this->authorize('update', $issue);

        Subtask::create([
            'issue_id' => $issue->id,
            'title' => $request->validated('title'),
            'assignee_id' => $request->validated('assignee_id'),
        ]);

        ActivityLog::create([
            'issue_id' => $issue->id,
            'user_id' => auth()->id(),
            'type' => ActivityType::SubtaskCreated->value,
            'description' => ActivityType::SubtaskCreated->label(),
        ]);

        return back()->with('success', 'Subtask created.');
    }

    public function update(Project $project, Issue $issue, Subtask $subtask): RedirectResponse
    {
        $this->authorize('update', $issue);

        $subtask->update(['is_completed' => ! $subtask->is_completed]);

        if ($subtask->is_completed) {
            ActivityLog::create([
                'issue_id' => $issue->id,
                'user_id' => auth()->id(),
                'type' => ActivityType::SubtaskCompleted->value,
                'description' => ActivityType::SubtaskCompleted->label(),
            ]);
        }

        return back()->with('success', 'Subtask updated.');
    }

    public function destroy(Project $project, Issue $issue, Subtask $subtask): RedirectResponse
    {
        $this->authorize('update', $issue);

        $subtask->delete();

        return back()->with('success', 'Subtask deleted.');
    }
}
