import { Head, Link, usePage } from '@inertiajs/react';
import AppLogoIcon from '@/components/app-logo-icon';
import { dashboard, login, register } from '@/routes';

type Feature = {
    icon: React.ReactNode;
    title: string;
    description: string;
};

function KanbanIllustration() {
    return (
        <svg
            viewBox="0 0 480 300"
            fill="none"
            xmlns="http://www.w3.org/2000/svg"
            className="w-full"
            aria-hidden="true"
        >
            {/* Board background */}
            <rect
                width="480"
                height="300"
                rx="12"
                fill="currentColor"
                className="text-muted/10"
            />

            {/* Column 1 - To Do */}
            <rect
                x="20"
                y="20"
                width="100"
                height="260"
                rx="8"
                fill="currentColor"
                className="text-muted/20"
            />
            <rect
                x="30"
                y="30"
                width="80"
                height="10"
                rx="4"
                fill="currentColor"
                className="text-muted/60"
            />
            <rect
                x="30"
                y="52"
                width="80"
                height="56"
                rx="6"
                fill="white"
                className="opacity-90"
            />
            <rect
                x="38"
                y="62"
                width="48"
                height="6"
                rx="3"
                fill="currentColor"
                className="text-primary/60"
            />
            <rect
                x="38"
                y="74"
                width="60"
                height="4"
                rx="2"
                fill="currentColor"
                className="text-muted/40"
            />
            <rect
                x="38"
                y="82"
                width="40"
                height="4"
                rx="2"
                fill="currentColor"
                className="text-muted/30"
            />
            <rect
                x="38"
                y="94"
                width="20"
                height="6"
                rx="3"
                fill="currentColor"
                className="text-blue-400/60"
            />
            <rect
                x="30"
                y="116"
                width="80"
                height="56"
                rx="6"
                fill="white"
                className="opacity-90"
            />
            <rect
                x="38"
                y="126"
                width="56"
                height="6"
                rx="3"
                fill="currentColor"
                className="text-primary/60"
            />
            <rect
                x="38"
                y="138"
                width="64"
                height="4"
                rx="2"
                fill="currentColor"
                className="text-muted/40"
            />
            <rect
                x="38"
                y="146"
                width="44"
                height="4"
                rx="2"
                fill="currentColor"
                className="text-muted/30"
            />
            <rect
                x="38"
                y="158"
                width="22"
                height="6"
                rx="3"
                fill="currentColor"
                className="text-orange-400/60"
            />
            <rect
                x="30"
                y="180"
                width="80"
                height="56"
                rx="6"
                fill="white"
                className="opacity-90"
            />
            <rect
                x="38"
                y="190"
                width="40"
                height="6"
                rx="3"
                fill="currentColor"
                className="text-primary/60"
            />
            <rect
                x="38"
                y="202"
                width="60"
                height="4"
                rx="2"
                fill="currentColor"
                className="text-muted/40"
            />
            <rect
                x="38"
                y="210"
                width="34"
                height="4"
                rx="2"
                fill="currentColor"
                className="text-muted/30"
            />
            <rect
                x="38"
                y="222"
                width="28"
                height="6"
                rx="3"
                fill="currentColor"
                className="text-red-400/60"
            />

            {/* Column 2 - In Progress */}
            <rect
                x="130"
                y="20"
                width="100"
                height="260"
                rx="8"
                fill="currentColor"
                className="text-muted/20"
            />
            <rect
                x="140"
                y="30"
                width="80"
                height="10"
                rx="4"
                fill="currentColor"
                className="text-muted/60"
            />
            <rect
                x="140"
                y="52"
                width="80"
                height="56"
                rx="6"
                fill="white"
                className="opacity-90"
            />
            <rect
                x="148"
                y="62"
                width="52"
                height="6"
                rx="3"
                fill="currentColor"
                className="text-primary/60"
            />
            <rect
                x="148"
                y="74"
                width="58"
                height="4"
                rx="2"
                fill="currentColor"
                className="text-muted/40"
            />
            <rect
                x="148"
                y="82"
                width="38"
                height="4"
                rx="2"
                fill="currentColor"
                className="text-muted/30"
            />
            <rect
                x="148"
                y="94"
                width="16"
                height="6"
                rx="3"
                fill="currentColor"
                className="text-purple-400/60"
            />
            {/* Active/highlighted card */}
            <rect
                x="140"
                y="116"
                width="80"
                height="56"
                rx="6"
                fill="currentColor"
                className="text-primary/15"
                stroke="currentColor"
                strokeWidth="1.5"
                strokeOpacity="0.4"
            />
            <rect
                x="148"
                y="126"
                width="44"
                height="6"
                rx="3"
                fill="currentColor"
                className="text-primary/80"
            />
            <rect
                x="148"
                y="138"
                width="62"
                height="4"
                rx="2"
                fill="currentColor"
                className="text-muted/50"
            />
            <rect
                x="148"
                y="146"
                width="50"
                height="4"
                rx="2"
                fill="currentColor"
                className="text-muted/40"
            />
            <rect
                x="148"
                y="158"
                width="24"
                height="6"
                rx="3"
                fill="currentColor"
                className="text-primary/60"
            />

            {/* Column 3 - Review */}
            <rect
                x="240"
                y="20"
                width="100"
                height="260"
                rx="8"
                fill="currentColor"
                className="text-muted/20"
            />
            <rect
                x="250"
                y="30"
                width="80"
                height="10"
                rx="4"
                fill="currentColor"
                className="text-muted/60"
            />
            <rect
                x="250"
                y="52"
                width="80"
                height="56"
                rx="6"
                fill="white"
                className="opacity-90"
            />
            <rect
                x="258"
                y="62"
                width="46"
                height="6"
                rx="3"
                fill="currentColor"
                className="text-primary/60"
            />
            <rect
                x="258"
                y="74"
                width="60"
                height="4"
                rx="2"
                fill="currentColor"
                className="text-muted/40"
            />
            <rect
                x="258"
                y="82"
                width="36"
                height="4"
                rx="2"
                fill="currentColor"
                className="text-muted/30"
            />
            <rect
                x="258"
                y="94"
                width="18"
                height="6"
                rx="3"
                fill="currentColor"
                className="text-green-400/60"
            />

            {/* Column 4 - Done */}
            <rect
                x="350"
                y="20"
                width="110"
                height="260"
                rx="8"
                fill="currentColor"
                className="text-muted/20"
            />
            <rect
                x="360"
                y="30"
                width="80"
                height="10"
                rx="4"
                fill="currentColor"
                className="text-muted/60"
            />
            <rect
                x="360"
                y="52"
                width="80"
                height="56"
                rx="6"
                fill="white"
                className="opacity-70"
            />
            <rect
                x="368"
                y="62"
                width="50"
                height="6"
                rx="3"
                fill="currentColor"
                className="text-muted/40"
            />
            <rect
                x="368"
                y="74"
                width="58"
                height="4"
                rx="2"
                fill="currentColor"
                className="text-muted/30"
            />
            <rect
                x="368"
                y="82"
                width="40"
                height="4"
                rx="2"
                fill="currentColor"
                className="text-muted/20"
            />
            <rect
                x="368"
                y="94"
                width="36"
                height="6"
                rx="3"
                fill="currentColor"
                className="text-green-400/40"
            />
            <rect
                x="360"
                y="116"
                width="80"
                height="56"
                rx="6"
                fill="white"
                className="opacity-70"
            />
            <rect
                x="368"
                y="126"
                width="42"
                height="6"
                rx="3"
                fill="currentColor"
                className="text-muted/40"
            />
            <rect
                x="368"
                y="138"
                width="64"
                height="4"
                rx="2"
                fill="currentColor"
                className="text-muted/30"
            />
            <rect
                x="368"
                y="146"
                width="46"
                height="4"
                rx="2"
                fill="currentColor"
                className="text-muted/20"
            />
            <rect
                x="368"
                y="158"
                width="30"
                height="6"
                rx="3"
                fill="currentColor"
                className="text-green-400/40"
            />

            {/* Drag ghost effect */}
            <rect
                x="145"
                y="121"
                width="80"
                height="56"
                rx="6"
                fill="currentColor"
                className="text-primary/5"
                strokeDasharray="4 2"
                stroke="currentColor"
                strokeWidth="1"
                strokeOpacity="0.3"
            />
        </svg>
    );
}

