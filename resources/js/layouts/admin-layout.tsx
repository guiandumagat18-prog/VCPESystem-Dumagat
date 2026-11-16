import { Button } from '@/components/ui/button';
import { type SharedData } from '@/types';
import { Link, usePage } from '@inertiajs/react';
import { ClipboardList, LayoutDashboard, LogOut, PawPrint } from 'lucide-react';

export default function AdminLayout({ children }: { children: React.ReactNode }) {
    const { auth } = usePage<SharedData>().props;

    return (
        <div className="bg-muted/30 min-h-screen">
            <header className="bg-background border-b">
                <div className="mx-auto flex h-16 max-w-6xl items-center justify-between px-4 sm:px-6">
                    {/* Brand */}
                    <Link
                        href={route('admin.dashboard')}
                        className="flex items-center gap-2 font-semibold tracking-tight"
                    >
                        <PawPrint className="size-5" aria-hidden="true" />
                        <span>Vet Clinic</span>
                        <span className="bg-primary text-primary-foreground ml-1 rounded px-1.5 py-0.5 text-xs font-medium">
                            Admin
                        </span>
                    </Link>

                    {/* Nav */}
                    <div className="flex items-center gap-1">
                        <Button variant="ghost" size="sm" asChild>
                            <Link href={route('admin.dashboard')}>
                                <LayoutDashboard className="size-4" aria-hidden="true" />
                                Dashboard
                            </Link>
                        </Button>
                        <Button variant="ghost" size="sm" asChild>
                            <Link href={route('admin.visits.create')}>
                                <ClipboardList className="size-4" aria-hidden="true" />
                                Record Visit
                            </Link>
                        </Button>

                        <div className="bg-border mx-2 h-5 w-px" aria-hidden="true" />

                        <span className="text-muted-foreground hidden px-2 text-sm sm:inline">
                            {auth.user.name}
                        </span>

                        <Button variant="outline" size="sm" asChild>
                            <Link href={route('logout')} method="post" as="button">
                                <LogOut aria-hidden="true" />
                                <span className="hidden sm:inline">Log out</span>
                            </Link>
                        </Button>
                    </div>
                </div>
            </header>

            <main className="mx-auto max-w-6xl px-4 py-8 sm:px-6 sm:py-10">{children}</main>
        </div>
    );
}
