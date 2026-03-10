import { useState } from 'react';
import { Head, Link, router, useForm, usePage } from '@inertiajs/react';
import {
    Bug,
    Bookmark,
    Layers,
    Circle,
    ArrowUp,
    ArrowDown,
    Minus,
    ChevronUp,
    ChevronDown,
    Paperclip,
    Clock,
    MessageSquare,
    CheckSquare,
    Square,
    Trash2,
    Pencil,
    X,
    Check,
    Download,
    Plus,
} from 'lucide-react';
import AppLayout from '@/layouts/app-layout';
import { Button } from '@/components/ui/button';
import { Badge } from '@/components/ui/badge';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import * as IssueController from '@/actions/App/Http/Controllers/Issues/IssueController';
import * as CommentController from '@/actions/App/Http/Controllers/Issues/CommentController';
import * as SubtaskController from '@/actions/App/Http/Controllers/Issues/SubtaskController';
import * as AttachmentController from '@/actions/App/Http/Controllers/Issues/AttachmentController';
import * as TimeLogController from '@/actions/App/Http/Controllers/Issues/TimeLogController';
import * as ProjectController from '@/actions/App/Http/Controllers/Projects/ProjectController';
import { dashboard } from '@/routes';
import type {
    BreadcrumbItem,
    Project,
    Issue,
    Comment,
    Subtask,
    Attachment,
    TimeLog,
    ActivityLog,
    IssuePriority,
    IssueType,
} from '@/types';

interface IssuePageProps {
    project: Project;
    issue: Issue;
}

const PRIORITY_ICONS: Record<IssuePriority, React.ReactNode> = {
    highest: <ChevronUp className="h-4 w-4 text-red-500" />,
    high: <ArrowUp className="h-4 w-4 text-orange-500" />,
    medium: <Minus className="h-4 w-4 text-yellow-500" />,
    low: <ArrowDown className="h-4 w-4 text-blue-400" />,
    lowest: <ChevronDown className="h-4 w-4 text-blue-300" />,
};

const TYPE_ICONS: Record<IssueType, React.ReactNode> = {
    task: <Circle className="h-4 w-4 text-blue-500" />,
    bug: <Bug className="h-4 w-4 text-red-500" />,
    story: <Bookmark className="h-4 w-4 text-green-500" />,
    epic: <Layers className="h-4 w-4 text-purple-500" />,
};

function formatMinutes(minutes: number): string {
    if (minutes < 60) {
        return `${minutes}m`;
    }
    const h = Math.floor(minutes / 60);
    const m = minutes % 60;
    return m > 0 ? `${h}h ${m}m` : `${h}h`;
}

function Avatar({ name, size = 'sm' }: { name: string; size?: 'sm' | 'md' }) {
    const sizeClass = size === 'sm' ? 'h-6 w-6 text-[10px]' : 'h-8 w-8 text-xs';
    return (
        <div
            className={`flex shrink-0 items-center justify-center rounded-full bg-primary font-bold text-primary-foreground ${sizeClass}`}
            title={name}
        >
            {name.slice(0, 2).toUpperCase()}
        </div>
    );
}

