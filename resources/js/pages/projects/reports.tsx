import { Head } from '@inertiajs/react';
import AppLayout from '@/layouts/app-layout';
import * as ReportController from '@/actions/App/Http/Controllers/Reports/ReportController';
import * as IssueController from '@/actions/App/Http/Controllers/Issues/IssueController';
import * as ProjectController from '@/actions/App/Http/Controllers/Projects/ProjectController';
import { dashboard } from '@/routes';
import type { BreadcrumbItem, Project } from '@/types';

interface ThroughputPoint {
    date: string;
    count: number;
}

interface LeadTimePoint {
    date: string;
    avg_days: number;
}

interface BurndownPoint {
    date: string;
    completed_points: number;
}

interface DistributionPoint {
    type?: string;
    priority?: string;
    count: number;
}

interface ReportsProps {
    project: Project;
    throughput: ThroughputPoint[];
    leadTimeData: LeadTimePoint[];
    burndown: BurndownPoint[];
    totalPoints: number;
    issuesByType: DistributionPoint[];
    issuesByPriority: DistributionPoint[];
}

const TYPE_COLORS: Record<string, string> = {
    task: '#6366f1',
    bug: '#ef4444',
    story: '#22c55e',
    epic: '#f59e0b',
};

const PRIORITY_COLORS: Record<string, string> = {
    highest: '#ef4444',
    high: '#f97316',
    medium: '#eab308',
    low: '#3b82f6',
    lowest: '#94a3b8',
};

export default function Reports({
    project,
    throughput,
    leadTimeData,
    burndown,
    totalPoints,
    issuesByType,
    issuesByPriority,
}: ReportsProps) {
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
            title: 'Reports',
            href: ReportController.index({ project: project.id }),
        },
    ];

    const totalIssues = issuesByType.reduce((s, d) => s + d.count, 0);

    return (
        <AppLayout breadcrumbs={breadcrumbs}>
            <Head title={`${project.name} – Reports`} />

            <div className="mx-auto max-w-5xl space-y-8 px-4 py-8">
                {/* Header */}
                <div>
                    <h1 className="text-2xl font-bold">Reports</h1>
                    <p className="text-sm text-muted-foreground">
                        Metrics and insights for{' '}
                        <span className="font-medium">{project.name}</span>.
                    </p>
                </div>

                {/* Summary cards */}
                <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
                    <StatCard
                        label="Total Issues"
                        value={totalIssues.toString()}
                    />
                    <StatCard
                        label="Story Points"
                        value={totalPoints.toString()}
                    />
                    <StatCard
                        label="Avg Lead Time"
                        value={
                            leadTimeData.length > 0
                                ? `${(
                                      leadTimeData.reduce(
                                          (s, d) => s + d.avg_days,
                                          0,
                                      ) / leadTimeData.length
                                  ).toFixed(1)} days`
                                : '—'
                        }
                    />
                    <StatCard
                        label="Completed Points"
                        value={
                            burndown.length > 0
                                ? burndown[
                                      burndown.length - 1
                                  ].completed_points.toString()
                                : '0'
                        }
                    />
                </div>

                {/* Throughput chart */}
                <ChartCard
                    title="Throughput"
                    subtitle="Issues completed per day"
                >
                    {throughput.length === 0 ? (
                        <EmptyChart />
                    ) : (
                        <BarChart
                            data={throughput.map((d) => ({
                                label: shortDate(d.date),
                                value: d.count,
                            }))}
                            color="#6366f1"
                        />
                    )}
                </ChartCard>

                {/* Lead time chart */}
                <ChartCard
                    title="Lead Time"
                    subtitle="Average days from creation to completion"
                >
                    {leadTimeData.length === 0 ? (
                        <EmptyChart />
                    ) : (
                        <BarChart
                            data={leadTimeData.map((d) => ({
                                label: shortDate(d.date),
                                value: d.avg_days,
                            }))}
                            color="#22c55e"
                            formatValue={(v) => `${v.toFixed(1)}d`}
                        />
                    )}
                </ChartCard>

                {/* Burndown chart */}
                <ChartCard
                    title="Burnup"
                    subtitle="Cumulative story points completed over time"
                >
                    {burndown.length === 0 ? (
                        <EmptyChart />
                    ) : (
                        <LineChart
                            data={burndown.map((d) => ({
                                label: shortDate(d.date),
                                value: d.completed_points,
                            }))}
                            color="#f59e0b"
                            totalPoints={totalPoints}
                        />
                    )}
                </ChartCard>

                {/* Distribution charts row */}
                <div className="grid gap-6 sm:grid-cols-2">
                    <ChartCard title="Issues by Type" subtitle="">
                        {issuesByType.length === 0 ? (
                            <EmptyChart />
                        ) : (
                            <HorizontalBarChart
                                data={issuesByType.map((d) => ({
                                    label: d.type ?? '—',
                                    value: d.count,
                                    color:
                                        TYPE_COLORS[d.type ?? ''] ?? '#94a3b8',
                                }))}
                            />
                        )}
                    </ChartCard>

                    <ChartCard title="Issues by Priority" subtitle="">
                        {issuesByPriority.length === 0 ? (
                            <EmptyChart />
                        ) : (
                            <HorizontalBarChart
                                data={issuesByPriority.map((d) => ({
                                    label: d.priority ?? '—',
                                    value: d.count,
                                    color:
                                        PRIORITY_COLORS[d.priority ?? ''] ??
                                        '#94a3b8',
                                }))}
                            />
                        )}
                    </ChartCard>
                </div>
            </div>
        </AppLayout>
    );
}

