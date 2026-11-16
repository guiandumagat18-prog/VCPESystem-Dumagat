import { Alert, AlertDescription, AlertTitle } from '@/components/ui/alert';
import { Badge } from '@/components/ui/badge';
import { Button } from '@/components/ui/button';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from '@/components/ui/table';
import AdminLayout from '@/layouts/admin-layout';
import { type SharedData } from '@/types';
import { Head, Link, usePage } from '@inertiajs/react';
import { CalendarDays, CheckCircle2, ClipboardList, DollarSign, PawPrint, Plus, Stethoscope, Users } from 'lucide-react';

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
    payment_status: 'pending' | 'paid' | 'cancelled';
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
    treatments_count: number;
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
    return Number(value).toLocaleString('en-PH', { style: 'currency', currency: 'PHP' });
}

function paymentBadgeVariant(status: AdminRecentVisit['payment_status']): 'default' | 'secondary' | 'destructive' {
    if (status === 'paid') return 'default';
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
        format: (v: number) => v.toLocaleString('en-PH', { style: 'currency', currency: 'PHP' }),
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
                <Card>
                    <CardHeader className="flex flex-row items-center justify-between gap-4">
                        <div className="space-y-1">
                            <CardTitle>Recent medical visits</CardTitle>
                            <CardDescription>The 10 most recently recorded visits.</CardDescription>
                        </div>
                        <Button variant="outline" size="sm" asChild>
                            <Link href={route('visits.index')}>View all visits</Link>
                        </Button>
                    </CardHeader>
                    <CardContent>
                        <Table>
                            <TableHeader>
                                <TableRow>
                                    <TableHead>Date</TableHead>
                                    <TableHead>Pet</TableHead>
                                    <TableHead className="hidden sm:table-cell">Owner</TableHead>
                                    <TableHead className="hidden md:table-cell">Veterinarian</TableHead>
                                    <TableHead className="hidden lg:table-cell">Diagnosis</TableHead>
                                    <TableHead className="hidden md:table-cell text-center">Treatments</TableHead>
                                    <TableHead>Payment</TableHead>
                                    <TableHead className="text-right">Cost</TableHead>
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
                                            <TableCell>
                                                <div className="font-medium">{visit.pet.name}</div>
                                                <div className="text-muted-foreground text-xs">{visit.pet.species}</div>
                                            </TableCell>
                                            <TableCell className="hidden sm:table-cell">
                                                <div>{visit.owner.name}</div>
                                                {visit.owner.phone && (
                                                    <div className="text-muted-foreground text-xs">{visit.owner.phone}</div>
                                                )}
                                            </TableCell>
                                            <TableCell className="hidden md:table-cell">{visit.veterinarian.name}</TableCell>
                                            <TableCell className="hidden max-w-xs truncate lg:table-cell">
                                                {visit.diagnosis}
                                            </TableCell>
                                            <TableCell className="hidden md:table-cell text-center text-sm">
                                                {visit.treatments_count}
                                            </TableCell>
                                            <TableCell>
                                                <Badge variant={paymentBadgeVariant(visit.payment_status)} className="capitalize">
                                                    {visit.payment_status}
                                                </Badge>
                                            </TableCell>
                                            <TableCell className="text-right whitespace-nowrap">
                                                {formatCurrency(visit.procedure_cost)}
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
                    </CardContent>
                </Card>
            </div>
        </AdminLayout>
    );
}
