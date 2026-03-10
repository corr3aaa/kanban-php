import { useState, useCallback } from 'react';
import { Head, Link, router, useForm } from '@inertiajs/react';
import {
    DndContext,
    DragOverlay,
    PointerSensor,
    useSensor,
    useSensors,
    type DragEndEvent,
    type DragStartEvent,
    type DragOverEvent,
} from '@dnd-kit/core';
import {
    SortableContext,
    verticalListSortingStrategy,
    useSortable,
    arrayMove,
} from '@dnd-kit/sortable';
import { CSS } from '@dnd-kit/utilities';
import {
    Plus,
    MoreHorizontal,
    Bug,
    Bookmark,
    Layers,
    Circle,
    ArrowUp,
    ArrowDown,
    Minus,
    ChevronUp,
    ChevronDown,
} from 'lucide-react';
import AppLayout from '@/layouts/app-layout';
import { Button } from '@/components/ui/button';
import { Badge } from '@/components/ui/badge';
import {
    Dialog,
    DialogContent,
    DialogDescription,
    DialogHeader,
    DialogTitle,
} from '@/components/ui/dialog';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Select } from '@/components/ui/select';
import * as IssueController from '@/actions/App/Http/Controllers/Issues/IssueController';
import * as IssueColumnController from '@/actions/App/Http/Controllers/Issues/IssueColumnController';
import * as ProjectController from '@/actions/App/Http/Controllers/Projects/ProjectController';
import { dashboard } from '@/routes';
import type {
    BreadcrumbItem,
    Project,
    Column,
    Issue,
    IssuePriority,
    IssueType,
    User,
    Epic,
} from '@/types';

interface BoardProps {
    project: Project;
}

export default function Board({ project }: BoardProps) {
    const breadcrumbs: BreadcrumbItem[] = [
        { title: 'Dashboard', href: dashboard() },
        { title: 'Projects', href: ProjectController.index() },
        {
            title: project.name,
            href: IssueController.index['/projects/{project}/board'](project),
        },
    ];

    const board = project.board!;
    const [columns, setColumns] = useState<Column[]>(board.columns ?? []);
    const [activeIssue, setActiveIssue] = useState<Issue | null>(null);
    const [showCreateDialog, setShowCreateDialog] = useState(false);
    const [createColumnId, setCreateColumnId] = useState<number | null>(null);

    const sensors = useSensors(
        useSensor(PointerSensor, { activationConstraint: { distance: 5 } }),
    );

    function findIssue(
        issueId: number,
    ): { issue: Issue; columnId: number } | null {
        for (const col of columns) {
            const issue = (col.issues ?? []).find((i) => i.id === issueId);
            if (issue) {
                return { issue, columnId: col.id };
            }
        }
        return null;
    }

    function handleDragStart(event: DragStartEvent) {
        const found = findIssue(event.active.id as number);
        if (found) {
            setActiveIssue(found.issue);
        }
    }

    function handleDragOver(event: DragOverEvent) {
        const { active, over } = event;
        if (!over) {
            return;
        }

        const activeId = active.id as number;
        const overId = over.id as number | string;

        // Determine if overId is a column id or issue id
        const isOverColumn = columns.some((c) => c.id === overId);

        setColumns((prev) => {
            const newCols = prev.map((col) => ({
                ...col,
                issues: [...(col.issues ?? [])],
            }));

            const sourceColIdx = newCols.findIndex((c) =>
                (c.issues ?? []).some((i) => i.id === activeId),
            );
            if (sourceColIdx === -1) {
                return prev;
            }

            const sourceIssues = newCols[sourceColIdx].issues!;
            const issueIdx = sourceIssues.findIndex((i) => i.id === activeId);
            const [movedIssue] = sourceIssues.splice(issueIdx, 1);

            if (isOverColumn) {
                const destColIdx = newCols.findIndex((c) => c.id === overId);
                if (destColIdx !== -1) {
                    newCols[destColIdx].issues = [
                        ...(newCols[destColIdx].issues ?? []),
                        { ...movedIssue, column_id: overId as number },
                    ];
                }
            } else {
                const destColIdx = newCols.findIndex((c) =>
                    (c.issues ?? []).some((i) => i.id === overId),
                );
                if (destColIdx !== -1) {
                    const destIssues = newCols[destColIdx].issues!;
                    const destIdx = destIssues.findIndex(
                        (i) => i.id === overId,
                    );
                    destIssues.splice(destIdx, 0, {
                        ...movedIssue,
                        column_id: newCols[destColIdx].id,
                    });
                }
            }

            return newCols;
        });
    }

    function handleDragEnd(event: DragEndEvent) {
        const { active, over } = event;
        setActiveIssue(null);

        if (!over) {
            return;
        }

        const activeId = active.id as number;

        // Find the issue in the updated columns state
        const found = findIssueInColumns(columns, activeId);
        if (!found) {
            return;
        }

        const newColumnId = found.columnId;
        const newPosition = found.position;

        router.patch(
            IssueColumnController.update({
                project: project.id,
                issue: activeId,
            }),
            { column_id: newColumnId, position: newPosition },
            { preserveScroll: true },
        );
    }

    return (
        <AppLayout breadcrumbs={breadcrumbs}>
            <Head title={`${project.name} – Board`} />

            <div className="flex h-full flex-col">
                {/* Header */}
                <div className="flex items-center justify-between border-b px-6 py-3">
                    <div className="flex items-center gap-3">
                        <div
                            className="flex h-6 w-6 items-center justify-center rounded text-xs font-bold text-white"
                            style={{
                                backgroundColor: project.color ?? '#6366f1',
                            }}
                        >
                            {project.key.slice(0, 2)}
                        </div>
                        <h1 className="font-semibold">{project.name}</h1>
                        <Badge variant="secondary">Board</Badge>
                    </div>
                    <Button
                        size="sm"
                        onClick={() => {
                            setCreateColumnId(columns[0]?.id ?? null);
                            setShowCreateDialog(true);
                        }}
                    >
                        <Plus className="mr-1 h-4 w-4" />
                        Add Issue
                    </Button>
                </div>

                {/* Board */}
                <div className="flex flex-1 gap-4 overflow-x-auto p-4">
                    <DndContext
                        sensors={sensors}
                        onDragStart={handleDragStart}
                        onDragOver={handleDragOver}
                        onDragEnd={handleDragEnd}
                    >
                        {columns.map((column) => (
                            <BoardColumn
                                key={column.id}
                                column={column}
                                project={project}
                                onAddIssue={() => {
                                    setCreateColumnId(column.id);
                                    setShowCreateDialog(true);
                                }}
                            />
                        ))}

                        <DragOverlay>
                            {activeIssue && (
                                <IssueCard
                                    issue={activeIssue}
                                    project={project}
                                    isDragging
                                />
                            )}
                        </DragOverlay>
                    </DndContext>
                </div>
            </div>

            {showCreateDialog && (
                <CreateIssueDialog
                    project={project}
                    defaultColumnId={createColumnId}
                    onClose={() => setShowCreateDialog(false)}
                />
            )}
        </AppLayout>
    );
}