// ── Stat Card ─────────────────────────────────────────────────────────────────

function StatCard({ label, value }: { label: string; value: string }) {
    return (
        <div className="rounded-xl border bg-card p-5 shadow-sm">
            <p className="text-xs font-medium tracking-wide text-muted-foreground uppercase">
                {label}
            </p>
            <p className="mt-1 text-3xl font-bold tabular-nums">{value}</p>
        </div>
    );
}

// ── Chart Card wrapper ────────────────────────────────────────────────────────

function ChartCard({
    title,
    subtitle,
    children,
}: {
    title: string;
    subtitle: string;
    children: React.ReactNode;
}) {
    return (
        <div className="rounded-xl border bg-card p-6 shadow-sm">
            <div className="mb-4">
                <h2 className="text-base font-semibold">{title}</h2>
                {subtitle && (
                    <p className="text-xs text-muted-foreground">{subtitle}</p>
                )}
            </div>
            {children}
        </div>
    );
}

// ── Empty Chart ───────────────────────────────────────────────────────────────

function EmptyChart() {
    return (
        <div className="flex h-32 items-center justify-center rounded-lg border border-dashed">
            <p className="text-sm text-muted-foreground">No data available</p>
        </div>
    );
}

// ── Bar Chart (vertical) ──────────────────────────────────────────────────────

interface ChartDataPoint {
    label: string;
    value: number;
}

function BarChart({
    data,
    color,
    formatValue,
}: {
    data: ChartDataPoint[];
    color: string;
    formatValue?: (v: number) => string;
}) {
    const maxValue = Math.max(...data.map((d) => d.value), 1);
    const chartHeight = 160;
    const barWidth = Math.max(
        8,
        Math.min(40, Math.floor(560 / data.length) - 4),
    );
    const gap = 4;
    const svgWidth = data.length * (barWidth + gap);

    return (
        <div className="overflow-x-auto">
            <svg
                width={Math.max(svgWidth, 400)}
                height={chartHeight + 40}
                className="block"
            >
                {data.map((d, i) => {
                    const barHeight = Math.max(
                        2,
                        (d.value / maxValue) * chartHeight,
                    );
                    const x = i * (barWidth + gap);
                    const y = chartHeight - barHeight;
                    const fmtVal = formatValue
                        ? formatValue(d.value)
                        : d.value.toString();

                    return (
                        <g key={i}>
                            <rect
                                x={x}
                                y={y}
                                width={barWidth}
                                height={barHeight}
                                rx={3}
                                fill={color}
                                opacity={0.85}
                            />
                            {/* value label on hover — simplified: show if bar wide enough */}
                            {barWidth >= 20 && (
                                <text
                                    x={x + barWidth / 2}
                                    y={y - 4}
                                    textAnchor="middle"
                                    fontSize={10}
                                    fill="currentColor"
                                    className="fill-muted-foreground"
                                >
                                    {fmtVal}
                                </text>
                            )}
                            {/* x-axis label */}
                            <text
                                x={x + barWidth / 2}
                                y={chartHeight + 16}
                                textAnchor="middle"
                                fontSize={9}
                                fill="currentColor"
                                className="fill-muted-foreground"
                            >
                                {d.label}
                            </text>
                        </g>
                    );
                })}
            </svg>
        </div>
    );
}

