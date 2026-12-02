import { type SharedData } from '@/types';
import { Link, usePage } from '@inertiajs/react';
import { ClipboardList, LayoutDashboard, LogOut, PawPrint, Users } from 'lucide-react';

const navigation = [
    { label: 'Dashboard', href: () => route('admin.dashboard'), matches: '/admin/dashboard', icon: LayoutDashboard },
    { label: 'Record visit', href: () => route('admin.visits.create'), matches: '/admin/visits', icon: ClipboardList },
    { label: 'Visit history', href: () => route('visits.index'), matches: '/visits', icon: ClipboardList },
    { label: 'Pets', href: () => route('pets.index'), matches: '/pets', icon: PawPrint },
];

export default function AdminLayout({ children }: { children: React.ReactNode }) {
    const { auth } = usePage<SharedData>().props;
    const { url } = usePage<SharedData>();

    const navLinks = (mobile = false) =>
        navigation.map(({ label, href, matches, icon: Icon }) => {
            const active = url.startsWith(matches);

            return (
                <Link
                    key={label}
                    href={href()}
                    aria-current={active ? 'page' : undefined}
                    className={`clinic-nav-link flex items-center gap-2 px-3 py-2 text-sm font-medium ${
                        mobile ? 'shrink-0 whitespace-nowrap' : 'w-full'
                    }`}
                >
                    <Icon className="size-4 shrink-0" aria-hidden="true" />
                    {label}
                </Link>
            );
        });

    return (
        <div className="bg-background min-h-screen">
            <aside className="bg-sidebar border-sidebar-border fixed inset-y-0 left-0 z-30 hidden w-64 flex-col border-r md:flex">
                <Link
                    href={route('admin.dashboard')}
                    className="border-sidebar-border flex h-20 items-center gap-3 border-b px-6 font-semibold tracking-tight"
                >
                    <span className="bg-primary text-primary-foreground flex size-10 items-center justify-center rounded-xl">
                        <PawPrint className="size-5" aria-hidden="true" />
                    </span>
                    <span>
                        <span className="block text-base">VetCare Clinic</span>
                        <span className="text-muted-foreground text-xs font-medium">Clinic administration</span>
                    </span>
                </Link>

                <nav aria-label="Administrator navigation" className="flex-1 space-y-1 p-4">
                    <p className="text-muted-foreground px-3 pb-2 text-xs font-semibold tracking-wider uppercase">Workspace</p>
                    {navLinks()}
                </nav>

                <div className="border-sidebar-border space-y-3 border-t p-4">
                    <Link
                        href={route('profile.edit')}
                        aria-label="Open account settings"
                        className="bg-background/70 hover:bg-background focus-visible:ring-ring flex items-center gap-3 rounded-lg p-3 transition-colors focus-visible:ring-2 focus-visible:outline-none"
                    >
                        <span className="bg-primary/15 text-primary flex size-9 items-center justify-center rounded-full">
                            <Users className="size-4" aria-hidden="true" />
                        </span>
                        <span className="min-w-0">
                            <span className="block truncate text-sm font-medium">{auth.user.name}</span>
                            <span className="text-muted-foreground text-xs">Administrator</span>
                        </span>
                    </Link>
                    <Link
                        href={route('logout')}
                        method="post"
                        as="button"
                        className="clinic-nav-link flex w-full items-center gap-2 px-3 py-2 text-sm font-medium"
                    >
                        <LogOut className="size-4" aria-hidden="true" />
                        Log out
                    </Link>
                </div>
            </aside>

            <div className="md:pl-64">
                <header className="bg-background/95 border-border sticky top-0 z-20 border-b backdrop-blur">
                    <div className="flex h-16 items-center justify-between px-4 sm:px-6 lg:px-8">
                        <Link href={route('admin.dashboard')} className="flex items-center gap-2 font-semibold md:hidden">
                            <span className="bg-primary text-primary-foreground flex size-8 items-center justify-center rounded-lg">
                                <PawPrint className="size-4" aria-hidden="true" />
                            </span>
                            VetCare Clinic
                        </Link>
                        <p className="text-muted-foreground hidden text-sm font-medium md:block">Clinic administration</p>
                        <div className="flex items-center gap-3">
                            <Link href={route('profile.edit')} className="text-sm font-medium">
                                {auth.user.name}
                            </Link>
                            <Link
                                href={route('logout')}
                                method="post"
                                as="button"
                                className="clinic-nav-link inline-flex items-center gap-2 px-3 py-2 text-sm font-medium md:hidden"
                            >
                                <LogOut className="size-4" aria-hidden="true" />
                                <span className="sr-only">Log out</span>
                            </Link>
                        </div>
                    </div>
                    <nav aria-label="Administrator navigation" className="flex gap-1 overflow-x-auto border-t px-3 py-2 md:hidden">
                        {navLinks(true)}
                    </nav>
                </header>

                <main className="mx-auto w-full max-w-7xl px-4 py-6 sm:px-6 sm:py-8 lg:px-8">{children}</main>
            </div>
        </div>
    );
}
