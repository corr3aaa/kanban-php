import { useState } from 'react';
import { Head, router, useForm } from '@inertiajs/react';
import { Trash2, Plus, GripVertical, X } from 'lucide-react';
import AppLayout from '@/layouts/app-layout';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Badge } from '@/components/ui/badge';
import * as ProjectController from '@/actions/App/Http/Controllers/Projects/ProjectController';
import * as ProjectMemberController from '@/actions/App/Http/Controllers/Projects/ProjectMemberController';
import * as ColumnController from '@/actions/App/Http/Controllers/Boards/ColumnController';
import * as IssueController from '@/actions/App/Http/Controllers/Issues/IssueController';
import { dashboard } from '@/routes';
import type {
    BreadcrumbItem,
    Project,
    ProjectMember,
    Column,
    ProjectRole,
} from '@/types';

interface EditProps {
    project: Project;
}

const ROLE_COLORS: Record<ProjectRole, string> = {
    admin: 'bg-red-100 text-red-700 dark:bg-red-900/30 dark:text-red-400',
    member: 'bg-blue-100 text-blue-700 dark:bg-blue-900/30 dark:text-blue-400',
    viewer: 'bg-gray-100 text-gray-700 dark:bg-gray-800 dark:text-gray-400',
};

export default function EditProject({ project }: EditProps) {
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
            title: 'Settings',
            href: ProjectController.edit({ project: project.id }),
        },
    ];

    return (
        <AppLayout breadcrumbs={breadcrumbs}>
            <Head title={`${project.name} – Settings`} />

            <div className="mx-auto max-w-3xl space-y-8 px-4 py-8">
                <div>
                    <h1 className="text-2xl font-bold">Project Settings</h1>
                    <p className="text-sm text-muted-foreground">
                        Manage details, members, and columns for{' '}
                        <span className="font-medium">{project.name}</span>.
                    </p>
                </div>

                <ProjectDetailsSection project={project} />
                <MembersSection project={project} />
                <ColumnsSection project={project} />
                <DangerZoneSection project={project} />
            </div>
        </AppLayout>
    );
}

// ── Project Details ────────────────────────────────────────────────────────────

function ProjectDetailsSection({ project }: { project: Project }) {
    const form = useForm({
        name: project.name,
        key: project.key,
        description: project.description ?? '',
        color: project.color ?? '#6366f1',
    });

    function submit(e: React.FormEvent) {
        e.preventDefault();
        form.submit(ProjectController.update({ project: project.id }), {
            preserveScroll: true,
        });
    }

    return (
        <section className="rounded-xl border bg-card p-6 shadow-sm">
            <h2 className="mb-4 text-base font-semibold">Project Details</h2>
            <form onSubmit={submit} className="space-y-4">
                <div className="grid gap-4 sm:grid-cols-2">
                    <div className="space-y-1.5">
                        <Label htmlFor="name">Project Name</Label>
                        <Input
                            id="name"
                            value={form.data.name}
                            onChange={(e) =>
                                form.setData('name', e.target.value)
                            }
                            required
                        />
                        {form.errors.name && (
                            <p className="text-xs text-destructive">
                                {form.errors.name}
                            </p>
                        )}
                    </div>
                    <div className="space-y-1.5">
                        <Label htmlFor="key">Project Key</Label>
                        <Input
                            id="key"
                            value={form.data.key}
                            onChange={(e) =>
                                form.setData(
                                    'key',
                                    e.target.value
                                        .toUpperCase()
                                        .replace(/[^A-Z0-9]/g, ''),
                                )
                            }
                            maxLength={10}
                            required
                        />
                        {form.errors.key && (
                            <p className="text-xs text-destructive">
                                {form.errors.key}
                            </p>
                        )}
                    </div>
                </div>

                <div className="space-y-1.5">
                    <Label htmlFor="description">Description</Label>
                    <textarea
                        id="description"
                        value={form.data.description}
                        onChange={(e) =>
                            form.setData('description', e.target.value)
                        }
                        rows={3}
                        className="w-full rounded-md border border-input bg-background px-3 py-2 text-sm focus:ring-1 focus:ring-ring focus:outline-none"
                    />
                </div>

                <div className="space-y-1.5">
                    <Label htmlFor="color">Project Color</Label>
                    <div className="flex items-center gap-3">
                        <input
                            id="color"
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

                <div className="flex justify-end">
                    <Button type="submit" disabled={form.processing}>
                        {form.processing ? 'Saving...' : 'Save Changes'}
                    </Button>
                </div>
            </form>
        </section>
    );
}