export default function IssuePage({ project, issue }: IssuePageProps) {
    const { auth } = usePage().props as {
        auth: { user: { id: number; name: string } };
    };

    const breadcrumbs: BreadcrumbItem[] = [
        { title: 'Dashboard', href: dashboard() },
        { title: 'Projects', href: ProjectController.index() },
        {
            title: project.name,
            href: IssueController.index['/projects/{project}/board']({
                project: project.id,
            }),
        },
        {
            title: `${project.key}-${issue.id}`,
            href: IssueController.show({
                project: project.id,
                issue: issue.id,
            }),
        },
    ];

    const members = project.project_members ?? [];
    const epics = project.epics ?? [];
    const columns = project.board?.columns ?? [];

    // ── Edit inline state ──────────────────────────────────────────────────
    const [editingTitle, setEditingTitle] = useState(false);
    const [editingDescription, setEditingDescription] = useState(false);

    const editForm = useForm({
        title: issue.title,
        description: issue.description ?? '',
        type: issue.type,
        priority: issue.priority,
        assignee_id: issue.assignee_id?.toString() ?? '',
        epic_id: issue.epic_id?.toString() ?? '',
        story_points: issue.story_points?.toString() ?? '',
        column_id: issue.column_id?.toString() ?? '',
    });

    function saveField(field: keyof typeof editForm.data) {
        editForm.patch(
            IssueController.update.url({
                project: project.id,
                issue: issue.id,
            }),
            {
                preserveScroll: true,
                onSuccess: () => {
                    setEditingTitle(false);
                    setEditingDescription(false);
                },
            },
        );
    }

    function deleteIssue() {
        if (!confirm('Delete this issue? This action cannot be undone.')) {
            return;
        }
        router.delete(
            IssueController.destroy.url({
                project: project.id,
                issue: issue.id,
            }),
        );
    }

    // ── Total time logged ──────────────────────────────────────────────────
    const totalMinutes = (issue.time_logs ?? []).reduce(
        (sum, t) => sum + t.minutes,
        0,
    );

    return (
        <AppLayout breadcrumbs={breadcrumbs}>
            <Head title={`${project.key}-${issue.id}: ${issue.title}`} />

            <div className="mx-auto max-w-6xl px-4 py-6">
                <div className="grid grid-cols-1 gap-6 lg:grid-cols-3">
                    {/* ── Left column: main content ─────────────────────── */}
                    <div className="space-y-6 lg:col-span-2">
                        {/* Title */}
                        <div>
                            <div className="mb-1 flex items-center gap-2 text-sm text-muted-foreground">
                                {TYPE_ICONS[issue.type]}
                                <span className="font-mono">
                                    {project.key}-{issue.id}
                                </span>
                            </div>
                            {editingTitle ? (
                                <div className="flex gap-2">
                                    <Input
                                        value={editForm.data.title}
                                        onChange={(e) =>
                                            editForm.setData(
                                                'title',
                                                e.target.value,
                                            )
                                        }
                                        className="text-xl font-bold"
                                        autoFocus
                                    />
                                    <Button
                                        size="sm"
                                        onClick={() => saveField('title')}
                                        disabled={editForm.processing}
                                    >
                                        <Check className="h-4 w-4" />
                                    </Button>
                                    <Button
                                        size="sm"
                                        variant="ghost"
                                        onClick={() => {
                                            editForm.setData(
                                                'title',
                                                issue.title,
                                            );
                                            setEditingTitle(false);
                                        }}
                                    >
                                        <X className="h-4 w-4" />
                                    </Button>
                                </div>
                            ) : (
                                <div className="group flex cursor-pointer items-start gap-2">
                                    <h1
                                        className="text-xl leading-snug font-bold"
                                        onClick={() => setEditingTitle(true)}
                                    >
                                        {issue.title}
                                    </h1>
                                    <button
                                        className="mt-1 shrink-0 opacity-0 transition-opacity group-hover:opacity-100"
                                        onClick={() => setEditingTitle(true)}
                                    >
                                        <Pencil className="h-3.5 w-3.5 text-muted-foreground" />
                                    </button>
                                </div>
                            )}
                        </div>

                        {/* Description */}
                        <div>
                            <Label className="mb-1 text-xs tracking-wide text-muted-foreground uppercase">
                                Description
                            </Label>
                            {editingDescription ? (
                                <div className="space-y-2">
                                    <textarea
                                        value={editForm.data.description}
                                        onChange={(e) =>
                                            editForm.setData(
                                                'description',
                                                e.target.value,
                                            )
                                        }
                                        rows={5}
                                        className="w-full rounded-md border border-input bg-background px-3 py-2 text-sm focus:ring-1 focus:ring-ring focus:outline-none"
                                        autoFocus
                                    />
                                    <div className="flex gap-2">
                                        <Button
                                            size="sm"
                                            onClick={() =>
                                                saveField('description')
                                            }
                                            disabled={editForm.processing}
                                        >
                                            Save
                                        </Button>
                                        <Button
                                            size="sm"
                                            variant="ghost"
                                            onClick={() => {
                                                editForm.setData(
                                                    'description',
                                                    issue.description ?? '',
                                                );
                                                setEditingDescription(false);
                                            }}
                                        >
                                            Cancel
                                        </Button>
                                    </div>
                                </div>
                            ) : (
                                <div
                                    className="group min-h-[60px] cursor-pointer rounded-md p-2 text-sm hover:bg-muted/50"
                                    onClick={() => setEditingDescription(true)}
                                >
                                    {issue.description ? (
                                        <p className="whitespace-pre-wrap">
                                            {issue.description}
                                        </p>
                                    ) : (
                                        <p className="text-muted-foreground italic">
                                            Add a description…
                                        </p>
                                    )}
                                </div>
                            )}
                        </div>

                        {/* Subtasks */}
                        <SubtasksSection project={project} issue={issue} />

                        {/* Attachments */}
                        <AttachmentsSection project={project} issue={issue} />

                        {/* Comments */}
                        <CommentsSection
                            project={project}
                            issue={issue}
                            currentUserId={auth.user.id}
                        />

                        {/* Activity */}
                        <ActivitySection logs={issue.activity_logs ?? []} />
                    </div>

                    {/* ── Right sidebar: metadata ───────────────────────── */}
                    <div className="space-y-4">
                        <div className="rounded-xl border bg-card p-4 shadow-sm">
                            {/* Status */}
                            <div className="mb-4 space-y-1">
                                <Label className="text-xs tracking-wide text-muted-foreground uppercase">
                                    Status
                                </Label>
                                <select
                                    value={editForm.data.column_id}
                                    onChange={(e) => {
                                        editForm.setData(
                                            'column_id',
                                            e.target.value,
                                        );
                                        editForm.patch(
                                            IssueController.update.url({
                                                project: project.id,
                                                issue: issue.id,
                                            }),
                                            { preserveScroll: true },
                                        );
                                    }}
                                    className="w-full rounded-md border border-input bg-background px-3 py-1.5 text-sm"
                                >
                                    {columns.map((col) => (
                                        <option key={col.id} value={col.id}>
                                            {col.name}
                                        </option>
                                    ))}
                                </select>
                            </div>

                            {/* Type */}
                            <div className="mb-4 space-y-1">
                                <Label className="text-xs tracking-wide text-muted-foreground uppercase">
                                    Type
                                </Label>
                                <select
                                    value={editForm.data.type}
                                    onChange={(e) => {
                                        editForm.setData(
                                            'type',
                                            e.target.value as IssueType,
                                        );
                                        editForm.patch(
                                            IssueController.update.url({
                                                project: project.id,
                                                issue: issue.id,
                                            }),
                                            { preserveScroll: true },
                                        );
                                    }}
                                    className="w-full rounded-md border border-input bg-background px-3 py-1.5 text-sm"
                                >
                                    <option value="task">Task</option>
                                    <option value="bug">Bug</option>
                                    <option value="story">Story</option>
                                    <option value="epic">Epic</option>
                                </select>
                            </div>

                            {/* Priority */}
                            <div className="mb-4 space-y-1">
                                <Label className="text-xs tracking-wide text-muted-foreground uppercase">
                                    Priority
                                </Label>
                                <div className="flex items-center gap-2">
                                    {PRIORITY_ICONS[issue.priority]}
                                    <select
                                        value={editForm.data.priority}
                                        onChange={(e) => {
                                            editForm.setData(
                                                'priority',
                                                e.target.value as IssuePriority,
                                            );
                                            editForm.patch(
                                                IssueController.update.url({
                                                    project: project.id,
                                                    issue: issue.id,
                                                }),
                                                { preserveScroll: true },
                                            );
                                        }}
                                        className="flex-1 rounded-md border border-input bg-background px-3 py-1.5 text-sm"
                                    >
                                        <option value="highest">Highest</option>
                                        <option value="high">High</option>
                                        <option value="medium">Medium</option>
                                        <option value="low">Low</option>
                                        <option value="lowest">Lowest</option>
                                    </select>
                                </div>
                            </div>

                            {/* Assignee */}
                            <div className="mb-4 space-y-1">
                                <Label className="text-xs tracking-wide text-muted-foreground uppercase">
                                    Assignee
                                </Label>
                                <select
                                    value={editForm.data.assignee_id}
                                    onChange={(e) => {
                                        editForm.setData(
                                            'assignee_id',
                                            e.target.value,
                                        );
                                        editForm.patch(
                                            IssueController.update.url({
                                                project: project.id,
                                                issue: issue.id,
                                            }),
                                            { preserveScroll: true },
                                        );
                                    }}
                                    className="w-full rounded-md border border-input bg-background px-3 py-1.5 text-sm"
                                >
                                    <option value="">Unassigned</option>
                                    {members.map((m) => (
                                        <option
                                            key={m.user_id}
                                            value={m.user_id}
                                        >
                                            {m.user?.name}
                                        </option>
                                    ))}
                                </select>
                            </div>

                            {/* Reporter */}
                            {issue.reporter && (
                                <div className="mb-4 space-y-1">
                                    <Label className="text-xs tracking-wide text-muted-foreground uppercase">
                                        Reporter
                                    </Label>
                                    <div className="flex items-center gap-2 text-sm">
                                        <Avatar name={issue.reporter.name} />
                                        <span>{issue.reporter.name}</span>
                                    </div>
                                </div>
                            )}

                            {/* Epic */}
                            {epics.length > 0 && (
                                <div className="mb-4 space-y-1">
                                    <Label className="text-xs tracking-wide text-muted-foreground uppercase">
                                        Epic
                                    </Label>
                                    <select
                                        value={editForm.data.epic_id}
                                        onChange={(e) => {
                                            editForm.setData(
                                                'epic_id',
                                                e.target.value,
                                            );
                                            editForm.patch(
                                                IssueController.update.url({
                                                    project: project.id,
                                                    issue: issue.id,
                                                }),
                                                { preserveScroll: true },
                                            );
                                        }}
                                        className="w-full rounded-md border border-input bg-background px-3 py-1.5 text-sm"
                                    >
                                        <option value="">No Epic</option>
                                        {epics.map((epic) => (
                                            <option
                                                key={epic.id}
                                                value={epic.id}
                                            >
                                                {epic.name}
                                            </option>
                                        ))}
                                    </select>
                                </div>
                            )}

                            {/* Story points */}
                            <div className="mb-4 space-y-1">
                                <Label className="text-xs tracking-wide text-muted-foreground uppercase">
                                    Story Points
                                </Label>
                                <select
                                    value={editForm.data.story_points}
                                    onChange={(e) => {
                                        editForm.setData(
                                            'story_points',
                                            e.target.value,
                                        );
                                        editForm.patch(
                                            IssueController.update.url({
                                                project: project.id,
                                                issue: issue.id,
                                            }),
                                            { preserveScroll: true },
                                        );
                                    }}
                                    className="w-full rounded-md border border-input bg-background px-3 py-1.5 text-sm"
                                >
                                    <option value="">—</option>
                                    {[1, 2, 3, 5, 8, 13, 21].map((p) => (
                                        <option key={p} value={p}>
                                            {p}
                                        </option>
                                    ))}
                                </select>
                            </div>

                            {/* Time logged */}
                            {totalMinutes > 0 && (
                                <div className="mb-4 space-y-1">
                                    <Label className="text-xs tracking-wide text-muted-foreground uppercase">
                                        Time Logged
                                    </Label>
                                    <div className="flex items-center gap-1.5 text-sm">
                                        <Clock className="h-3.5 w-3.5 text-muted-foreground" />
                                        {formatMinutes(totalMinutes)}
                                    </div>
                                </div>
                            )}

                            {/* Created */}
                            <div className="space-y-1 border-t pt-3">
                                <p className="text-xs text-muted-foreground">
                                    Created{' '}
                                    {new Date(
                                        issue.created_at,
                                    ).toLocaleDateString()}
                                </p>
                                {issue.resolved_at && (
                                    <p className="text-xs text-muted-foreground">
                                        Resolved{' '}
                                        {new Date(
                                            issue.resolved_at,
                                        ).toLocaleDateString()}
                                    </p>
                                )}
                            </div>
                        </div>

                        {/* Time log widget */}
                        <TimeLogWidget project={project} issue={issue} />

                        {/* Danger zone */}
                        <div className="rounded-xl border border-destructive/30 p-4">
                            <p className="mb-2 text-xs font-medium text-destructive">
                                Danger Zone
                            </p>
                            <Button
                                variant="destructive"
                                size="sm"
                                className="w-full"
                                onClick={deleteIssue}
                            >
                                <Trash2 className="mr-1 h-3.5 w-3.5" />
                                Delete Issue
                            </Button>
                        </div>
                    </div>
                </div>
            </div>
        </AppLayout>
    );
}

