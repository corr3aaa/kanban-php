<?php

namespace App\Http\Controllers\Issues;

use App\Enums\ActivityType;
use App\Http\Controllers\Controller;
use App\Models\ActivityLog;
use App\Models\Attachment;
use App\Models\Issue;
use App\Models\Project;
use Illuminate\Http\RedirectResponse;
use Illuminate\Http\Request;
use Illuminate\Support\Facades\Storage;

class AttachmentController extends Controller
{
    public function store(Request $request, Project $project, Issue $issue): RedirectResponse
    {
        $this->authorize('update', $issue);

        $request->validate([
            'file' => ['required', 'file', 'max:20480'], // 20 MB
        ]);

        $file = $request->file('file');
        $path = $file->store('attachments/'.$issue->id, 'local');

        Attachment::create([
            'issue_id' => $issue->id,
            'user_id' => auth()->id(),
            'filename' => $file->getClientOriginalName(),
            'path' => $path,
            'disk' => 'local',
            'size' => $file->getSize(),
            'mime_type' => $file->getMimeType(),
        ]);

        ActivityLog::create([
            'issue_id' => $issue->id,
            'user_id' => auth()->id(),
            'type' => ActivityType::AttachmentAdded->value,
            'description' => ActivityType::AttachmentAdded->label().': '.$file->getClientOriginalName(),
        ]);

        return back()->with('success', 'Attachment uploaded.');
    }

    public function download(Attachment $attachment): mixed
    {
        $this->authorize('view', $attachment->issue);

        return Storage::disk($attachment->disk)->download($attachment->path, $attachment->filename);
    }

    public function destroy(Project $project, Issue $issue, Attachment $attachment): RedirectResponse
    {
        $this->authorize('update', $issue);

        Storage::disk($attachment->disk)->delete($attachment->path);
        $attachment->delete();

        return back()->with('success', 'Attachment deleted.');
    }
}