const features: Feature[] = [
    {
        icon: (
            <svg
                viewBox="0 0 24 24"
                fill="none"
                stroke="currentColor"
                strokeWidth="2"
                strokeLinecap="round"
                strokeLinejoin="round"
                className="size-6"
            >
                <rect x="3" y="3" width="7" height="7" rx="1" />
                <rect x="14" y="3" width="7" height="7" rx="1" />
                <rect x="14" y="14" width="7" height="7" rx="1" />
                <rect x="3" y="14" width="7" height="7" rx="1" />
            </svg>
        ),
        title: 'Kanban Board',
        description:
            'Visualize your workflow with drag-and-drop cards across customizable columns.',
    },
    {
        icon: (
            <svg
                viewBox="0 0 24 24"
                fill="none"
                stroke="currentColor"
                strokeWidth="2"
                strokeLinecap="round"
                strokeLinejoin="round"
                className="size-6"
            >
                <path d="M17 21v-2a4 4 0 0 0-4-4H5a4 4 0 0 0-4 4v2" />
                <circle cx="9" cy="7" r="4" />
                <path d="M23 21v-2a4 4 0 0 0-3-3.87" />
                <path d="M16 3.13a4 4 0 0 1 0 7.75" />
            </svg>
        ),
        title: 'Team Collaboration',
        description:
            'Invite members with role-based access: Admin, Member, or Viewer per project.',
    },
    {
        icon: (
            <svg
                viewBox="0 0 24 24"
                fill="none"
                stroke="currentColor"
                strokeWidth="2"
                strokeLinecap="round"
                strokeLinejoin="round"
                className="size-6"
            >
                <polygon points="12 2 15.09 8.26 22 9.27 17 14.14 18.18 21.02 12 17.77 5.82 21.02 7 14.14 2 9.27 8.91 8.26 12 2" />
            </svg>
        ),
        title: 'Epics & Priorities',
        description:
            'Group issues into epics and set priorities to keep your team focused.',
    },
    {
        icon: (
            <svg
                viewBox="0 0 24 24"
                fill="none"
                stroke="currentColor"
                strokeWidth="2"
                strokeLinecap="round"
                strokeLinejoin="round"
                className="size-6"
            >
                <circle cx="12" cy="12" r="10" />
                <polyline points="12 6 12 12 16 14" />
            </svg>
        ),
        title: 'Time Tracking',
        description:
            'Log hours directly on issues to measure effort and improve estimates.',
    },
    {
        icon: (
            <svg
                viewBox="0 0 24 24"
                fill="none"
                stroke="currentColor"
                strokeWidth="2"
                strokeLinecap="round"
                strokeLinejoin="round"
                className="size-6"
            >
                <line x1="8" y1="6" x2="21" y2="6" />
                <line x1="8" y1="12" x2="21" y2="12" />
                <line x1="8" y1="18" x2="21" y2="18" />
                <line x1="3" y1="6" x2="3.01" y2="6" />
                <line x1="3" y1="12" x2="3.01" y2="12" />
                <line x1="3" y1="18" x2="3.01" y2="18" />
            </svg>
        ),
        title: 'Subtasks & Comments',
        description:
            'Break down issues into subtasks and discuss progress with inline comments.',
    },
    {
        icon: (
            <svg
                viewBox="0 0 24 24"
                fill="none"
                stroke="currentColor"
                strokeWidth="2"
                strokeLinecap="round"
                strokeLinejoin="round"
                className="size-6"
            >
                <line x1="18" y1="20" x2="18" y2="10" />
                <line x1="12" y1="20" x2="12" y2="4" />
                <line x1="6" y1="20" x2="6" y2="14" />
            </svg>
        ),
        title: 'Reports & Insights',
        description:
            'Track velocity, burndown, and issue distribution with visual reports.',
    },
];

