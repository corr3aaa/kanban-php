<?php

namespace App\Http\Controllers\Issues;

use App\Enums\ActivityType;
use App\Http\Controllers\Controller;
use App\Http\Requests\Issues\MoveIssueRequest;
use App\Models\ActivityLog;
use App\Models\Column;
use App\Models\Issue;
use App\Models\Project;
use Illuminate\Http\JsonResponse;

class IssueColumnController extends Controller
{
    public function update(MoveIssueRequest $request, Project $project, Issue $issue): JsonResponse
    {
        $this->authorize('update', $issue);

        $newColumnId = $request->validated('column_id');
        $newPosition = $request->validated('position');
        $oldColumnId = $issue->column_id;

        // Shift issues in the destination column to make room
        Issue::query()
            ->where('column_id', $newColumnId)
            ->where('id', '!=', $issue->id)
            ->where('position', '>=', $newPosition)
            ->increment('position');

        // Compact source column if moving between columns
        if ($oldColumnId !== $newColumnId) {
            Issue::query()
                ->where('column_id', $oldColumnId)
                ->where('position', '>', $issue->position)
                ->decrement('position');
        }

        $issue->update([
            'column_id' => $newColumnId,
            'position' => $newPosition,
        ]);

        // Log status change when column changes
        if ($oldColumnId !== $newColumnId) {
            $newColumn = Column::find($newColumnId);

            ActivityLog::create([
                'issue_id' => $issue->id,
                'user_id' => auth()->id(),
                'type' => ActivityType::StatusChanged->value,
                'description' => 'moved to '.$newColumn?->name,
            ]);

            // Mark resolved_at when moved to a done column
            $issue->update([
                'resolved_at' => $newColumn?->is_done_column ? now() : null,
            ]);
        }

        return response()->json(['success' => true]);
    }
}
