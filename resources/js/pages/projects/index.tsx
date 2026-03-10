import { Head, Link } from '@inertiajs/react';
import { Plus, Archive, Settings, Kanban } from 'lucide-react';
import AppLayout from '@/layouts/app-layout';
import { Button } from '@/components/ui/button';
import { Badge } from '@/components/ui/badge';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import * as ProjectController from '@/actions/App/Http/Controllers/Projects/ProjectController';
import * as IssueController from '@/actions/App/Http/Controllers/Issues/IssueController';
import { dashboard } from '@/routes';
import type { BreadcrumbItem, Project } from '@/types';

const breadcrumbs: BreadcrumbItem[] = [
    { title: 'Dashboard', href: dashboard() },
    { title: 'Projects', href: ProjectController.index() },
];

export default function ProjectsIndex({ projects }: { projects: Project[] }) {
    return (
        <AppLayout breadcrumbs={breadcrumbs}>
            <Head title="Projects" />
            <div className="flex flex-col gap-6 p-6">
                <div className="flex items-center justify-between">
                    <div>
                        <h1 className="text-2xl font-bold">Projects</h1>
                        <p className="text-sm text-muted-foreground">
                            Manage your projects and teams
                        </p>
                    </div>
                    <Button asChild>
                        <Link href={ProjectController.create()}>
                            <Plus className="mr-2 h-4 w-4" />
                            New Project
                        </Link>
                    </Button>
                </div>

                {projects.length === 0 ? (
                    <div className="flex flex-col items-center justify-center rounded-xl border border-dashed p-12 text-center">
                        <Kanban className="mb-4 h-12 w-12 text-muted-foreground" />
                        <h3 className="mb-1 text-lg font-semibold">
                            No projects yet
                        </h3>
                        <p className="mb-4 text-sm text-muted-foreground">
                            Create your first project to get started.
                        </p>
                        <Button asChild>
                            <Link href={ProjectController.create()}>
                                <Plus className="mr-2 h-4 w-4" />
                                Create Project
                            </Link>
                        </Button>
                    </div>
                ) : (
                    <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
                        {projects.map((project) => (
                            <ProjectCard key={project.id} project={project} />
                        ))}
                    </div>
                )}
            </div>
        </AppLayout>
    );
}

function ProjectCard({ project }: { project: Project }) {
    return (
        <Card className="transition-shadow hover:shadow-md">
            <CardHeader className="pb-3">
                <div className="flex items-start justify-between gap-2">
                    <div className="flex items-center gap-2">
                        <div
                            className="flex h-8 w-8 shrink-0 items-center justify-center rounded-md text-sm font-bold text-white"
                            style={{
                                backgroundColor: project.color ?? '#6366f1',
                            }}
                        >
                            {project.key.slice(0, 2)}
                        </div>
                        <div>
                            <CardTitle className="text-base leading-tight">
                                {project.name}
                            </CardTitle>
                            <span className="text-xs text-muted-foreground">
                                {project.key}
                            </span>
                        </div>
                    </div>
                    {project.is_archived && (
                        <Badge variant="secondary" className="shrink-0">
                            <Archive className="mr-1 h-3 w-3" />
                            Archived
                        </Badge>
                    )}
                </div>
            </CardHeader>
            <CardContent className="pt-0">
                {project.description && (
                    <p className="mb-3 line-clamp-2 text-sm text-muted-foreground">
                        {project.description}
                    </p>
                )}
                <div className="flex items-center gap-4 text-xs text-muted-foreground">
                    <span>{project.issues_count ?? 0} issues</span>
                    <span>by {project.owner?.name}</span>
                </div>
                <div className="mt-3 flex gap-2">
                    <Button
                        variant="outline"
                        size="sm"
                        asChild
                        className="flex-1"
                    >
                        <Link
                            href={IssueController.index[
                                '/projects/{project}/board'
                            ]({
                                project: project.id,
                            })}
                        >
                            <Kanban className="mr-1 h-3 w-3" />
                            Board
                        </Link>
                    </Button>
                    <Button variant="outline" size="sm" asChild>
                        <Link
                            href={ProjectController.edit({
                                project: project.id,
                            })}
                        >
                            <Settings className="h-3 w-3" />
                        </Link>
                    </Button>
                </div>
            </CardContent>
        </Card>
    );
}