export default function Welcome({
    canRegister = true,
}: {
    canRegister?: boolean;
}) {
    const { auth } = usePage().props;

    return (
        <>
            <Head title="TaskFlow — Project Management">
                <link rel="preconnect" href="https://fonts.bunny.net" />
                <link
                    href="https://fonts.bunny.net/css?family=instrument-sans:400,500,600,700"
                    rel="stylesheet"
                />
            </Head>

            <div
                className="min-h-screen bg-background text-foreground"
                style={{ fontFamily: "'Instrument Sans', sans-serif" }}
            >
                {/* ── Navbar ── */}
                <header className="sticky top-0 z-50 border-b border-border/50 bg-background/80 backdrop-blur-sm">
                    <div className="mx-auto flex max-w-6xl items-center justify-between px-6 py-4">
                        <div className="flex items-center gap-2.5">
                            <div className="flex size-8 items-center justify-center rounded-lg bg-primary text-primary-foreground">
                                <AppLogoIcon className="size-4 fill-current" />
                            </div>
                            <span className="text-lg font-semibold tracking-tight">
                                TaskFlow
                            </span>
                        </div>

                        <nav className="flex items-center gap-3">
                            {auth.user ? (
                                <Link
                                    href={dashboard()}
                                    className="rounded-md bg-primary px-4 py-2 text-sm font-medium text-primary-foreground transition-opacity hover:opacity-90"
                                >
                                    Go to Dashboard
                                </Link>
                            ) : (
                                <>
                                    <Link
                                        href={login()}
                                        className="rounded-md px-4 py-2 text-sm font-medium text-muted-foreground transition-colors hover:text-foreground"
                                    >
                                        Log in
                                    </Link>
                                    {canRegister && (
                                        <Link
                                            href={register()}
                                            className="rounded-md bg-primary px-4 py-2 text-sm font-medium text-primary-foreground transition-opacity hover:opacity-90"
                                        >
                                            Get started
                                        </Link>
                                    )}
                                </>
                            )}
                        </nav>
                    </div>
                </header>

                {/* ── Hero ── */}
                <section className="relative overflow-hidden px-6 pt-20 pb-16 text-center">
                    {/* Gradient background blobs */}
                    <div className="pointer-events-none absolute inset-0 -z-10">
                        <div className="absolute -top-24 left-1/2 h-96 w-96 -translate-x-1/2 rounded-full bg-primary/10 blur-3xl" />
                        <div className="absolute top-10 left-1/4 h-64 w-64 rounded-full bg-blue-500/8 blur-3xl" />
                        <div className="absolute top-10 right-1/4 h-64 w-64 rounded-full bg-purple-500/8 blur-3xl" />
                    </div>

                    <div className="mx-auto max-w-3xl">
                        <div className="mb-5 inline-flex items-center gap-2 rounded-full border border-primary/20 bg-primary/5 px-3 py-1 text-xs font-medium text-primary">
                            <span className="size-1.5 rounded-full bg-primary" />
                            Project Management Made Simple
                        </div>

                        <h1 className="mb-6 text-5xl leading-[1.1] font-bold tracking-tight text-foreground lg:text-6xl">
                            Ship faster with{' '}
                            <span className="bg-gradient-to-r from-primary to-primary/60 bg-clip-text text-transparent">
                                visual workflows
                            </span>
                        </h1>

                        <p className="mx-auto mb-10 max-w-xl text-lg leading-relaxed text-muted-foreground">
                            TaskFlow brings your team's work together on a
                            Kanban board. Plan, track, and deliver projects
                            without the noise.
                        </p>

                        <div className="flex flex-col items-center justify-center gap-4 sm:flex-row">
                            {auth.user ? (
                                <Link
                                    href={dashboard()}
                                    className="rounded-lg bg-primary px-7 py-3 text-sm font-semibold text-primary-foreground shadow-sm transition-opacity hover:opacity-90"
                                >
                                    Open Dashboard
                                </Link>
                            ) : (
                                <>
                                    {canRegister && (
                                        <Link
                                            href={register()}
                                            className="rounded-lg bg-primary px-7 py-3 text-sm font-semibold text-primary-foreground shadow-sm transition-opacity hover:opacity-90"
                                        >
                                            Start for free
                                        </Link>
                                    )}
                                    <Link
                                        href={login()}
                                        className="rounded-lg border border-border px-7 py-3 text-sm font-semibold text-foreground transition-colors hover:bg-muted"
                                    >
                                        Log in
                                    </Link>
                                </>
                            )}
                        </div>
                    </div>

                    {/* Board preview */}
                    <div className="mx-auto mt-16 max-w-3xl overflow-hidden rounded-xl border border-border shadow-xl shadow-black/5 dark:shadow-black/30">
                        <div className="flex items-center gap-1.5 border-b border-border bg-muted/50 px-4 py-3">
                            <div className="size-3 rounded-full bg-red-400/70" />
                            <div className="size-3 rounded-full bg-yellow-400/70" />
                            <div className="size-3 rounded-full bg-green-400/70" />
                            <span className="ml-3 text-xs text-muted-foreground">
                                taskflow — Sprint 12
                            </span>
                        </div>
                        <div className="bg-background p-4 text-foreground">
                            <KanbanIllustration />
                        </div>
                    </div>
                </section>

                {/* ── Features ── */}
                <section className="bg-muted/30 px-6 py-20">
                    <div className="mx-auto max-w-6xl">
                        <div className="mb-12 text-center">
                            <h2 className="mb-3 text-3xl font-bold tracking-tight text-foreground">
                                Everything your team needs
                            </h2>
                            <p className="text-muted-foreground">
                                From issue tracking to reports — TaskFlow has
                                you covered.
                            </p>
                        </div>

                        <div className="grid gap-6 sm:grid-cols-2 lg:grid-cols-3">
                            {features.map((feature) => (
                                <div
                                    key={feature.title}
                                    className="rounded-xl border border-border bg-background p-6 transition-shadow hover:shadow-md"
                                >
                                    <div className="mb-4 flex size-10 items-center justify-center rounded-lg bg-primary/10 text-primary">
                                        {feature.icon}
                                    </div>
                                    <h3 className="mb-2 font-semibold text-foreground">
                                        {feature.title}
                                    </h3>
                                    <p className="text-sm leading-relaxed text-muted-foreground">
                                        {feature.description}
                                    </p>
                                </div>
                            ))}
                        </div>
                    </div>
                </section>

                {/* ── How it works ── */}
                <section className="px-6 py-20">
                    <div className="mx-auto max-w-4xl">
                        <div className="mb-12 text-center">
                            <h2 className="mb-3 text-3xl font-bold tracking-tight">
                                Up and running in minutes
                            </h2>
                            <p className="text-muted-foreground">
                                No complex setup — just create, invite, and
                                ship.
                            </p>
                        </div>

                        <div className="grid gap-8 md:grid-cols-3">
                            {[
                                {
                                    step: '01',
                                    title: 'Create a project',
                                    description:
                                        'Set up your project in seconds with a name, key, and description.',
                                },
                                {
                                    step: '02',
                                    title: 'Invite your team',
                                    description:
                                        'Add members and assign roles so everyone has the right access.',
                                },
                                {
                                    step: '03',
                                    title: 'Start tracking',
                                    description:
                                        'Create issues, assign them, drag cards across the board, and ship.',
                                },
                            ].map((item) => (
                                <div key={item.step} className="text-center">
                                    <div className="mx-auto mb-4 flex size-12 items-center justify-center rounded-full bg-primary/10 text-lg font-bold text-primary">
                                        {item.step}
                                    </div>
                                    <h3 className="mb-2 font-semibold text-foreground">
                                        {item.title}
                                    </h3>
                                    <p className="text-sm text-muted-foreground">
                                        {item.description}
                                    </p>
                                </div>
                            ))}
                        </div>
                    </div>
                </section>

                {/* ── CTA ── */}
                {!auth.user && (
                    <section className="bg-primary px-6 py-20 text-center">
                        <div className="mx-auto max-w-2xl">
                            <h2 className="mb-4 text-3xl font-bold text-primary-foreground">
                                Ready to take control of your projects?
                            </h2>
                            <p className="mb-8 text-primary-foreground/80">
                                Join your team on TaskFlow today. It's free to
                                get started.
                            </p>
                            <div className="flex flex-col items-center justify-center gap-4 sm:flex-row">
                                {canRegister && (
                                    <Link
                                        href={register()}
                                        className="rounded-lg bg-white px-7 py-3 text-sm font-semibold text-primary shadow-sm transition-opacity hover:opacity-90"
                                    >
                                        Create your free account
                                    </Link>
                                )}
                                <Link
                                    href={login()}
                                    className="rounded-lg border border-primary-foreground/30 px-7 py-3 text-sm font-semibold text-primary-foreground transition-colors hover:bg-primary-foreground/10"
                                >
                                    Already have an account? Log in
                                </Link>
                            </div>
                        </div>
                    </section>
                )}

                {/* ── Footer ── */}
                <footer className="border-t border-border px-6 py-8">
                    <div className="mx-auto flex max-w-6xl flex-col items-center justify-between gap-4 text-sm text-muted-foreground sm:flex-row">
                        <div className="flex items-center gap-2">
                            <div className="flex size-5 items-center justify-center rounded bg-primary/80 text-primary-foreground">
                                <AppLogoIcon className="size-3 fill-current" />
                            </div>
                            <span className="font-medium text-foreground">
                                TaskFlow
                            </span>
                        </div>
                        <p>Built with Laravel, Inertia.js &amp; React.</p>
                    </div>
                </footer>
            </div>
        </>
    );
}
