import { Link } from '@inertiajs/react';
import { PawPrint } from 'lucide-react';

interface AuthLayoutProps {
    children: React.ReactNode;
    name?: string;
    title?: string;
    description?: string;
}

export default function AuthSimpleLayout({ children, title, description }: AuthLayoutProps) {
    return (
        <div className="bg-background flex min-h-svh flex-col items-center justify-center gap-6 p-6 md:p-10">
            <div className="bg-card border-border w-full max-w-sm rounded-2xl border p-6 shadow-sm sm:p-8">
                <div className="flex flex-col gap-8">
                    <div className="flex flex-col items-center gap-4">
                        <Link href={route('home')} className="flex items-center gap-2 font-semibold tracking-tight">
                            <div className="bg-primary text-primary-foreground flex size-9 items-center justify-center rounded-lg">
                                <PawPrint className="size-5" aria-hidden="true" />
                            </div>
                            <span>VetCare Clinic</span>
                        </Link>

                        <div className="space-y-2 text-center">
                            <h1 className="text-xl font-medium">{title}</h1>
                            <p className="text-muted-foreground text-center text-sm">{description}</p>
                        </div>
                    </div>
                    {children}
                </div>
            </div>
        </div>
    );
}