// ── Members ────────────────────────────────────────────────────────────────────

function MembersSection({ project }: { project: Project }) {
    const members = project.project_members ?? [];
    const addForm = useForm({ email: '', role: 'member' as ProjectRole });
    const [addingMember, setAddingMember] = useState(false);

    function submitAdd(e: React.FormEvent) {
        e.preventDefault();
        addForm.submit(ProjectMemberController.store({ project: project.id }), {
            preserveScroll: true,
            onSuccess: () => {
                addForm.reset();
                setAddingMember(false);
            },
        });
    }

    function updateRole(member: ProjectMember, role: ProjectRole) {
        router.patch(
            ProjectMemberController.update.url({
                project: project.id,
                member: member.id,
            }),
            { role },
            { preserveScroll: true },
        );
    }

    function removeMember(member: ProjectMember) {
        if (!confirm(`Remove ${member.user?.name} from this project?`)) {
            return;
        }
        router.delete(
            ProjectMemberController.destroy.url({
                project: project.id,
                member: member.id,
            }),
            { preserveScroll: true },
        );
    }

    return (
        <section className="rounded-xl border bg-card p-6 shadow-sm">
            <div className="mb-4 flex items-center justify-between">
                <h2 className="text-base font-semibold">Members</h2>
                <Button size="sm" onClick={() => setAddingMember(true)}>
                    <Plus className="mr-1 h-3.5 w-3.5" />
                    Add Member
                </Button>
            </div>

            {addingMember && (
                <form
                    onSubmit={submitAdd}
                    className="mb-4 rounded-lg border bg-muted/30 p-4"
                >
                    <div className="grid gap-3 sm:grid-cols-3">
                        <div className="space-y-1 sm:col-span-2">
                            <Label htmlFor="email" className="text-xs">
                                Email
                            </Label>
                            <Input
                                id="email"
                                type="email"
                                value={addForm.data.email}
                                onChange={(e) =>
                                    addForm.setData('email', e.target.value)
                                }
                                placeholder="user@example.com"
                                autoFocus
                            />
                            {addForm.errors.email && (
                                <p className="text-xs text-destructive">
                                    {addForm.errors.email}
                                </p>
                            )}
                        </div>
                        <div className="space-y-1">
                            <Label htmlFor="member-role" className="text-xs">
                                Role
                            </Label>
                            <select
                                id="member-role"
                                value={addForm.data.role}
                                onChange={(e) =>
                                    addForm.setData(
                                        'role',
                                        e.target.value as ProjectRole,
                                    )
                                }
                                className="flex h-9 w-full rounded-md border border-input bg-background px-3 py-1 text-sm"
                            >
                                <option value="admin">Admin</option>
                                <option value="member">Member</option>
                                <option value="viewer">Viewer</option>
                            </select>
                        </div>
                    </div>
                    <div className="mt-3 flex gap-2">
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
                                setAddingMember(false);
                            }}
                        >
                            <X className="h-4 w-4" />
                        </Button>
                    </div>
                </form>
            )}

            <div className="space-y-2">
                {members.map((member) => (
                    <div
                        key={member.id}
                        className="flex items-center gap-3 rounded-lg border px-4 py-2.5"
                    >
                        <div className="flex h-8 w-8 shrink-0 items-center justify-center rounded-full bg-primary text-xs font-bold text-primary-foreground">
                            {(member.user?.name ?? '?')
                                .slice(0, 2)
                                .toUpperCase()}
                        </div>
                        <div className="min-w-0 flex-1">
                            <p className="text-sm font-medium">
                                {member.user?.name}
                            </p>
                            <p className="truncate text-xs text-muted-foreground">
                                {member.user?.email}
                            </p>
                        </div>
                        {member.user_id === project.owner_id ? (
                            <Badge
                                variant="secondary"
                                className="shrink-0 text-xs"
                            >
                                Owner
                            </Badge>
                        ) : (
                            <>
                                <select
                                    value={member.role}
                                    onChange={(e) =>
                                        updateRole(
                                            member,
                                            e.target.value as ProjectRole,
                                        )
                                    }
                                    className={`shrink-0 rounded-full border-0 px-2 py-0.5 text-xs font-medium ${ROLE_COLORS[member.role]}`}
                                >
                                    <option value="admin">Admin</option>
                                    <option value="member">Member</option>
                                    <option value="viewer">Viewer</option>
                                </select>
                                <Button
                                    variant="ghost"
                                    size="sm"
                                    className="h-7 w-7 shrink-0 p-0 hover:text-destructive"
                                    onClick={() => removeMember(member)}
                                >
                                    <X className="h-3.5 w-3.5" />
                                </Button>
                            </>
                        )}
                    </div>
                ))}
            </div>
        </section>
    );
}

