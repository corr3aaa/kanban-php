import { useState } from 'react';
import { Head, Link, router, useForm } from '@inertiajs/react';
import {
    Plus,
    Pencil,
    Trash2,
    X,
    ChevronDown,
    ChevronRight,
} from 'lucide-react';
import AppLayout from '@/layouts/app-layout';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Badge } from '@/components/ui/badge';
import * as EpicController from '@/actions/App/Http/Controllers/Projects/EpicController';
import * as IssueController from '@/actions/App/Http/Controllers/Issues/IssueController';
import * as ProjectController from '@/actions/App/Http/Controllers/Projects/ProjectController';
import { dashboard } from '@/routes';
import type { BreadcrumbItem, Project, Epic, Issue } from '@/types';

interface EpicsProps {
    project: Project;
}

const PRIORITY_COLORS: Record<string, string> = {
    highest: 'bg-red-100 text-red-700 dark:bg-red-900/30 dark:text-red-400',
    high: 'bg-orange-100 text-orange-700 dark:bg-orange-900/30 dark:text-orange-400',
    medium: 'bg-yellow-100 text-yellow-700 dark:bg-yellow-900/30 dark:text-yellow-400',
    low: 'bg-blue-100 text-blue-700 dark:bg-blue-900/30 dark:text-blue-400',
    lowest: 'bg-gray-100 text-gray-700 dark:bg-gray-800 dark:text-gray-400',
};

export default function Epics({ project }: EpicsProps) {
    const breadcrumbs: BreadcrumbItem[] = [
        { title: 'Dashboard', href: dashboard() },
        { title: 'Projects', href: ProjectController.index() },
        {
            title: project.name,
            href: IssueController.index['/projects/{project}/board']({
                project: project.id,
            }),
        },
        { title: 'Epics', href: EpicController.index({ project: project.id }) },
    ];

    const epics: Epic[] = project.epics ?? [];
    const [showCreateForm, setShowCreateForm] = useState(false);

    return (
        <AppLayout breadcrumbs={breadcrumbs}>
            <Head title={`${project.name} – Epics`} />

            <div className="mx-auto max-w-4xl space-y-6 px-4 py-8">
                {/* Header */}
                <div className="flex items-center justify-between">
                    <div>
                        <h1 className="text-2xl font-bold">Epics</h1>
                        <p className="text-sm text-muted-foreground">
                            High-level initiatives grouping related issues in{' '}
                            <span className="font-medium">{project.name}</span>.
                        </p>
                    </div>
                    <Button onClick={() => setShowCreateForm(true)}>
                        <Plus className="mr-1.5 h-4 w-4" />
                        New Epic
                    </Button>
                </div>

                {/* Create form */}
                {showCreateForm && (
                    <CreateEpicForm
                        project={project}
                        onClose={() => setShowCreateForm(false)}
                    />
                )}

                {/* Epics list */}
                {epics.length === 0 && !showCreateForm ? (
                    <div className="flex flex-col items-center justify-center rounded-xl border border-dashed py-16 text-center">
                        <div className="mb-3 rounded-full bg-muted p-4">
                            <Layers className="h-6 w-6 text-muted-foreground" />
                        </div>
                        <p className="font-medium">No epics yet</p>
                        <p className="mt-1 text-sm text-muted-foreground">
                            Create your first epic to group related issues.
                        </p>
                        <Button
                            className="mt-4"
                            onClick={() => setShowCreateForm(true)}
                        >
                            <Plus className="mr-1.5 h-4 w-4" />
                            New Epic
                        </Button>
                    </div>
                ) : (
                    <div className="space-y-3">
                        {epics.map((epic) => (
                            <EpicRow
                                key={epic.id}
                                epic={epic}
                                project={project}
                            />
                        ))}
                    </div>
                )}
            </div>
        </AppLayout>
    );
}

// ── Layers icon (local, no extra import needed) ────────────────────────────────
function Layers({ className }: { className?: string }) {
    return (
        <svg
            xmlns="http://www.w3.org/2000/svg"
            width="24"
            height="24"
            viewBox="0 0 24 24"
            fill="none"
            stroke="currentColor"
            strokeWidth="2"
            strokeLinecap="round"
            strokeLinejoin="round"
            className={className}
        >
            <polygon points="12 2 2 7 12 12 22 7 12 2" />
            <polyline points="2 17 12 22 22 17" />
            <polyline points="2 12 12 17 22 12" />
        </svg>
    );
}