// ── Subtasks ─────────────────────────────────────────────────────────────────

function SubtasksSection({
    project,
    issue,
}: {
    project: Project;
    issue: Issue;
}) {
    const subtasks = issue.subtasks ?? [];
    const addForm = useForm({ title: '' });
    const [adding, setAdding] = useState(false);

    function submitAdd(e: React.FormEvent) {
        e.preventDefault();
        addForm.submit(
            SubtaskController.store({ project: project.id, issue: issue.id }),
            {
                preserveScroll: true,
                onSuccess: () => {
                    addForm.reset();
                    setAdding(false);
                },
            },
        );
    }

    function toggle(subtask: Subtask) {
        router.patch(
            SubtaskController.update({
                project: project.id,
                issue: issue.id,
                subtask: subtask.id,
            }),
            { is_completed: !subtask.is_completed },
            { preserveScroll: true },
        );
    }

    function deleteSubtask(subtask: Subtask) {
        router.delete(
            SubtaskController.destroy({
                project: project.id,
                issue: issue.id,
                subtask: subtask.id,
            }),
            { preserveScroll: true },
        );
    }

    const completed = subtasks.filter((s) => s.is_completed).length;

    return (
        <div>
            <div className="mb-2 flex items-center justify-between">
                <div className="flex items-center gap-2">
                    <CheckSquare className="h-4 w-4 text-muted-foreground" />
                    <Label className="text-sm font-semibold">
                        Subtasks{' '}
                        {subtasks.length > 0 && (
                            <span className="font-normal text-muted-foreground">
                                ({completed}/{subtasks.length})
                            </span>
                        )}
                    </Label>
                </div>
                <Button
                    variant="ghost"
                    size="sm"
                    onClick={() => setAdding(true)}
                >
                    <Plus className="h-3.5 w-3.5" />
                </Button>
            </div>

            {subtasks.length > 0 && (
                <div className="mb-2 space-y-1.5">
                    {subtasks.map((subtask) => (
                        <div
                            key={subtask.id}
                            className="group flex items-center gap-2 rounded-lg border bg-muted/30 px-3 py-2"
                        >
                            <button
                                onClick={() => toggle(subtask)}
                                className="shrink-0"
                            >
                                {subtask.is_completed ? (
                                    <CheckSquare className="h-4 w-4 text-primary" />
                                ) : (
                                    <Square className="h-4 w-4 text-muted-foreground" />
                                )}
                            </button>
                            <span
                                className={`flex-1 text-sm ${subtask.is_completed ? 'text-muted-foreground line-through' : ''}`}
                            >
                                {subtask.title}
                            </span>
                            <button
                                className="shrink-0 opacity-0 transition-opacity group-hover:opacity-100"
                                onClick={() => deleteSubtask(subtask)}
                            >
                                <Trash2 className="h-3.5 w-3.5 text-muted-foreground hover:text-destructive" />
                            </button>
                        </div>
                    ))}
                </div>
            )}

            {adding && (
                <form onSubmit={submitAdd} className="flex gap-2">
                    <Input
                        value={addForm.data.title}
                        onChange={(e) =>
                            addForm.setData('title', e.target.value)
                        }
                        placeholder="Subtask title..."
                        autoFocus
                        className="text-sm"
                    />
                    <Button
                        size="sm"
                        type="submit"
                        disabled={addForm.processing}
                    >
                        Add
                    </Button>
                    <Button
                        size="sm"
                        variant="ghost"
                        type="button"
                        onClick={() => {
                            addForm.reset();
                            setAdding(false);
                        }}
                    >
                        <X className="h-4 w-4" />
                    </Button>
                </form>
            )}
        </div>
    );
}

