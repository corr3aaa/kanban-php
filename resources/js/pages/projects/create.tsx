import { Head, Link, useForm } from '@inertiajs/react';
import { ArrowLeft } from 'lucide-react';
import AppLayout from '@/layouts/app-layout';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import * as ProjectController from '@/actions/App/Http/Controllers/Projects/ProjectController';
import { dashboard } from '@/routes';
import type { BreadcrumbItem } from '@/types';

const breadcrumbs: BreadcrumbItem[] = [
    { title: 'Dashboard', href: dashboard() },
    { title: 'Projects', href: ProjectController.index() },
    { title: 'Create', href: ProjectController.create() },
];

const COLORS = [
    '#6366f1',
    '#8b5cf6',
    '#ec4899',
    '#ef4444',
    '#f97316',
    '#eab308',
    '#22c55e',
    '#14b8a6',
    '#3b82f6',
    '#06b6d4',
];

export default function CreateProject() {
    const form = useForm({
        name: '',
        key: '',
        description: '',
        color: COLORS[0],
    });
    const { data, setData, processing, errors } = form;

    function handleNameChange(value: string) {
        setData('name', value);
        const key = value
            .toUpperCase()
            .replace(/[^A-Z0-9\s]/g, '')
            .split(/\s+/)
            .filter(Boolean)
            .map((w) => w[0])
            .join('')
            .slice(0, 5);
        setData('key', key);
    }

    function submit(e: React.FormEvent) {
        e.preventDefault();
        form.submit(ProjectController.store());
    }

    return (
        <AppLayout breadcrumbs={breadcrumbs}>
            <Head title="Create Project" />
            <div className="mx-auto max-w-lg p-6">
                <div className="mb-6 flex items-center gap-3">
                    <Button variant="ghost" size="sm" asChild>
                        <Link href={ProjectController.index()}>
                            <ArrowLeft className="h-4 w-4" />
                        </Link>
                    </Button>
                    <div>
                        <h1 className="text-xl font-bold">Create Project</h1>
                        <p className="text-sm text-muted-foreground">
                            Set up a new project for your team
                        </p>
                    </div>
                </div>

                <form onSubmit={submit} className="space-y-5">
                    <div className="space-y-1.5">
                        <Label htmlFor="name">
                            Project Name{' '}
                            <span className="text-destructive">*</span>
                        </Label>
                        <Input
                            id="name"
                            value={data.name}
                            onChange={(e) => handleNameChange(e.target.value)}
                            placeholder="e.g. My Awesome App"
                            required
                        />
                        {errors.name && (
                            <p className="text-xs text-destructive">
                                {errors.name}
                            </p>
                        )}
                    </div>

                    <div className="space-y-1.5">
                        <Label htmlFor="key">
                            Project Key{' '}
                            <span className="text-destructive">*</span>
                        </Label>
                        <Input
                            id="key"
                            value={data.key}
                            onChange={(e) =>
                                setData(
                                    'key',
                                    e.target.value.toUpperCase().slice(0, 5),
                                )
                            }
                            placeholder="e.g. APP"
                            maxLength={5}
                            required
                        />
                        <p className="text-xs text-muted-foreground">
                            Short identifier used in issue numbers (e.g. APP-1)
                        </p>
                        {errors.key && (
                            <p className="text-xs text-destructive">
                                {errors.key}
                            </p>
                        )}
                    </div>

                    <div className="space-y-1.5">
                        <Label htmlFor="description">Description</Label>
                        <textarea
                            id="description"
                            value={data.description}
                            onChange={(e) =>
                                setData('description', e.target.value)
                            }
                            placeholder="Describe your project..."
                            rows={3}
                            className="flex w-full rounded-md border border-input bg-background px-3 py-2 text-sm placeholder:text-muted-foreground focus-visible:ring-2 focus-visible:ring-ring focus-visible:ring-offset-2 focus-visible:outline-none"
                        />
                        {errors.description && (
                            <p className="text-xs text-destructive">
                                {errors.description}
                            </p>
                        )}
                    </div>

                    <div className="space-y-1.5">
                        <Label>Color</Label>
                        <div className="flex flex-wrap gap-2">
                            {COLORS.map((color) => (
                                <button
                                    key={color}
                                    type="button"
                                    onClick={() => setData('color', color)}
                                    className="h-7 w-7 rounded-full transition-transform hover:scale-110"
                                    style={{
                                        backgroundColor: color,
                                        outline:
                                            data.color === color
                                                ? `3px solid ${color}`
                                                : 'none',
                                        outlineOffset: '2px',
                                    }}
                                />
                            ))}
                        </div>
                    </div>

                    <div className="flex gap-3 pt-2">
                        <Button
                            type="submit"
                            disabled={processing}
                            className="flex-1"
                        >
                            {processing ? 'Creating...' : 'Create Project'}
                        </Button>
                        <Button variant="outline" asChild>
                            <Link href={ProjectController.index()}>Cancel</Link>
                        </Button>
                    </div>
                </form>
            </div>
        </AppLayout>
    );
}
