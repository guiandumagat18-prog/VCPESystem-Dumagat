import AccordionCard from '@/components/accordion-card';
import { Alert, AlertDescription, AlertTitle } from '@/components/ui/alert';
import { Badge } from '@/components/ui/badge';
import { Button } from '@/components/ui/button';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from '@/components/ui/table';
import AdminLayout from '@/layouts/admin-layout';
import { type SharedData } from '@/types';
import { Head, Link, usePage } from '@inertiajs/react';
import { CalendarDays, Check, CheckCircle2, ClipboardList, DollarSign, PawPrint, Pencil, Plus, Stethoscope, Users } from 'lucide-react';

// ---------------------------------------------------------------------------
// TypeScript interfaces for props from AdminDashboardController
// ---------------------------------------------------------------------------

export interface AdminStats {
    total_pets: number;
    total_visits: number;
    total_revenue: number;
    total_owners: number;
    total_vets: number;
}

export interface AdminRecentVisit {
    id: number;
    examination_date: string;
    diagnosis: string;
    procedure_cost: string;
    total_cost: string;
    payment_status: 'pending' | 'paid' | 'cancelled';
    paid_at: string | null;
    pet: {
        name: string;
        species: string;
    };
    owner: {
        name: string;
        phone: string | null;
    };
    veterinarian: {
        name: string;
    };
    treatments: { name: string; description: string | null; cost: string }[];
}

interface Props {
    stats: AdminStats;
    recentVisits: AdminRecentVisit[];
}

// ---------------------------------------------------------------------------
// Helpers
// ---------------------------------------------------------------------------

function formatDate(value: string): string {
    return new Date(`${value.slice(0, 10)}T12:00:00`).toLocaleDateString('en-PH', {
        year: 'numeric',
        month: 'short',
        day: 'numeric',
    });
}

function formatCurrency(value: string | number): string {
    return Number(value).toLocaleString('en-PH', {
        style: 'currency',
        currency: 'PHP',
        minimumFractionDigits: 2,
        maximumFractionDigits: 2,
    });
}

function paymentBadgeVariant(status: AdminRecentVisit['payment_status']): 'success' | 'secondary' | 'destructive' {
    if (status === 'paid') return 'success';
    if (status === 'cancelled') return 'destructive';
    return 'secondary';
}

// ---------------------------------------------------------------------------
// Stat card definitions
// ---------------------------------------------------------------------------

const STAT_CARDS = [
    { key: 'total_pets' as const, label: 'Registered pets', icon: PawPrint, format: (v: number) => v.toLocaleString() },
    { key: 'total_visits' as const, label: 'Total visits', icon: ClipboardList, format: (v: number) => v.toLocaleString() },
    {
        key: 'total_revenue' as const,
        label: 'Total revenue',
        icon: DollarSign,
        format: (v: number) =>
            v.toLocaleString('en-PH', {
                style: 'currency',
                currency: 'PHP',
                minimumFractionDigits: 2,
                maximumFractionDigits: 2,
            }),
    },
    { key: 'total_owners' as const, label: 'Pet owners', icon: Users, format: (v: number) => v.toLocaleString() },
    { key: 'total_vets' as const, label: 'Veterinarians', icon: Stethoscope, format: (v: number) => v.toLocaleString() },
] as const;

// ---------------------------------------------------------------------------
// Component
// ---------------------------------------------------------------------------

