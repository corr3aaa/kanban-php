import { Head, Link } from '@inertiajs/react';
import { Clock, Folder, AlertCircle } from 'lucide-react';
import AppLayout from '@/layouts/app-layout';
import { Badge } from '@/components/ui/badge';
import * as IssueController from '@/actions/App/Http/Controllers/Issues/IssueController';
import * as ProjectController from '@/actions/App/Http/Controllers/Projects/ProjectController';
import { dashboard } from '@/routes';
import type { BreadcrumbItem, Issue, ActivityLog, Project } from '@/types';

interface DashboardProps {
    assignedIssues: Issue[];
    recentActivity: ActivityLog[];
    userProjects: Project[];
}

const breadcrumbs: BreadcrumbItem[] = [
    {
        title: 'Dashboard',
        href: dashboard(),
    },
];

const PRIORITY_COLORS: Record<string, string> = {
    highest: 'bg-red-100 text-red-700 dark:bg-red-900/30 dark:text-red-400',
    high: 'bg-orange-100 text-orange-700 dark:bg-orange-900/30 dark:text-orange-400',
    medium: 'bg-yellow-100 text-yellow-700 dark:bg-yellow-900/30 dark:text-yellow-400',
    low: 'bg-blue-100 text-blue-700 dark:bg-blue-900/30 dark:text-blue-400',
    lowest: 'bg-gray-100 text-gray-700 dark:bg-gray-800 dark:text-gray-400',
};

export default function Dashboard({
    assignedIssues,
    recentActivity,
    userProjects,
}: DashboardProps) {
    return (
        <AppLayout breadcrumbs={breadcrumbs}>
            <Head title="Dashboard" />

            <div className="space-y-6 p-4 md:p-6">
                {/* Stats row */}
                <div className="grid gap-4 sm:grid-cols-3">
                    <StatCard
                        label="Assigned to me"
                        value={assignedIssues.length}
                        icon={
                            <AlertCircle className="h-4 w-4 text-muted-foreground" />
                        }
                    />
                    <StatCard
                        label="My projects"
                        value={userProjects.length}
                        icon={
                            <Folder className="h-4 w-4 text-muted-foreground" />
                        }
                    />
                    <StatCard
                        label="Recent activity"
                        value={recentActivity.length}
                        icon={
                            <Clock className="h-4 w-4 text-muted-foreground" />
                        }
                    />
                </div>

                <div className="grid gap-6 lg:grid-cols-3">
                    {/* Assigned issues */}
                    <div className="space-y-4 lg:col-span-2">
                        <h2 className="text-base font-semibold">
                            Assigned to me
                        </h2>
                        {assignedIssues.length === 0 ? (
                            <EmptyState message="No issues assigned to you." />
                        ) : (
                            <div className="divide-y rounded-xl border bg-card shadow-sm">
                                {assignedIssues.map((issue) => (
                                    <AssignedIssueRow
                                        key={issue.id}
                                        issue={issue}
                                    />
                                ))}
                            </div>
                        )}

                        {/* Projects list */}
                        <h2 className="pt-2 text-base font-semibold">
                            My projects
                        </h2>
                        {userProjects.length === 0 ? (
                            <EmptyState message="You don't belong to any projects yet." />
                        ) : (
                            <div className="grid gap-3 sm:grid-cols-2">
                                {userProjects.map((project) => (
                                    <ProjectCard
                                        key={project.id}
                                        project={project}
                                    />
                                ))}
                            </div>
                        )}
                    </div>

                    {/* Recent activity */}
                    <div className="space-y-4">
                        <h2 className="text-base font-semibold">
                            Recent Activity
                        </h2>
                        {recentActivity.length === 0 ? (
                            <EmptyState message="No recent activity." />
                        ) : (
                            <div className="divide-y rounded-xl border bg-card shadow-sm">
                                {recentActivity.map((log) => (
                                    <ActivityRow key={log.id} log={log} />
                                ))}
                            </div>
                        )}
                    </div>
                </div>
            </div>
        </AppLayout>
    );
}

// ── Stat Card ─────────────────────────────────────────────────────────────────

function StatCard({
    label,
    value,
    icon,
}: {
    label: string;
    value: number;
    icon: React.ReactNode;
}) {
    return (
        <div className="rounded-xl border bg-card p-5 shadow-sm">
            <div className="flex items-center justify-between">
                <p className="text-xs font-medium tracking-wide text-muted-foreground uppercase">
                    {label}
                </p>
                {icon}
            </div>
            <p className="mt-2 text-3xl font-bold tabular-nums">{value}</p>
        </div>
    );
}