// ── Attachments ───────────────────────────────────────────────────────────────

function AttachmentsSection({
    project,
    issue,
}: {
    project: Project;
    issue: Issue;
}) {
    const attachments = issue.attachments ?? [];

    function handleUpload(e: React.ChangeEvent<HTMLInputElement>) {
        const file = e.target.files?.[0];
        if (!file) {
            return;
        }

        const formData = new FormData();
        formData.append('file', file);

        router.post(
            AttachmentController.store({
                project: project.id,
                issue: issue.id,
            }),
            formData,
            { preserveScroll: true },
        );
        e.target.value = '';
    }

    function deleteAttachment(attachment: Attachment) {
        router.delete(
            AttachmentController.destroy({
                project: project.id,
                issue: issue.id,
                attachment: attachment.id,
            }),
            { preserveScroll: true },
        );
    }

    function formatBytes(bytes: number): string {
        if (bytes < 1024) {
            return `${bytes} B`;
        }
        if (bytes < 1024 * 1024) {
            return `${(bytes / 1024).toFixed(1)} KB`;
        }
        return `${(bytes / (1024 * 1024)).toFixed(1)} MB`;
    }

    return (
        <div>
            <div className="mb-2 flex items-center justify-between">
                <div className="flex items-center gap-2">
                    <Paperclip className="h-4 w-4 text-muted-foreground" />
                    <Label className="text-sm font-semibold">
                        Attachments{' '}
                        {attachments.length > 0 && (
                            <span className="font-normal text-muted-foreground">
                                ({attachments.length})
                            </span>
                        )}
                    </Label>
                </div>
                <label className="cursor-pointer">
                    <input
                        type="file"
                        className="hidden"
                        onChange={handleUpload}
                    />
                    <Button variant="ghost" size="sm" asChild>
                        <span>
                            <Plus className="h-3.5 w-3.5" />
                        </span>
                    </Button>
                </label>
            </div>

            {attachments.length > 0 && (
                <div className="space-y-1.5">
                    {attachments.map((att) => (
                        <div
                            key={att.id}
                            className="group flex items-center gap-3 rounded-lg border bg-muted/30 px-3 py-2"
                        >
                            <Paperclip className="h-3.5 w-3.5 shrink-0 text-muted-foreground" />
                            <div className="min-w-0 flex-1">
                                <p className="truncate text-sm font-medium">
                                    {att.filename}
                                </p>
                                <p className="text-xs text-muted-foreground">
                                    {formatBytes(att.size)} · by{' '}
                                    {att.user?.name}
                                </p>
                            </div>
                            <div className="flex shrink-0 items-center gap-1 opacity-0 transition-opacity group-hover:opacity-100">
                                <a
                                    href={
                                        AttachmentController.download({
                                            attachment: att.id,
                                        }).url
                                    }
                                    className="inline-flex"
                                >
                                    <Button
                                        variant="ghost"
                                        size="sm"
                                        className="h-7 w-7 p-0"
                                    >
                                        <Download className="h-3.5 w-3.5" />
                                    </Button>
                                </a>
                                <Button
                                    variant="ghost"
                                    size="sm"
                                    className="h-7 w-7 p-0 hover:text-destructive"
                                    onClick={() => deleteAttachment(att)}
                                >
                                    <Trash2 className="h-3.5 w-3.5" />
                                </Button>
                            </div>
                        </div>
                    ))}
                </div>
            )}
        </div>
    );
}