// ── Line Chart ────────────────────────────────────────────────────────────────

function LineChart({
    data,
    color,
    totalPoints,
}: {
    data: ChartDataPoint[];
    color: string;
    totalPoints: number;
}) {
    const maxValue = Math.max(...data.map((d) => d.value), totalPoints, 1);
    const chartHeight = 160;
    const chartWidth = 560;
    const padLeft = 30;
    const padBottom = 24;
    const innerW = chartWidth - padLeft;
    const innerH = chartHeight;

    const pts = data.map((d, i) => {
        const x = padLeft + (i / Math.max(data.length - 1, 1)) * innerW;
        const y = innerH - (d.value / maxValue) * innerH;
        return { x, y, label: d.label, value: d.value };
    });

    const polyline = pts.map((p) => `${p.x},${p.y}`).join(' ');

    // Target line (totalPoints)
    const targetY = innerH - (totalPoints / maxValue) * innerH;

    return (
        <div className="overflow-x-auto">
            <svg
                width={chartWidth}
                height={chartHeight + padBottom + 4}
                className="block"
            >
                {/* Target line */}
                {totalPoints > 0 && (
                    <line
                        x1={padLeft}
                        y1={targetY}
                        x2={chartWidth}
                        y2={targetY}
                        stroke="#94a3b8"
                        strokeDasharray="4 4"
                        strokeWidth={1}
                    />
                )}
                {/* Line */}
                <polyline
                    points={polyline}
                    fill="none"
                    stroke={color}
                    strokeWidth={2}
                />
                {/* Dots + labels */}
                {pts.map((p, i) => (
                    <g key={i}>
                        <circle cx={p.x} cy={p.y} r={3} fill={color} />
                        <text
                            x={p.x}
                            y={chartHeight + padBottom - 2}
                            textAnchor="middle"
                            fontSize={9}
                            fill="currentColor"
                            className="fill-muted-foreground"
                        >
                            {p.label}
                        </text>
                    </g>
                ))}
                {/* y-axis label for target */}
                {totalPoints > 0 && (
                    <text
                        x={padLeft + 2}
                        y={targetY - 3}
                        fontSize={9}
                        fill="#94a3b8"
                    >
                        target {totalPoints}
                    </text>
                )}
            </svg>
        </div>
    );
}

// ── Horizontal Bar Chart ──────────────────────────────────────────────────────

interface HBarDataPoint {
    label: string;
    value: number;
    color: string;
}

function HorizontalBarChart({ data }: { data: HBarDataPoint[] }) {
    const maxValue = Math.max(...data.map((d) => d.value), 1);

    return (
        <div className="space-y-3">
            {data.map((d, i) => (
                <div key={i} className="space-y-0.5">
                    <div className="flex items-center justify-between text-xs">
                        <span className="text-muted-foreground capitalize">
                            {d.label}
                        </span>
                        <span className="font-medium tabular-nums">
                            {d.value}
                        </span>
                    </div>
                    <div className="h-2 w-full overflow-hidden rounded-full bg-muted">
                        <div
                            className="h-full rounded-full transition-all"
                            style={{
                                width: `${(d.value / maxValue) * 100}%`,
                                backgroundColor: d.color,
                            }}
                        />
                    </div>
                </div>
            ))}
        </div>
    );
}

// ── Helpers ───────────────────────────────────────────────────────────────────

function shortDate(dateStr: string): string {
    return new Date(dateStr).toLocaleDateString(undefined, {
        month: 'short',
        day: 'numeric',
    });
}
