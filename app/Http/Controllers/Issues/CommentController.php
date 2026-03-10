<?php

namespace App\Http\Controllers\Issues;

use App\Enums\ActivityType;
use App\Http\Controllers\Controller;
use App\Http\Requests\Issues\StoreCommentRequest;
use App\Http\Requests\Issues\UpdateCommentRequest;
use App\Models\ActivityLog;
use App\Models\Comment;
use App\Models\Issue;
use App\Models\Project;
use Illuminate\Http\RedirectResponse;

class CommentController extends Controller
{
    public function store(StoreCommentRequest $request, Project $project, Issue $issue): RedirectResponse
    {
        $this->authorize('view', $issue);

        $comment = Comment::create([
            'issue_id' => $issue->id,
            'user_id' => auth()->id(),
            'body' => $request->validated('body'),
        ]);

        ActivityLog::create([
            'issue_id' => $issue->id,
            'user_id' => auth()->id(),
            'type' => ActivityType::CommentAdded->value,
            'description' => ActivityType::CommentAdded->label(),
        ]);

        return back()->with('success', 'Comment added.');
    }

    public function update(UpdateCommentRequest $request, Project $project, Issue $issue, Comment $comment): RedirectResponse
    {
        $this->authorize('update', $comment);

        $comment->update(['body' => $request->validated('body')]);

        return back()->with('success', 'Comment updated.');
    }

    public function destroy(Project $project, Issue $issue, Comment $comment): RedirectResponse
    {
        $this->authorize('delete', $comment);

        $comment->delete();

        return back()->with('success', 'Comment deleted.');
    }
}
