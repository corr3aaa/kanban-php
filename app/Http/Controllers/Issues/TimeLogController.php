<?php

namespace App\Http\Controllers\Issues;

use App\Enums\ActivityType;
use App\Http\Controllers\Controller;
use App\Http\Requests\Issues\StoreTimeLogRequest;
use App\Models\ActivityLog;
use App\Models\Issue;
use App\Models\Project;
use App\Models\TimeLog;
use Illuminate\Http\RedirectResponse;

class TimeLogController extends Controller
{
    public function store(StoreTimeLogRequest $request, Project $project, Issue $issue): RedirectResponse
    {
        $this->authorize('view', $issue);

        TimeLog::create([
            'issue_id' => $issue->id,
            'user_id' => auth()->id(),
            'minutes' => $request->validated('minutes'),
            'description' => $request->validated('description'),
            'logged_date' => $request->validated('logged_date'),
        ]);

        ActivityLog::create([
            'issue_id' => $issue->id,
            'user_id' => auth()->id(),
            'type' => ActivityType::TimeLogged->value,
            'description' => ActivityType::TimeLogged->label().': '.$request->validated('minutes').' minutes',
        ]);

        return back()->with('success', 'Time logged.');
    }

    public function destroy(Project $project, Issue $issue, TimeLog $timeLog): RedirectResponse
    {
        $this->authorize('view', $issue);

        if ($timeLog->user_id !== auth()->id()) {
            abort(403);
        }

        $timeLog->delete();

        return back()->with('success', 'Time log deleted.');
    }
}
