<?php

namespace App\Http\Controllers\Boards;

use App\Http\Controllers\Controller;
use App\Http\Requests\Boards\ReorderColumnsRequest;
use App\Http\Requests\Boards\StoreColumnRequest;
use App\Http\Requests\Boards\UpdateColumnRequest;
use App\Models\Column;
use App\Models\Project;
use Illuminate\Http\JsonResponse;
use Illuminate\Http\RedirectResponse;

class ColumnController extends Controller
{
    public function store(StoreColumnRequest $request, Project $project): RedirectResponse
    {
        $this->authorize('update', $project);

        $maxPosition = $project->board->columns()->max('position') ?? -1;

        Column::create([
            'board_id' => $project->board->id,
            'name' => $request->validated('name'),
            'color' => $request->validated('color'),
            'is_done_column' => $request->validated('is_done_column', false),
            'position' => $maxPosition + 1,
        ]);

        return back()->with('success', 'Column added.');
    }

    public function update(UpdateColumnRequest $request, Project $project, Column $column): RedirectResponse
    {
        $this->authorize('update', $project);

        $column->update($request->validated());

        return back()->with('success', 'Column updated.');
    }

    public function destroy(Project $project, Column $column): RedirectResponse
    {
        $this->authorize('update', $project);

        // Prevent deleting if issues exist
        if ($column->issues()->exists()) {
            return back()->withErrors(['column' => 'Cannot delete a column that contains issues.']);
        }

        $column->delete();

        // Reorder remaining columns
        $project->board->columns()->orderBy('position')->get()->each(function (Column $col, int $index) {
            $col->update(['position' => $index]);
        });

        return back()->with('success', 'Column deleted.');
    }

    public function reorder(ReorderColumnsRequest $request, Project $project): JsonResponse
    {
        $this->authorize('update', $project);

        foreach ($request->validated('columns') as $item) {
            Column::query()
                ->where('id', $item['id'])
                ->where('board_id', $project->board->id)
                ->update(['position' => $item['position']]);
        }

        return response()->json(['success' => true]);
    }
}
