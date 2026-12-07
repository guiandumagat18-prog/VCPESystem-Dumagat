import { type SharedData } from '@/types';
import { Link, usePage } from '@inertiajs/react';
import { ClipboardList, LayoutDashboard, LogOut, PawPrint, Stethoscope, UserCircle } from 'lucide-react';

const navigation = [
    { label: 'Dashboard', href: () => route('dashboard'), matches: '/dashboard', icon: LayoutDashboard },
    { label: 'Pets', href: () => route('pets.index'), matches: '/pets', icon: PawPrint },
    { label: 'Veterinarians', href: () => route('veterinarians.index'), matches: '/veterinarians', icon: Stethoscope },
    { label: 'Visit history', href: () => route('visits.index'), matches: '/visits', icon: ClipboardList },
];

export default function ClinicLayout({ children }: { children: React.ReactNode }) {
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
                        active ? 'bg-primary text-primary-foreground' : ''
                    } ${mobile ? 'shrink-0 whitespace-nowrap' : 'w-full'}`}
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
                    href={route('dashboard')}
                    className="border-sidebar-border flex h-20 items-center gap-3 border-b px-6 font-semibold tracking-tight"
                >
                    <span className="bg-primary text-primary-foreground flex size-10 items-center justify-center rounded-xl">
                        <PawPrint className="size-5" aria-hidden="true" />
                    </span>
                    <span>VetCare Clinic</span>
                </Link>

                <nav aria-label="Main navigation" className="flex-1 space-y-1 p-4">
                    <p className="text-muted-foreground px-3 pb-2 text-xs font-semibold tracking-wider uppercase">Menu</p>
                    {navLinks()}
                </nav>

                <div className="border-sidebar-border space-y-3 border-t p-4">
                    <Link
                        href={route('profile.edit')}
                        aria-label="Open account settings"
                        className="bg-background/70 hover:bg-background focus-visible:ring-ring flex items-center gap-3 rounded-lg p-3 transition-colors focus-visible:ring-2 focus-visible:outline-none"
                    >
                        <span className="bg-primary/15 text-primary flex size-9 items-center justify-center rounded-full">
                            <UserCircle className="size-4" aria-hidden="true" />
                        </span>
                        <span className="min-w-0 truncate text-sm font-medium">{auth.user.name}</span>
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
                    <div className="flex h-16 items-center justify-between gap-3 px-4 sm:px-6 lg:px-8">
                        <Link href={route('dashboard')} className="flex shrink-0 items-center gap-2 font-semibold tracking-tight md:hidden">
                            <span className="bg-primary text-primary-foreground flex size-9 items-center justify-center rounded-xl">
                                <PawPrint className="size-5" aria-hidden="true" />
                            </span>
                            <span>VetCare Clinic</span>
                        </Link>
                        <p className="text-muted-foreground hidden text-sm font-medium md:block">Pet owner portal</p>
                        <Link
                            href={route('profile.edit')}
                            aria-label="Open account settings"
                            className="text-muted-foreground flex min-w-0 items-center gap-2 text-sm sm:hidden"
                        >
                            <UserCircle className="size-4 shrink-0" aria-hidden="true" />
                            <span className="max-w-36 truncate">{auth.user.name}</span>
                        </Link>
                        <div className="hidden items-center gap-2 sm:flex md:hidden">
                            <UserCircle className="text-muted-foreground size-4" aria-hidden="true" />
                            <Link href={route('profile.edit')} className="max-w-40 truncate text-sm font-medium">
                                {auth.user.name}
                            </Link>
                            <Link
                                href={route('logout')}
                                method="post"
                                as="button"
                                className="clinic-nav-link inline-flex items-center gap-2 px-3 py-2 text-sm font-medium"
                            >
                                <LogOut className="size-4" aria-hidden="true" />
                                <span>Log out</span>
                            </Link>
                        </div>
                    </div>

                    <nav aria-label="Main navigation" className="flex gap-1 overflow-x-auto border-t px-3 py-2 md:hidden">
                        {navLinks(true)}
                    </nav>
                </header>

                <main className="mx-auto w-full max-w-7xl px-4 py-6 sm:px-6 sm:py-8 lg:px-8">{children}</main>
            </div>
        </div>
    );
}