// ── Empty State ───────────────────────────────────────────────────────────────

function EmptyState({ message }: { message: string }) {
    return (
        <div className="flex items-center justify-center rounded-xl border border-dashed py-8">
            <p className="text-sm text-muted-foreground">{message}</p>
        </div>
    );
}

// ── Assigned Issue Row ────────────────────────────────────────────────────────

function AssignedIssueRow({ issue }: { issue: Issue }) {
    const project = issue.project;
    if (!project) {
        return null;
    }

    return (
        <Link
            href={IssueController.show.url({
                project: project.id,
                issue: issue.id,
            })}
            className="flex items-center gap-3 px-4 py-3 transition-colors hover:bg-muted/50"
        >
            {/* Priority badge */}
            <span
                className={`shrink-0 rounded px-1.5 py-0.5 text-xs font-medium ${PRIORITY_COLORS[issue.priority] ?? ''}`}
            >
                {issue.priority}
            </span>

            <div className="min-w-0 flex-1">
                <p className="truncate text-sm font-medium">{issue.title}</p>
                <p className="text-xs text-muted-foreground">
                    {project.key} · {issue.column?.name ?? 'Backlog'}
                </p>
            </div>

            {/* Type badge */}
            <Badge variant="secondary" className="shrink-0 text-xs capitalize">
                {issue.type}
            </Badge>
        </Link>
    );
}

// ── Project Card ──────────────────────────────────────────────────────────────

function ProjectCard({ project }: { project: Project }) {
    return (
        <Link
            href={IssueController.index['/projects/{project}/board']({
                project: project.id,
            })}
            className="flex flex-col gap-2 rounded-xl border bg-card p-4 shadow-sm transition-colors hover:bg-muted/40"
        >
            <div className="flex items-center gap-2">
                <span
                    className="h-3 w-3 shrink-0 rounded-full"
                    style={{ backgroundColor: project.color ?? '#6366f1' }}
                />
                <span className="truncate font-medium">{project.name}</span>
                {project.is_archived && (
                    <Badge
                        variant="secondary"
                        className="ml-auto shrink-0 text-xs"
                    >
                        Archived
                    </Badge>
                )}
            </div>
            {project.description && (
                <p className="line-clamp-2 text-xs text-muted-foreground">
                    {project.description}
                </p>
            )}
            <div className="mt-auto flex items-center gap-3 text-xs text-muted-foreground">
                <span>{project.issues_count ?? 0} total issues</span>
                {project.open_issues_count !== undefined && (
                    <span>{project.open_issues_count} open</span>
                )}
            </div>
        </Link>
    );
}

// ── Activity Row ──────────────────────────────────────────────────────────────

function ActivityRow({ log }: { log: ActivityLog }) {
    const issueProject = log.issue?.project;

    return (
        <div className="flex items-start gap-3 px-4 py-3">
            {/* Avatar */}
            <div className="mt-0.5 flex h-7 w-7 shrink-0 items-center justify-center rounded-full bg-primary text-xs font-bold text-primary-foreground">
                {(log.user?.name ?? '?').slice(0, 1).toUpperCase()}
            </div>
            <div className="min-w-0 flex-1">
                <p className="text-sm">
                    <span className="font-medium">{log.user?.name}</span>{' '}
                    <span className="text-muted-foreground">
                        {log.description}
                    </span>
                </p>
                {log.issue && issueProject && (
                    <Link
                        href={IssueController.show.url({
                            project: issueProject.id,
                            issue: log.issue.id,
                        })}
                        className="block truncate text-xs text-primary hover:underline"
                    >
                        {issueProject.key}-{log.issue.id}: {log.issue.title}
                    </Link>
                )}
                <p className="mt-0.5 text-xs text-muted-foreground">
                    {timeAgo(log.created_at)}
                </p>
            </div>
        </div>
    );
}

// ── Helpers ───────────────────────────────────────────────────────────────────

function timeAgo(dateStr: string): string {
    const seconds = Math.floor(
        (Date.now() - new Date(dateStr).getTime()) / 1000,
    );
    if (seconds < 60) {
        return 'just now';
    }
    if (seconds < 3600) {
        return `${Math.floor(seconds / 60)}m ago`;
    }
    if (seconds < 86400) {
        return `${Math.floor(seconds / 3600)}h ago`;
    }
    return `${Math.floor(seconds / 86400)}d ago`;
}
