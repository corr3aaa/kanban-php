<?php

use App\Http\Controllers\Boards\ColumnController;
use App\Http\Controllers\DashboardController;
use App\Http\Controllers\Issues\AttachmentController;
use App\Http\Controllers\Issues\CommentController;
use App\Http\Controllers\Issues\IssueColumnController;
use App\Http\Controllers\Issues\IssueController;
use App\Http\Controllers\Issues\SubtaskController;
use App\Http\Controllers\Issues\TimeLogController;
use App\Http\Controllers\Projects\EpicController;
use App\Http\Controllers\Projects\ProjectController;
use App\Http\Controllers\Projects\ProjectMemberController;
use App\Http\Controllers\Reports\ReportController;
use Illuminate\Support\Facades\Route;
use Laravel\Fortify\Features;

Route::inertia('/', 'welcome', [
    'canRegister' => Features::enabled(Features::registration()),
])->name('home');

Route::middleware(['auth', 'verified'])->group(function () {
    Route::get('dashboard', DashboardController::class)->name('dashboard');

    // Projects
    Route::get('projects', [ProjectController::class, 'index'])->name('projects.index');
    Route::get('projects/create', [ProjectController::class, 'create'])->name('projects.create');
    Route::post('projects', [ProjectController::class, 'store'])->name('projects.store');
    Route::get('projects/{project}', [ProjectController::class, 'show'])->name('projects.show');
    Route::get('projects/{project}/edit', [ProjectController::class, 'edit'])->name('projects.settings');
    Route::patch('projects/{project}', [ProjectController::class, 'update'])->name('projects.update');
    Route::delete('projects/{project}', [ProjectController::class, 'destroy'])->name('projects.destroy');
    Route::post('projects/{project}/archive', [ProjectController::class, 'archive'])->name('projects.archive');

    // Board (Kanban)
    Route::get('projects/{project}/board', [IssueController::class, 'index'])->name('projects.board');

    // Issues
    Route::post('projects/{project}/issues', [IssueController::class, 'store'])->name('projects.issues.store');
    Route::get('projects/{project}/issues/{issue}', [IssueController::class, 'show'])->name('projects.issues.show');
    Route::patch('projects/{project}/issues/{issue}', [IssueController::class, 'update'])->name('projects.issues.update');
    Route::delete('projects/{project}/issues/{issue}', [IssueController::class, 'destroy'])->name('projects.issues.destroy');

    // Move issue to different column (drag & drop)
    Route::patch('projects/{project}/issues/{issue}/column', [IssueColumnController::class, 'update'])->name('projects.issues.column');

    // Comments
    Route::post('projects/{project}/issues/{issue}/comments', [CommentController::class, 'store'])->name('projects.issues.comments.store');
    Route::patch('projects/{project}/issues/{issue}/comments/{comment}', [CommentController::class, 'update'])->name('projects.issues.comments.update');
    Route::delete('projects/{project}/issues/{issue}/comments/{comment}', [CommentController::class, 'destroy'])->name('projects.issues.comments.destroy');

    // Subtasks
    Route::post('projects/{project}/issues/{issue}/subtasks', [SubtaskController::class, 'store'])->name('projects.issues.subtasks.store');
    Route::patch('projects/{project}/issues/{issue}/subtasks/{subtask}', [SubtaskController::class, 'update'])->name('projects.issues.subtasks.update');
    Route::delete('projects/{project}/issues/{issue}/subtasks/{subtask}', [SubtaskController::class, 'destroy'])->name('projects.issues.subtasks.destroy');

    // Attachments
    Route::post('projects/{project}/issues/{issue}/attachments', [AttachmentController::class, 'store'])->name('projects.issues.attachments.store');
    Route::delete('projects/{project}/issues/{issue}/attachments/{attachment}', [AttachmentController::class, 'destroy'])->name('projects.issues.attachments.destroy');
    Route::get('attachments/{attachment}/download', [AttachmentController::class, 'download'])->name('attachments.download');

    // Time Logs
    Route::post('projects/{project}/issues/{issue}/time-logs', [TimeLogController::class, 'store'])->name('projects.issues.time-logs.store');
    Route::delete('projects/{project}/issues/{issue}/time-logs/{timeLog}', [TimeLogController::class, 'destroy'])->name('projects.issues.time-logs.destroy');

    // Backlog (issues list view)
    Route::get('projects/{project}/backlog', [IssueController::class, 'index'])->name('projects.backlog');

    // Epics
    Route::get('projects/{project}/epics', [EpicController::class, 'index'])->name('projects.epics.index');
    Route::post('projects/{project}/epics', [EpicController::class, 'store'])->name('projects.epics.store');
    Route::patch('projects/{project}/epics/{epic}', [EpicController::class, 'update'])->name('projects.epics.update');
    Route::delete('projects/{project}/epics/{epic}', [EpicController::class, 'destroy'])->name('projects.epics.destroy');

    // Project Members
    Route::post('projects/{project}/members', [ProjectMemberController::class, 'store'])->name('projects.members.store');
    Route::patch('projects/{project}/members/{member}', [ProjectMemberController::class, 'update'])->name('projects.members.update');
    Route::delete('projects/{project}/members/{member}', [ProjectMemberController::class, 'destroy'])->name('projects.members.destroy');

    // Board Columns
    Route::post('projects/{project}/columns', [ColumnController::class, 'store'])->name('projects.columns.store');
    Route::patch('projects/{project}/columns/{column}', [ColumnController::class, 'update'])->name('projects.columns.update');
    Route::delete('projects/{project}/columns/{column}', [ColumnController::class, 'destroy'])->name('projects.columns.destroy');
    Route::post('projects/{project}/columns/reorder', [ColumnController::class, 'reorder'])->name('projects.columns.reorder');

    // Reports
    Route::get('projects/{project}/reports', [ReportController::class, 'index'])->name('projects.reports');
});

require __DIR__.'/settings.php';