// ── Create Epic Form ───────────────────────────────────────────────────────────

function CreateEpicForm({
    project,
    onClose,
}: {
    project: Project;
    onClose: () => void;
}) {
    const form = useForm({
        name: '',
        description: '',
        color: '#6366f1',
        start_date: '',
        due_date: '',
    });

    function submit(e: React.FormEvent) {
        e.preventDefault();
        form.submit(EpicController.store({ project: project.id }), {
            preserveScroll: true,
            onSuccess: () => {
                form.reset();
                onClose();
            },
        });
    }

    return (
        <form
            onSubmit={submit}
            className="rounded-xl border bg-card p-6 shadow-sm"
        >
            <h2 className="mb-4 text-base font-semibold">New Epic</h2>
            <div className="space-y-4">
                <div className="grid gap-4 sm:grid-cols-2">
                    <div className="space-y-1.5 sm:col-span-2">
                        <Label htmlFor="epic-name">Name</Label>
                        <Input
                            id="epic-name"
                            value={form.data.name}
                            onChange={(e) =>
                                form.setData('name', e.target.value)
                            }
                            placeholder="e.g. Authentication refactor"
                            autoFocus
                            required
                        />
                        {form.errors.name && (
                            <p className="text-xs text-destructive">
                                {form.errors.name}
                            </p>
                        )}
                    </div>

                    <div className="space-y-1.5 sm:col-span-2">
                        <Label htmlFor="epic-desc">Description</Label>
                        <textarea
                            id="epic-desc"
                            value={form.data.description}
                            onChange={(e) =>
                                form.setData('description', e.target.value)
                            }
                            rows={2}
                            placeholder="Optional description…"
                            className="w-full rounded-md border border-input bg-background px-3 py-2 text-sm focus:ring-1 focus:ring-ring focus:outline-none"
                        />
                    </div>

                    <div className="space-y-1.5">
                        <Label htmlFor="epic-start">Start Date</Label>
                        <Input
                            id="epic-start"
                            type="date"
                            value={form.data.start_date}
                            onChange={(e) =>
                                form.setData('start_date', e.target.value)
                            }
                        />
                    </div>

                    <div className="space-y-1.5">
                        <Label htmlFor="epic-due">Due Date</Label>
                        <Input
                            id="epic-due"
                            type="date"
                            value={form.data.due_date}
                            onChange={(e) =>
                                form.setData('due_date', e.target.value)
                            }
                        />
                    </div>

                    <div className="space-y-1.5">
                        <Label htmlFor="epic-color">Color</Label>
                        <div className="flex items-center gap-3">
                            <input
                                id="epic-color"
                                type="color"
                                value={form.data.color}
                                onChange={(e) =>
                                    form.setData('color', e.target.value)
                                }
                                className="h-9 w-16 cursor-pointer rounded-md border border-input bg-background p-1"
                            />
                            <span className="font-mono text-sm text-muted-foreground">
                                {form.data.color}
                            </span>
                        </div>
                    </div>
                </div>

                <div className="flex justify-end gap-2">
                    <Button
                        type="button"
                        variant="ghost"
                        onClick={() => {
                            form.reset();
                            onClose();
                        }}
                    >
                        Cancel
                    </Button>
                    <Button type="submit" disabled={form.processing}>
                        {form.processing ? 'Creating…' : 'Create Epic'}
                    </Button>
                </div>
            </div>
        </form>
    );
}

// ── Epic Row ───────────────────────────────────────────────────────────────────

