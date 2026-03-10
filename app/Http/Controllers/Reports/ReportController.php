<?php

namespace App\Http\Controllers\Reports;

use App\Http\Controllers\Controller;
use App\Models\Issue;
use App\Models\Project;
use Illuminate\Support\Carbon;
use Inertia\Inertia;
use Inertia\Response;

class ReportController extends Controller
{
    public function index(Project $project): Response
    {
        $this->authorize('view', $project);

        $thirtyDaysAgo = Carbon::now()->subDays(30);

        // Throughput: issues resolved per day in the last 30 days
        $throughput = Issue::query()
            ->where('project_id', $project->id)
            ->whereNotNull('resolved_at')
            ->where('resolved_at', '>=', $thirtyDaysAgo)
            ->selectRaw('DATE(resolved_at) as date, COUNT(*) as count')
            ->groupByRaw('DATE(resolved_at)')
            ->orderBy('date')
            ->get()
            ->map(fn ($row) => ['date' => $row->date, 'count' => $row->count]);

        // Lead time: average days from created_at to resolved_at (last 30 days)
        $leadTimeData = Issue::query()
            ->where('project_id', $project->id)
            ->whereNotNull('resolved_at')
            ->where('resolved_at', '>=', $thirtyDaysAgo)
            ->selectRaw('DATE(resolved_at) as date, AVG(EXTRACT(EPOCH FROM (resolved_at - created_at)) / 86400) as avg_days')
            ->groupByRaw('DATE(resolved_at)')
            ->orderBy('date')
            ->get()
            ->map(fn ($row) => ['date' => $row->date, 'avg_days' => round((float) $row->avg_days, 1)]);

        // Burndown: story points remaining per day (last 30 days, done column)
        $doneColumnIds = $project->board->columns()->where('is_done_column', true)->pluck('id');

        $burndown = Issue::query()
            ->where('project_id', $project->id)
            ->whereNotNull('resolved_at')
            ->where('resolved_at', '>=', $thirtyDaysAgo)
            ->selectRaw('DATE(resolved_at) as date, SUM(COALESCE(story_points, 0)) as completed_points')
            ->groupByRaw('DATE(resolved_at)')
            ->orderBy('date')
            ->get()
            ->map(fn ($row) => ['date' => $row->date, 'completed_points' => (int) $row->completed_points]);

        $totalPoints = (int) Issue::query()
            ->where('project_id', $project->id)
            ->sum('story_points');

        // Issue type distribution
        $issuesByType = Issue::query()
            ->where('project_id', $project->id)
            ->selectRaw('type, COUNT(*) as count')
            ->groupBy('type')
            ->get()
            ->map(fn ($row) => ['type' => $row->type, 'count' => $row->count]);

        // Issue priority distribution
        $issuesByPriority = Issue::query()
            ->where('project_id', $project->id)
            ->selectRaw('priority, COUNT(*) as count')
            ->groupBy('priority')
            ->get()
            ->map(fn ($row) => ['priority' => $row->priority, 'count' => $row->count]);

        return Inertia::render('projects/reports', [
            'project' => $project,
            'throughput' => $throughput,
            'leadTimeData' => $leadTimeData,
            'burndown' => $burndown,
            'totalPoints' => $totalPoints,
            'issuesByType' => $issuesByType,
            'issuesByPriority' => $issuesByPriority,
        ]);
    }
}