function findIssueInColumns(
    columns: Column[],
    issueId: number,
): { issue: Issue; columnId: number; position: number } | null {
    for (const col of columns) {
        const idx = (col.issues ?? []).findIndex((i) => i.id === issueId);
        if (idx !== -1) {
            return { issue: col.issues![idx], columnId: col.id, position: idx };
        }
    }
    return null;
}

// Board Column component
function BoardColumn({
    column,
    project,
    onAddIssue,
}: {
    column: Column;
    project: Project;
    onAddIssue: () => void;
}) {
    const issues = column.issues ?? [];

    return (
        <div className="flex w-72 shrink-0 flex-col rounded-xl bg-muted/40 p-2">
            <div className="mb-2 flex items-center justify-between px-1">
                <div className="flex items-center gap-2">
                    {column.color && (
                        <span
                            className="h-2.5 w-2.5 rounded-full"
                            style={{ backgroundColor: column.color }}
                        />
                    )}
                    <span className="text-sm font-semibold">{column.name}</span>
                    <Badge variant="secondary" className="h-5 text-xs">
                        {issues.length}
                    </Badge>
                </div>
                <Button
                    variant="ghost"
                    size="sm"
                    className="h-6 w-6 p-0"
                    onClick={onAddIssue}
                >
                    <Plus className="h-3.5 w-3.5" />
                </Button>
            </div>

            <SortableContext
                id={`column-${column.id}`}
                items={issues.map((i) => i.id)}
                strategy={verticalListSortingStrategy}
            >
                <div
                    className="flex min-h-[80px] flex-col gap-2"
                    id={`col-drop-${column.id}`}
                >
                    {issues.map((issue) => (
                        <SortableIssueCard
                            key={issue.id}
                            issue={issue}
                            project={project}
                        />
                    ))}
                </div>
            </SortableContext>
        </div>
    );
}