// ── Comments ──────────────────────────────────────────────────────────────────

function CommentsSection({
    project,
    issue,
    currentUserId,
}: {
    project: Project;
    issue: Issue;
    currentUserId: number;
}) {
    const comments = issue.comments ?? [];
    const addForm = useForm({ body: '' });
    const [editingId, setEditingId] = useState<number | null>(null);
    const [editBody, setEditBody] = useState('');

    function submitComment(e: React.FormEvent) {
        e.preventDefault();
        addForm.submit(
            CommentController.store({ project: project.id, issue: issue.id }),
            {
                preserveScroll: true,
                onSuccess: () => addForm.reset(),
            },
        );
    }

    function startEdit(comment: Comment) {
        setEditingId(comment.id);
        setEditBody(comment.body);
    }

    function saveEdit(comment: Comment) {
        router.patch(
            CommentController.update({
                project: project.id,
                issue: issue.id,
                comment: comment.id,
            }),
            { body: editBody },
            {
                preserveScroll: true,
                onSuccess: () => setEditingId(null),
            },
        );
    }

    function deleteComment(comment: Comment) {
        router.delete(
            CommentController.destroy({
                project: project.id,
                issue: issue.id,
                comment: comment.id,
            }),
            { preserveScroll: true },
        );
    }

    return (
        <div>
            <div className="mb-3 flex items-center gap-2">
                <MessageSquare className="h-4 w-4 text-muted-foreground" />
                <Label className="text-sm font-semibold">
                    Comments{' '}
                    {comments.length > 0 && (
                        <span className="font-normal text-muted-foreground">
                            ({comments.length})
                        </span>
                    )}
                </Label>
            </div>

            <div className="space-y-4">
                {comments.map((comment) => (
                    <div key={comment.id} className="flex gap-3">
                        <Avatar name={comment.user?.name ?? '?'} />
                        <div className="flex-1">
                            <div className="mb-1 flex items-center gap-2">
                                <span className="text-sm font-medium">
                                    {comment.user?.name}
                                </span>
                                <span className="text-xs text-muted-foreground">
                                    {new Date(
                                        comment.created_at,
                                    ).toLocaleString()}
                                </span>
                                {comment.user_id === currentUserId && (
                                    <div className="ml-auto flex gap-1">
                                        <button
                                            className="text-muted-foreground hover:text-foreground"
                                            onClick={() => startEdit(comment)}
                                        >
                                            <Pencil className="h-3 w-3" />
                                        </button>
                                        <button
                                            className="text-muted-foreground hover:text-destructive"
                                            onClick={() =>
                                                deleteComment(comment)
                                            }
                                        >
                                            <Trash2 className="h-3 w-3" />
                                        </button>
                                    </div>
                                )}
                            </div>
                            {editingId === comment.id ? (
                                <div className="space-y-1">
                                    <textarea
                                        value={editBody}
                                        onChange={(e) =>
                                            setEditBody(e.target.value)
                                        }
                                        rows={3}
                                        className="w-full rounded-md border border-input bg-background px-3 py-2 text-sm"
                                        autoFocus
                                    />
                                    <div className="flex gap-2">
                                        <Button
                                            size="sm"
                                            onClick={() => saveEdit(comment)}
                                        >
                                            Save
                                        </Button>
                                        <Button
                                            size="sm"
                                            variant="ghost"
                                            onClick={() => setEditingId(null)}
                                        >
                                            Cancel
                                        </Button>
                                    </div>
                                </div>
                            ) : (
                                <p className="rounded-lg border bg-muted/30 px-3 py-2 text-sm whitespace-pre-wrap">
                                    {comment.body}
                                </p>
                            )}
                        </div>
                    </div>
                ))}

                {/* New comment */}
                <form onSubmit={submitComment} className="flex gap-3">
                    <div className="flex-1 space-y-2">
                        <textarea
                            value={addForm.data.body}
                            onChange={(e) =>
                                addForm.setData('body', e.target.value)
                            }
                            rows={3}
                            placeholder="Add a comment..."
                            className="w-full rounded-md border border-input bg-background px-3 py-2 text-sm focus:ring-1 focus:ring-ring focus:outline-none"
                        />
                        {addForm.errors.body && (
                            <p className="text-xs text-destructive">
                                {addForm.errors.body}
                            </p>
                        )}
                        <Button
                            type="submit"
                            size="sm"
                            disabled={
                                addForm.processing || !addForm.data.body.trim()
                            }
                        >
                            Comment
                        </Button>
                    </div>
                </form>
            </div>
        </div>
    );
}