// ── Columns ────────────────────────────────────────────────────────────────────

function ColumnsSection({ project }: { project: Project }) {
    const columns = project.board?.columns ?? [];
    const addForm = useForm({ name: '', color: '', is_done_column: false });
    const [addingColumn, setAddingColumn] = useState(false);

    function submitAdd(e: React.FormEvent) {
        e.preventDefault();
        addForm.submit(ColumnController.store({ project: project.id }), {
            preserveScroll: true,
            onSuccess: () => {
                addForm.reset();
                setAddingColumn(false);
            },
        });
    }

    function deleteColumn(column: Column) {
        if (
            !confirm(
                `Delete column "${column.name}"? Issues must be moved first.`,
            )
        ) {
            return;
        }
        router.delete(
            ColumnController.destroy.url({
                project: project.id,
                column: column.id,
            }),
            { preserveScroll: true },
        );
    }

    function toggleDone(column: Column) {
        router.patch(
            ColumnController.update.url({
                project: project.id,
                column: column.id,
            }),
            { is_done_column: !column.is_done_column },
            { preserveScroll: true },
        );
    }

    return (
        <section className="rounded-xl border bg-card p-6 shadow-sm">
            <div className="mb-4 flex items-center justify-between">
                <div>
                    <h2 className="text-base font-semibold">Board Columns</h2>
                    <p className="text-xs text-muted-foreground">
                        Columns marked as "Done" will resolve issues
                        automatically.
                    </p>
                </div>
                <Button size="sm" onClick={() => setAddingColumn(true)}>
                    <Plus className="mr-1 h-3.5 w-3.5" />
                    Add Column
                </Button>
            </div>

            <div className="mb-3 space-y-2">
                {columns.map((col) => (
                    <div
                        key={col.id}
                        className="flex items-center gap-3 rounded-lg border px-4 py-2.5"
                    >
                        <GripVertical className="h-4 w-4 shrink-0 text-muted-foreground" />
                        {col.color && (
                            <span
                                className="h-3 w-3 shrink-0 rounded-full"
                                style={{ backgroundColor: col.color }}
                            />
                        )}
                        <span className="flex-1 text-sm font-medium">
                            {col.name}
                        </span>
                        <button
                            className={`shrink-0 rounded-full px-2 py-0.5 text-xs font-medium transition-colors ${
                                col.is_done_column
                                    ? 'bg-green-100 text-green-700 dark:bg-green-900/30 dark:text-green-400'
                                    : 'bg-muted text-muted-foreground'
                            }`}
                            onClick={() => toggleDone(col)}
                            title="Toggle done column"
                        >
                            {col.is_done_column ? 'Done' : 'In Progress'}
                        </button>
                        <Button
                            variant="ghost"
                            size="sm"
                            className="h-7 w-7 shrink-0 p-0 hover:text-destructive"
                            onClick={() => deleteColumn(col)}
                        >
                            <Trash2 className="h-3.5 w-3.5" />
                        </Button>
                    </div>
                ))}
            </div>

            {addingColumn && (
                <form
                    onSubmit={submitAdd}
                    className="rounded-lg border bg-muted/30 p-4"
                >
                    <div className="grid gap-3 sm:grid-cols-3">
                        <div className="space-y-1 sm:col-span-2">
                            <Label htmlFor="col-name" className="text-xs">
                                Column Name
                            </Label>
                            <Input
                                id="col-name"
                                value={addForm.data.name}
                                onChange={(e) =>
                                    addForm.setData('name', e.target.value)
                                }
                                placeholder="e.g. Testing"
                                autoFocus
                                required
                            />
                        </div>
                        <div className="space-y-1">
                            <Label htmlFor="col-color" className="text-xs">
                                Color
                            </Label>
                            <Input
                                id="col-color"
                                type="color"
                                value={addForm.data.color}
                                onChange={(e) =>
                                    addForm.setData('color', e.target.value)
                                }
                                className="h-9 w-full cursor-pointer p-1"
                            />
                        </div>
                    </div>
                    <div className="mt-3 flex items-center gap-4">
                        <label className="flex cursor-pointer items-center gap-2 text-sm">
                            <input
                                type="checkbox"
                                checked={addForm.data.is_done_column}
                                onChange={(e) =>
                                    addForm.setData(
                                        'is_done_column',
                                        e.target.checked,
                                    )
                                }
                                className="h-4 w-4"
                            />
                            Mark as Done column
                        </label>
                        <div className="ml-auto flex gap-2">
                            <Button
                                size="sm"
                                type="submit"
                                disabled={addForm.processing}
                            >
                                Add Column
                            </Button>
                            <Button
                                size="sm"
                                variant="ghost"
                                type="button"
                                onClick={() => {
                                    addForm.reset();
                                    setAddingColumn(false);
                                }}
                            >
                                <X className="h-4 w-4" />
                            </Button>
                        </div>
                    </div>
                </form>
            )}
        </section>
    );
}

