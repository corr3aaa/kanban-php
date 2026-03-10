<?php

namespace App\Http\Controllers;

use App\Models\Issue;
use App\Models\Project;
use Inertia\Inertia;
use Inertia\Response;

class DashboardController extends Controller
{
    public function __invoke(): Response
    {
        /** @var \App\Models\User $user */
        $user = auth()->user();

        $assignedIssues = Issue::query()
            ->where('assignee_id', $user->id)
            ->whereNull('resolved_at')
            ->with(['project', 'column', 'epic'])
            ->latest()
            ->limit(10)
            ->get();

        $recentActivity = \App\Models\ActivityLog::query()
            ->whereHas('issue.project', function ($q) use ($user) {
                $q->whereHas('projectMembers', fn ($m) => $m->where('user_id', $user->id));
            })
            ->with(['user', 'issue.project'])
            ->latest()
            ->limit(15)
            ->get();

        $userProjects = Project::query()
            ->whereHas('projectMembers', fn ($q) => $q->where('user_id', $user->id))
            ->where('is_archived', false)
            ->withCount(['issues', 'issues as open_issues_count' => fn ($q) => $q->whereNull('resolved_at')])
            ->latest()
            ->limit(5)
            ->get();

        return Inertia::render('dashboard', [
            'assignedIssues' => $assignedIssues,
            'recentActivity' => $recentActivity,
            'userProjects' => $userProjects,
        ]);
    }
}