function EpicRow({ epic, project }: { epic: Epic; project: Project }) {
    const [expanded, setExpanded] = useState(false);
    const [editing, setEditing] = useState(false);

    const editForm = useForm({
        name: epic.name,
        description: epic.description ?? '',
        color: epic.color ?? '#6366f1',
        start_date: epic.start_date ?? '',
        due_date: epic.due_date ?? '',
    });

    function submitEdit(e: React.FormEvent) {
        e.preventDefault();
        editForm.patch(
            EpicController.update.url({
                project: project.id,
                epic: epic.id,
            }),
            {
                preserveScroll: true,
                onSuccess: () => setEditing(false),
            },
        );
    }

    function deleteEpic() {
        if (!confirm(`Delete epic "${epic.name}"?`)) {
            return;
        }
        router.delete(
            EpicController.destroy.url({
                project: project.id,
                epic: epic.id,
            }),
            { preserveScroll: true },
        );
    }

    const issues: Issue[] = epic.issues ?? [];
    const issueCount = epic.issues_count ?? issues.length;

    return (
        <div className="rounded-xl border bg-card shadow-sm">
            {editing ? (
                <form onSubmit={submitEdit} className="p-4">
                    <div className="grid gap-3 sm:grid-cols-2">
                        <div className="space-y-1 sm:col-span-2">
                            <Label className="text-xs">Name</Label>
                            <Input
                                value={editForm.data.name}
                                onChange={(e) =>
                                    editForm.setData('name', e.target.value)
                                }
                                autoFocus
                                required
                            />
                            {editForm.errors.name && (
                                <p className="text-xs text-destructive">
                                    {editForm.errors.name}
                                </p>
                            )}
                        </div>
                        <div className="space-y-1 sm:col-span-2">
                            <Label className="text-xs">Description</Label>
                            <textarea
                                value={editForm.data.description}
                                onChange={(e) =>
                                    editForm.setData(
                                        'description',
                                        e.target.value,
                                    )
                                }
                                rows={2}
                                className="w-full rounded-md border border-input bg-background px-3 py-2 text-sm focus:ring-1 focus:ring-ring focus:outline-none"
                            />
                        </div>
                        <div className="space-y-1">
                            <Label className="text-xs">Start Date</Label>
                            <Input
                                type="date"
                                value={editForm.data.start_date}
                                onChange={(e) =>
                                    editForm.setData(
                                        'start_date',
                                        e.target.value,
                                    )
                                }
                            />
                        </div>
                        <div className="space-y-1">
                            <Label className="text-xs">Due Date</Label>
                            <Input
                                type="date"
                                value={editForm.data.due_date}
                                onChange={(e) =>
                                    editForm.setData('due_date', e.target.value)
                                }
                            />
                        </div>
                        <div className="space-y-1">
                            <Label className="text-xs">Color</Label>
                            <div className="flex items-center gap-2">
                                <input
                                    type="color"
                                    value={editForm.data.color}
                                    onChange={(e) =>
                                        editForm.setData(
                                            'color',
                                            e.target.value,
                                        )
                                    }
                                    className="h-9 w-16 cursor-pointer rounded-md border border-input bg-background p-1"
                                />
                                <span className="font-mono text-xs text-muted-foreground">
                                    {editForm.data.color}
                                </span>
                            </div>
                        </div>
                    </div>
                    <div className="mt-3 flex gap-2">
                        <Button
                            size="sm"
                            type="submit"
                            disabled={editForm.processing}
                        >
                            Save
                        </Button>
                        <Button
                            size="sm"
                            variant="ghost"
                            type="button"
                            onClick={() => {
                                editForm.reset();
                                setEditing(false);
                            }}
                        >
                            <X className="h-4 w-4" />
                        </Button>
                    </div>
                </form>
            ) : (
                <>
                    {/* Epic header */}
                    <div className="flex items-center gap-3 px-4 py-3">
                        <button
                            type="button"
                            className="shrink-0 text-muted-foreground hover:text-foreground"
                            onClick={() => setExpanded((v) => !v)}
                            aria-label={expanded ? 'Collapse' : 'Expand'}
                        >
                            {expanded ? (
                                <ChevronDown className="h-4 w-4" />
                            ) : (
                                <ChevronRight className="h-4 w-4" />
                            )}
                        </button>

                        {/* Color swatch */}
                        <span
                            className="h-3 w-3 shrink-0 rounded-full"
                            style={{
                                backgroundColor: epic.color ?? '#6366f1',
                            }}
                        />

                        <div className="min-w-0 flex-1">
                            <p className="truncate font-medium">{epic.name}</p>
                            {epic.description && (
                                <p className="truncate text-xs text-muted-foreground">
                                    {epic.description}
                                </p>
                            )}
                        </div>

                        {/* Date range */}
                        {(epic.start_date || epic.due_date) && (
                            <span className="shrink-0 text-xs text-muted-foreground">
                                {epic.start_date
                                    ? formatDate(epic.start_date)
                                    : '—'}{' '}
                                →{' '}
                                {epic.due_date
                                    ? formatDate(epic.due_date)
                                    : '—'}
                            </span>
                        )}

                        {/* Issue count badge */}
                        <Badge variant="secondary" className="shrink-0">
                            {issueCount} {issueCount === 1 ? 'issue' : 'issues'}
                        </Badge>

                        {/* Actions */}
                        <div className="flex shrink-0 items-center gap-1">
                            <Button
                                variant="ghost"
                                size="sm"
                                className="h-7 w-7 p-0"
                                onClick={() => setEditing(true)}
                            >
                                <Pencil className="h-3.5 w-3.5" />
                            </Button>
                            <Button
                                variant="ghost"
                                size="sm"
                                className="h-7 w-7 p-0 hover:text-destructive"
                                onClick={deleteEpic}
                            >
                                <Trash2 className="h-3.5 w-3.5" />
                            </Button>
                        </div>
                    </div>

                    {/* Progress bar */}
                    <EpicProgress issues={issues} />

                    {/* Issues list */}
                    {expanded && (
                        <div className="border-t">
                            {issues.length === 0 ? (
                                <p className="px-4 py-3 text-sm text-muted-foreground">
                                    No issues linked to this epic.
                                </p>
                            ) : (
                                <div className="divide-y">
                                    {issues.map((issue) => (
                                        <IssueRow
                                            key={issue.id}
                                            issue={issue}
                                            project={project}
                                        />
                                    ))}
                                </div>
                            )}
                        </div>
                    )}
                </>
            )}
        </div>
    );
}