// ── Danger Zone ────────────────────────────────────────────────────────────────

function DangerZoneSection({ project }: { project: Project }) {
    function archiveProject() {
        const action = project.is_archived ? 'unarchive' : 'archive';
        if (!confirm(`Are you sure you want to ${action} this project?`)) {
            return;
        }
        router.post(
            ProjectController.archive.url({ project: project.id }),
            {},
            {
                preserveScroll: true,
            },
        );
    }

    function deleteProject() {
        if (
            !confirm(
                `Delete "${project.name}"? This will permanently delete all issues, comments, and attachments.`,
            )
        ) {
            return;
        }
        router.delete(ProjectController.destroy.url({ project: project.id }));
    }

    return (
        <section className="rounded-xl border border-destructive/30 p-6">
            <h2 className="mb-4 text-base font-semibold text-destructive">
                Danger Zone
            </h2>
            <div className="space-y-3">
                <div className="flex items-center justify-between gap-4 rounded-lg border border-destructive/20 px-4 py-3">
                    <div>
                        <p className="text-sm font-medium">
                            {project.is_archived
                                ? 'Unarchive Project'
                                : 'Archive Project'}
                        </p>
                        <p className="text-xs text-muted-foreground">
                            {project.is_archived
                                ? 'Restore this project to active status.'
                                : 'Mark this project as archived. It will be hidden from the projects list.'}
                        </p>
                    </div>
                    <Button
                        variant="outline"
                        size="sm"
                        onClick={archiveProject}
                        className="shrink-0"
                    >
                        {project.is_archived ? 'Unarchive' : 'Archive'}
                    </Button>
                </div>

                <div className="flex items-center justify-between gap-4 rounded-lg border border-destructive/20 px-4 py-3">
                    <div>
                        <p className="text-sm font-medium">Delete Project</p>
                        <p className="text-xs text-muted-foreground">
                            Permanently delete this project and all of its data.
                        </p>
                    </div>
                    <Button
                        variant="destructive"
                        size="sm"
                        onClick={deleteProject}
                        className="shrink-0"
                    >
                        <Trash2 className="mr-1 h-3.5 w-3.5" />
                        Delete
                    </Button>
                </div>
            </div>
        </section>
    );
}