// ── Activity ──────────────────────────────────────────────────────────────────

function ActivitySection({ logs }: { logs: ActivityLog[] }) {
    if (logs.length === 0) {
        return null;
    }

    return (
        <div>
            <div className="mb-3 flex items-center gap-2">
                <Clock className="h-4 w-4 text-muted-foreground" />
                <Label className="text-sm font-semibold">Activity</Label>
            </div>
            <div className="space-y-2">
                {logs.map((log) => (
                    <div
                        key={log.id}
                        className="flex items-start gap-2 text-sm"
                    >
                        <Avatar name={log.user?.name ?? '?'} size="sm" />
                        <div>
                            <span className="font-medium">
                                {log.user?.name}
                            </span>
                            <span className="text-muted-foreground">
                                {' '}
                                {log.description}
                            </span>
                            <span className="ml-2 text-xs text-muted-foreground">
                                {new Date(log.created_at).toLocaleString()}
                            </span>
                        </div>
                    </div>
                ))}
            </div>
        </div>
    );
}

// ── Time Log Widget ───────────────────────────────────────────────────────────

function TimeLogWidget({ project, issue }: { project: Project; issue: Issue }) {
    const [open, setOpen] = useState(false);
    const timeLogs = issue.time_logs ?? [];

    const form = useForm({
        minutes: '',
        description: '',
        logged_date: new Date().toISOString().slice(0, 10),
    });

    function submit(e: React.FormEvent) {
        e.preventDefault();
        form.submit(
            TimeLogController.store({ project: project.id, issue: issue.id }),
            {
                preserveScroll: true,
                onSuccess: () => {
                    form.reset();
                    setOpen(false);
                },
            },
        );
    }

    function deleteLog(log: TimeLog) {
        router.delete(
            TimeLogController.destroy({
                project: project.id,
                issue: issue.id,
                timeLog: log.id,
            }),
            { preserveScroll: true },
        );
    }

    return (
        <div className="rounded-xl border bg-card p-4 shadow-sm">
            <div className="mb-3 flex items-center justify-between">
                <div className="flex items-center gap-2">
                    <Clock className="h-4 w-4 text-muted-foreground" />
                    <Label className="text-sm font-semibold">
                        Time Tracking
                    </Label>
                </div>
                <Button
                    variant="ghost"
                    size="sm"
                    onClick={() => setOpen(!open)}
                >
                    <Plus className="h-3.5 w-3.5" />
                </Button>
            </div>

            {open && (
                <form onSubmit={submit} className="mb-3 space-y-2">
                    <div className="grid grid-cols-2 gap-2">
                        <div>
                            <Label className="text-xs">Minutes</Label>
                            <Input
                                type="number"
                                min="1"
                                value={form.data.minutes}
                                onChange={(e) =>
                                    form.setData('minutes', e.target.value)
                                }
                                placeholder="e.g. 30"
                                className="h-8 text-sm"
                            />
                        </div>
                        <div>
                            <Label className="text-xs">Date</Label>
                            <Input
                                type="date"
                                value={form.data.logged_date}
                                onChange={(e) =>
                                    form.setData('logged_date', e.target.value)
                                }
                                className="h-8 text-sm"
                            />
                        </div>
                    </div>
                    <Input
                        value={form.data.description}
                        onChange={(e) =>
                            form.setData('description', e.target.value)
                        }
                        placeholder="Description (optional)"
                        className="h-8 text-sm"
                    />
                    <div className="flex gap-2">
                        <Button
                            size="sm"
                            type="submit"
                            disabled={form.processing}
                        >
                            Log
                        </Button>
                        <Button
                            size="sm"
                            variant="ghost"
                            type="button"
                            onClick={() => setOpen(false)}
                        >
                            Cancel
                        </Button>
                    </div>
                </form>
            )}

            {timeLogs.length === 0 ? (
                <p className="text-xs text-muted-foreground">
                    No time logged yet.
                </p>
            ) : (
                <div className="space-y-1.5">
                    {timeLogs.map((log) => (
                        <div
                            key={log.id}
                            className="group flex items-start gap-2"
                        >
                            <div className="flex-1">
                                <p className="text-sm font-medium">
                                    {formatMinutes(log.minutes)}{' '}
                                    <span className="text-xs font-normal text-muted-foreground">
                                        by {log.user?.name} · {log.logged_date}
                                    </span>
                                </p>
                                {log.description && (
                                    <p className="text-xs text-muted-foreground">
                                        {log.description}
                                    </p>
                                )}
                            </div>
                            <button
                                className="shrink-0 opacity-0 transition-opacity group-hover:opacity-100"
                                onClick={() => deleteLog(log)}
                            >
                                <Trash2 className="h-3 w-3 text-muted-foreground hover:text-destructive" />
                            </button>
                        </div>
                    ))}
                </div>
            )}
        </div>
    );
}