// ── Epic Progress ──────────────────────────────────────────────────────────────

function EpicProgress({ issues }: { issues: Issue[] }) {
    if (issues.length === 0) {
        return null;
    }

    const resolved = issues.filter((i) => i.resolved_at !== null).length;
    const pct = Math.round((resolved / issues.length) * 100);

    return (
        <div className="flex items-center gap-3 px-4 pb-3">
            <div className="h-1.5 flex-1 overflow-hidden rounded-full bg-muted">
                <div
                    className="h-full rounded-full bg-green-500 transition-all"
                    style={{ width: `${pct}%` }}
                />
            </div>
            <span className="shrink-0 text-xs text-muted-foreground">
                {resolved}/{issues.length} done
            </span>
        </div>
    );
}

// ── Issue Row (within epic) ────────────────────────────────────────────────────

function IssueRow({ issue, project }: { issue: Issue; project: Project }) {
    return (
        <Link
            href={IssueController.show.url({
                project: project.id,
                issue: issue.id,
            })}
            className="flex items-center gap-3 px-4 py-2.5 transition-colors hover:bg-muted/50"
        >
            <span
                className={`shrink-0 rounded px-1.5 py-0.5 text-xs font-medium ${PRIORITY_COLORS[issue.priority] ?? ''}`}
            >
                {issue.priority}
            </span>
            <span className="min-w-0 flex-1 truncate text-sm">
                {issue.title}
            </span>
            {issue.column && (
                <span className="shrink-0 text-xs text-muted-foreground">
                    {issue.column.name}
                </span>
            )}
            {issue.assignee && (
                <span className="flex h-6 w-6 shrink-0 items-center justify-center rounded-full bg-primary text-xs font-bold text-primary-foreground">
                    {issue.assignee.name.slice(0, 1).toUpperCase()}
                </span>
            )}
        </Link>
    );
}

// ── Helpers ────────────────────────────────────────────────────────────────────

function formatDate(dateStr: string): string {
    return new Date(dateStr).toLocaleDateString(undefined, {
        month: 'short',
        day: 'numeric',
        year: 'numeric',
    });
}