export default function AdminDashboard({ stats, recentVisits }: Props) {
    const { flash } = usePage<SharedData>().props;

    return (
        <AdminLayout>
            <Head title="Admin Dashboard" />

            <div className="space-y-8">
                {/* Flash success banner */}
                {flash.success && (
                    <Alert>
                        <CheckCircle2 className="size-4" />
                        <AlertTitle>Success</AlertTitle>
                        <AlertDescription>{flash.success}</AlertDescription>
                    </Alert>
                )}

                {/* Page header */}
                <div className="flex flex-col gap-4 sm:flex-row sm:items-end sm:justify-between">
                    <div className="space-y-1">
                        <h1 className="text-3xl font-semibold tracking-tight">Admin Dashboard</h1>
                        <p className="text-muted-foreground text-sm">Clinic-wide statistics and recent activity.</p>
                    </div>
                    <Button asChild>
                        <Link href={route('admin.visits.create')}>
                            <Plus aria-hidden="true" />
                            Record a visit
                        </Link>
                    </Button>
                </div>

                {/* Stat cards */}
                <div className="grid gap-4 sm:grid-cols-2 xl:grid-cols-5">
                    {STAT_CARDS.map(({ key, label, icon: Icon, format }) => (
                        <Card key={key}>
                            <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
                                <CardDescription>{label}</CardDescription>
                                <Icon className="text-muted-foreground size-4" aria-hidden="true" />
                            </CardHeader>
                            <CardContent>
                                <CardTitle className="text-2xl">{format(stats[key])}</CardTitle>
                            </CardContent>
                        </Card>
                    ))}
                </div>

                {/* Recent visits table */}
                <AccordionCard
                    title="Recent medical visits"
                    icon={<ClipboardList className="size-4" aria-hidden="true" />}
                    summary="The 10 most recently recorded visits."
                    defaultOpen
                >
                    <div className="flex justify-end pb-3">
                        <Button variant="outline" size="sm" asChild>
                            <Link href={route('visits.index')}>View all visits</Link>
                        </Button>
                    </div>
                    <div className="overflow-x-auto">
                        <Table>
                            <TableHeader>
                                <TableRow>
                                    <TableHead>Date</TableHead>
                                    <TableHead>Pet, owner &amp; diagnosis</TableHead>
                                    <TableHead className="hidden md:table-cell">Veterinarian</TableHead>
                                    <TableHead className="hidden md:table-cell">Treatments</TableHead>
                                    <TableHead>Payment</TableHead>
                                    <TableHead className="text-right">Procedure fee</TableHead>
                                    <TableHead className="text-right">Total</TableHead>
                                    <TableHead>Actions</TableHead>
                                </TableRow>
                            </TableHeader>
                            <TableBody>
                                {recentVisits.length > 0 ? (
                                    recentVisits.map((visit) => (
                                        <TableRow key={visit.id}>
                                            <TableCell className="whitespace-nowrap">
                                                <CalendarDays className="text-muted-foreground mr-1 inline size-4" aria-hidden="true" />
                                                {formatDate(visit.examination_date)}
                                            </TableCell>
                                            <TableCell className="min-w-52">
                                                <div className="font-medium">
                                                    {visit.pet.name}
                                                    <span className="text-muted-foreground ml-1 text-xs">({visit.pet.species})</span>
                                                </div>
                                                <div className="text-muted-foreground text-xs">Owner: {visit.owner.name}</div>
                                                {visit.owner.phone && <div className="text-muted-foreground text-xs">{visit.owner.phone}</div>}
                                                <div className="mt-1 text-sm whitespace-normal">
                                                    <span className="font-medium">Diagnosis:</span> {visit.diagnosis}
                                                </div>
                                            </TableCell>
                                            <TableCell className="hidden md:table-cell">{visit.veterinarian.name}</TableCell>
                                            <TableCell className="hidden min-w-48 md:table-cell">
                                                {visit.treatments.length > 0 ? (
                                                    <ul className="space-y-1 text-xs">
                                                        {visit.treatments.map((treatment, index) => (
                                                            <li key={`${visit.id}-${index}`}>
                                                                <span className="font-medium">{treatment.name}</span>
                                                                <span className="text-muted-foreground"> · {formatCurrency(treatment.cost)}</span>
                                                            </li>
                                                        ))}
                                                    </ul>
                                                ) : (
                                                    <span className="text-muted-foreground text-xs">No treatments</span>
                                                )}
                                            </TableCell>
                                            <TableCell>
                                                <Badge variant={paymentBadgeVariant(visit.payment_status)} className="capitalize">
                                                    {visit.payment_status}
                                                </Badge>
                                                {visit.paid_at && <div className="text-muted-foreground mt-1 text-xs">Paid {visit.paid_at}</div>}
                                            </TableCell>
                                            <TableCell className="text-right whitespace-nowrap">{formatCurrency(visit.procedure_cost)}</TableCell>
                                            <TableCell className="text-right font-semibold whitespace-nowrap">
                                                {formatCurrency(visit.total_cost)}
                                            </TableCell>
                                            <TableCell className="whitespace-nowrap">
                                                <div className="flex min-w-max flex-nowrap items-center gap-2">
                                                    <Button
                                                        variant="outline"
                                                        size="sm"
                                                        className="border-border bg-muted text-foreground hover:bg-secondary hover:text-secondary-foreground h-9 rounded-md px-3 transition-colors duration-200"
                                                        asChild
                                                    >
                                                        <Link href={route('admin.visits.edit', visit.id)}>
                                                            <Pencil className="size-4" aria-hidden="true" />
                                                            Edit
                                                        </Link>
                                                    </Button>
                                                    <Button variant="outline" size="sm" asChild>
                                                        <Link href={route('visits.show', visit.id)}>Details</Link>
                                                    </Button>
                                                    {visit.payment_status === 'pending' ? (
                                                        <Button
                                                            size="sm"
                                                            className="bg-success text-success-foreground hover:bg-success/90 h-9 rounded-md px-3 transition-colors duration-200"
                                                            asChild
                                                        >
                                                            <Link
                                                                href={route('admin.visits.payment-status', visit.id)}
                                                                method="patch"
                                                                data={{ payment_status: 'paid' }}
                                                                as="button"
                                                            >
                                                                <Check className="size-4" aria-hidden="true" />
                                                                Mark paid
                                                            </Link>
                                                        </Button>
                                                    ) : (
                                                        <span className="text-muted-foreground text-sm">Final</span>
                                                    )}
                                                </div>
                                            </TableCell>
                                        </TableRow>
                                    ))
                                ) : (
                                    <TableRow>
                                        <TableCell colSpan={8} className="text-muted-foreground h-24 text-center">
                                            No medical visits have been recorded yet.
                                        </TableCell>
                                    </TableRow>
                                )}
                            </TableBody>
                        </Table>
                    </div>
                </AccordionCard>
            </div>
        </AdminLayout>
    );
}