// Sortable wrapper for IssueCard
function SortableIssueCard({
    issue,
    project,
}: {
    issue: Issue;
    project: Project;
}) {
    const {
        attributes,
        listeners,
        setNodeRef,
        transform,
        transition,
        isDragging,
    } = useSortable({ id: issue.id });

    const style = {
        transform: CSS.Transform.toString(transform),
        transition,
        opacity: isDragging ? 0.3 : 1,
    };

    return (
        <div ref={setNodeRef} style={style} {...attributes} {...listeners}>
            <IssueCard issue={issue} project={project} />
        </div>
    );
}

// Issue Card
const PRIORITY_ICONS: Record<IssuePriority, React.ReactNode> = {
    highest: <ChevronUp className="h-3 w-3 text-red-500" />,
    high: <ArrowUp className="h-3 w-3 text-orange-500" />,
    medium: <Minus className="h-3 w-3 text-yellow-500" />,
    low: <ArrowDown className="h-3 w-3 text-blue-400" />,
    lowest: <ChevronDown className="h-3 w-3 text-blue-300" />,
};

const TYPE_ICONS: Record<IssueType, React.ReactNode> = {
    task: <Circle className="h-3.5 w-3.5 text-blue-500" />,
    bug: <Bug className="h-3.5 w-3.5 text-red-500" />,
    story: <Bookmark className="h-3.5 w-3.5 text-green-500" />,
    epic: <Layers className="h-3.5 w-3.5 text-purple-500" />,
};

function IssueCard({
    issue,
    project,
    isDragging,
}: {
    issue: Issue;
    project: Project;
    isDragging?: boolean;
}) {
    return (
        <Link
            href={IssueController.show({
                project: project.id,
                issue: issue.id,
            })}
        >
            <div
                className={`group cursor-pointer rounded-lg border bg-card p-3 shadow-sm transition-shadow hover:shadow-md ${isDragging ? 'rotate-2 shadow-lg' : ''}`}
            >
                <div className="mb-2 flex items-start justify-between gap-1">
                    <p className="line-clamp-2 text-sm leading-snug font-medium">
                        {issue.title}
                    </p>
                </div>

                <div className="flex items-center justify-between">
                    <div className="flex items-center gap-1.5">
                        <span title={`Type: ${issue.type}`}>
                            {TYPE_ICONS[issue.type]}
                        </span>
                        <span title={`Priority: ${issue.priority}`}>
                            {PRIORITY_ICONS[issue.priority]}
                        </span>
                        {issue.story_points != null && (
                            <Badge
                                variant="outline"
                                className="h-4 px-1 text-[10px]"
                            >
                                {issue.story_points}
                            </Badge>
                        )}
                    </div>
                    {issue.assignee && (
                        <div
                            className="flex h-6 w-6 items-center justify-center rounded-full bg-primary text-[10px] font-bold text-primary-foreground"
                            title={issue.assignee.name}
                        >
                            {issue.assignee.name.slice(0, 2).toUpperCase()}
                        </div>
                    )}
                </div>
            </div>
        </Link>
    );
}

// Create Issue Dialog
function CreateIssueDialog({
    project,
    defaultColumnId,
    onClose,
}: {
    project: Project;
    defaultColumnId: number | null;
    onClose: () => void;
}) {
    const form = useForm({
        title: '',
        type: 'task' as IssueType,
        priority: 'medium' as IssuePriority,
        column_id: defaultColumnId ?? '',
        assignee_id: '',
        epic_id: '',
        story_points: '',
        description: '',
    });

    function submit(e: React.FormEvent) {
        e.preventDefault();
        form.submit(IssueController.store({ project: project.id }), {
            onSuccess: onClose,
        });
    }

    const members = project.project_members ?? [];
    const epics = project.epics ?? [];
    const columns = project.board?.columns ?? [];

    return (
        <Dialog open onOpenChange={(open) => !open && onClose()}>
            <DialogContent className="max-w-lg">
                <DialogHeader>
                    <DialogTitle>Create Issue</DialogTitle>
                    <DialogDescription>
                        Fill in the details below to create a new issue.
                    </DialogDescription>
                </DialogHeader>
                <form onSubmit={submit} className="mt-2 space-y-4">
                    <div className="space-y-1.5">
                        <Label htmlFor="title">
                            Title <span className="text-destructive">*</span>
                        </Label>
                        <Input
                            id="title"
                            value={form.data.title}
                            onChange={(e) =>
                                form.setData('title', e.target.value)
                            }
                            placeholder="Issue title..."
                            required
                            autoFocus
                        />
                        {form.errors.title && (
                            <p className="text-xs text-destructive">
                                {form.errors.title}
                            </p>
                        )}
                    </div>

                    <div className="grid grid-cols-2 gap-3">
                        <div className="space-y-1.5">
                            <Label htmlFor="type">Type</Label>
                            <select
                                id="type"
                                value={form.data.type}
                                onChange={(e) =>
                                    form.setData(
                                        'type',
                                        e.target.value as IssueType,
                                    )
                                }
                                className="flex h-9 w-full rounded-md border border-input bg-background px-3 py-1 text-sm"
                            >
                                <option value="task">Task</option>
                                <option value="bug">Bug</option>
                                <option value="story">Story</option>
                                <option value="epic">Epic</option>
                            </select>
                        </div>
                        <div className="space-y-1.5">
                            <Label htmlFor="priority">Priority</Label>
                            <select
                                id="priority"
                                value={form.data.priority}
                                onChange={(e) =>
                                    form.setData(
                                        'priority',
                                        e.target.value as IssuePriority,
                                    )
                                }
                                className="flex h-9 w-full rounded-md border border-input bg-background px-3 py-1 text-sm"
                            >
                                <option value="highest">Highest</option>
                                <option value="high">High</option>
                                <option value="medium">Medium</option>
                                <option value="low">Low</option>
                                <option value="lowest">Lowest</option>
                            </select>
                        </div>
                    </div>

                    <div className="grid grid-cols-2 gap-3">
                        <div className="space-y-1.5">
                            <Label htmlFor="column_id">Column</Label>
                            <select
                                id="column_id"
                                value={form.data.column_id}
                                onChange={(e) =>
                                    form.setData('column_id', e.target.value)
                                }
                                className="flex h-9 w-full rounded-md border border-input bg-background px-3 py-1 text-sm"
                            >
                                {columns.map((col) => (
                                    <option key={col.id} value={col.id}>
                                        {col.name}
                                    </option>
                                ))}
                            </select>
                        </div>
                        <div className="space-y-1.5">
                            <Label htmlFor="story_points">Story Points</Label>
                            <select
                                id="story_points"
                                value={form.data.story_points}
                                onChange={(e) =>
                                    form.setData('story_points', e.target.value)
                                }
                                className="flex h-9 w-full rounded-md border border-input bg-background px-3 py-1 text-sm"
                            >
                                <option value="">—</option>
                                {[1, 2, 3, 5, 8, 13, 21].map((p) => (
                                    <option key={p} value={p}>
                                        {p}
                                    </option>
                                ))}
                            </select>
                        </div>
                    </div>

                    <div className="grid grid-cols-2 gap-3">
                        <div className="space-y-1.5">
                            <Label htmlFor="assignee_id">Assignee</Label>
                            <select
                                id="assignee_id"
                                value={form.data.assignee_id}
                                onChange={(e) =>
                                    form.setData('assignee_id', e.target.value)
                                }
                                className="flex h-9 w-full rounded-md border border-input bg-background px-3 py-1 text-sm"
                            >
                                <option value="">Unassigned</option>
                                {members.map((m) => (
                                    <option key={m.user_id} value={m.user_id}>
                                        {m.user?.name}
                                    </option>
                                ))}
                            </select>
                        </div>
                        {epics.length > 0 && (
                            <div className="space-y-1.5">
                                <Label htmlFor="epic_id">Epic</Label>
                                <select
                                    id="epic_id"
                                    value={form.data.epic_id}
                                    onChange={(e) =>
                                        form.setData('epic_id', e.target.value)
                                    }
                                    className="flex h-9 w-full rounded-md border border-input bg-background px-3 py-1 text-sm"
                                >
                                    <option value="">No Epic</option>
                                    {epics.map((epic) => (
                                        <option key={epic.id} value={epic.id}>
                                            {epic.name}
                                        </option>
                                    ))}
                                </select>
                            </div>
                        )}
                    </div>

                    <div className="flex justify-end gap-2 pt-1">
                        <Button
                            type="button"
                            variant="outline"
                            onClick={onClose}
                        >
                            Cancel
                        </Button>
                        <Button type="submit" disabled={form.processing}>
                            {form.processing ? 'Creating...' : 'Create Issue'}
                        </Button>
                    </div>
                </form>
            </DialogContent>
        </Dialog>
    );
}
