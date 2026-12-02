import { Alert, AlertDescription, AlertTitle } from '@/components/ui/alert';
import { Badge } from '@/components/ui/badge';
import { Button } from '@/components/ui/button';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from '@/components/ui/table';
import ClinicLayout from '@/layouts/clinic-layout';
import { type SharedData } from '@/types';
import { Head, Link, usePage } from '@inertiajs/react';
import { Check, CheckCircle2, ChevronLeft, ChevronRight, ClipboardList, Eye, Pencil, Plus, Search } from 'lucide-react';

interface Visit {
    id: number;
    examination_date: string;
    diagnosis: string;
    procedure_cost: string;
    total_cost: string;
    payment_status: 'pending' | 'paid' | 'cancelled';
    paid_at: string | null;
    treatments: { name: string; description: string | null; cost: string }[];
    pet: { name: string; owner: string | null };
    veterinarian: string;
}

interface PaginatedVisits {
    data: Visit[];
    current_page: number;
    last_page: number;
    from: number | null;
    to: number | null;
    total: number;
    prev_page_url: string | null;
    next_page_url: string | null;
}

interface Filters {
    search: string;
    date_from: string;
    date_to: string;
    payment_status: string;
}

function formatCurrency(value: string): string {
    return Number(value).toLocaleString('en-PH', {
        style: 'currency',
        currency: 'PHP',
        minimumFractionDigits: 2,
        maximumFractionDigits: 2,
    });
}

export default function VisitsIndex({ visits, filters }: { visits: PaginatedVisits; filters: Filters }) {
    const { flash, isAdmin } = usePage<SharedData>().props;
    const hasActiveFilters = Boolean(filters.search || filters.date_from || filters.date_to || filters.payment_status);

    return (
        <ClinicLayout>
            <Head title="Visit history" />
            <div className="space-y-6">
                {flash.success && (
                    <Alert>
                        <CheckCircle2 className="size-4" />
                        <AlertTitle>Saved</AlertTitle>
                        <AlertDescription>{flash.success}</AlertDescription>
                    </Alert>
                )}

                <div className="flex flex-col gap-4 sm:flex-row sm:items-end sm:justify-between">
                    <div className="space-y-1">
                        <h1 className="text-3xl font-semibold tracking-tight">Visit history</h1>
                        <p className="text-muted-foreground text-sm">Review visit records, diagnoses, and payments.</p>
                    </div>
                    {isAdmin && (
                        <Button asChild>
                            <Link href={route('admin.visits.create')}>
                                <Plus aria-hidden="true" />
                                Record a visit
                            </Link>
                        </Button>
                    )}
                </div>

                <Card>
                    <CardHeader>
                        <CardTitle>Visit records</CardTitle>
                        <CardDescription>
                            {visits.total} {visits.total === 1 ? 'visit' : 'visits'} recorded
                        </CardDescription>
                    </CardHeader>
                    <form method="get" action={route('visits.index')} className="grid gap-4 border-y px-6 py-4">
                        {isAdmin && (
                            <div className="relative">
                                <Search className="text-muted-foreground absolute top-1/2 left-3 size-4 -translate-y-1/2" aria-hidden="true" />
                                <input
                                    name="search"
                                    defaultValue={filters.search}
                                    placeholder="Search pet, owner, diagnosis, or treatment..."
                                    aria-label="Search pet, owner, diagnosis, or treatment"
                                    className="bg-background h-10 w-full rounded-md border pr-3 pl-9 text-sm"
                                />
                            </div>
                        )}
                        <div className="grid gap-3 sm:grid-cols-2 lg:grid-cols-5">
                            <label className="grid gap-1 text-sm">
                                <span className="text-muted-foreground">From date</span>
                                <input
                                    name="date_from"
                                    type="date"
                                    defaultValue={filters.date_from}
                                    className="bg-background h-10 rounded-md border px-3"
                                />
                            </label>
                            <label className="grid gap-1 text-sm">
                                <span className="text-muted-foreground">To date</span>
                                <input
                                    name="date_to"
                                    type="date"
                                    defaultValue={filters.date_to}
                                    className="bg-background h-10 rounded-md border px-3"
                                />
                            </label>
                            {isAdmin && (
                                <label className="grid gap-1 text-sm">
                                    <span className="text-muted-foreground">Payment status</span>
                                    <select
                                        name="payment_status"
                                        defaultValue={filters.payment_status}
                                        className="bg-background h-10 rounded-md border px-3"
                                    >
                                        <option value="">All statuses</option>
                                        <option value="pending">Pending</option>
                                        <option value="paid">Paid</option>
                                        <option value="cancelled">Cancelled</option>
                                    </select>
                                </label>
                            )}
                            <div className="flex items-end gap-2 sm:col-span-2 lg:col-span-2">
                                <Button type="submit">
                                    <Search aria-hidden="true" />
                                    Filter
                                </Button>
                                <Button variant="outline" asChild>
                                    <Link href={route('visits.index')}>Clear</Link>
                                </Button>
                            </div>
                        </div>
                    </form>
                    <CardContent>
                        <Table>
                            <TableHeader>
                                <TableRow>
                                    <TableHead>Date</TableHead>
                                    <TableHead>Pet / owner</TableHead>
                                    <TableHead className="hidden md:table-cell">Veterinarian</TableHead>
                                    <TableHead className="hidden lg:table-cell">Diagnosis</TableHead>
                                    <TableHead className="hidden xl:table-cell">Treatments</TableHead>
                                    <TableHead>Payment</TableHead>
                                    <TableHead className="text-right">Procedure fee</TableHead>
                                    <TableHead className="text-right">Total</TableHead>
                                    <TableHead className="text-right">Actions</TableHead>
                                </TableRow>
                            </TableHeader>
                            <TableBody>
                                {visits.data.length > 0 ? (
                                    visits.data.map((visit) => (
                                        <TableRow key={visit.id}>
                                            <TableCell className="whitespace-nowrap">{visit.examination_date}</TableCell>
                                            <TableCell>
                                                <div className="font-medium">{visit.pet.name}</div>
                                                <div className="text-muted-foreground text-xs">{visit.pet.owner ?? 'Unknown owner'}</div>
                                            </TableCell>
                                            <TableCell className="hidden md:table-cell">{visit.veterinarian}</TableCell>
                                            <TableCell className="hidden max-w-xs truncate lg:table-cell">{visit.diagnosis}</TableCell>
                                            <TableCell className="hidden xl:table-cell">
                                                {visit.treatments.length > 0 ? (
                                                    <ul className="space-y-1">
                                                        {visit.treatments.map((treatment, index) => (
                                                            <li key={`${visit.id}-${index}`}>
                                                                <span className="font-medium">{treatment.name}</span>
                                                                {treatment.description && (
                                                                    <span className="text-muted-foreground"> — {treatment.description}</span>
                                                                )}
                                                                <span className="text-muted-foreground"> ({formatCurrency(treatment.cost)})</span>
                                                            </li>
                                                        ))}
                                                    </ul>
                                                ) : (
                                                    <span className="text-muted-foreground">None recorded</span>
                                                )}
                                            </TableCell>
                                            <TableCell>
                                                <Badge
                                                    variant={
                                                        visit.payment_status === 'paid'
                                                            ? 'success'
                                                            : visit.payment_status === 'cancelled'
                                                              ? 'destructive'
                                                              : 'secondary'
                                                    }
                                                    className="capitalize"
                                                >
                                                    {visit.payment_status}
                                                </Badge>
                                                {visit.paid_at && <div className="text-muted-foreground mt-1 text-xs">Paid {visit.paid_at}</div>}
                                            </TableCell>
                                            <TableCell className="text-right whitespace-nowrap">{formatCurrency(visit.procedure_cost)}</TableCell>
                                            <TableCell className="text-right font-semibold whitespace-nowrap">
                                                {formatCurrency(visit.total_cost)}
                                            </TableCell>
                                            {isAdmin ? (
                                                <TableCell className="whitespace-nowrap">
                                                    <div className="flex min-w-max flex-nowrap items-center justify-end gap-2">
                                                        <Button variant="outline" size="sm" asChild>
                                                            <Link
                                                                href={route('visits.show', visit.id)}
                                                                aria-label={`View visit for ${visit.pet.name}`}
                                                            >
                                                                <Eye aria-hidden="true" />
                                                                Details
                                                            </Link>
                                                        </Button>
                                                        <Button
                                                            variant="outline"
                                                            size="sm"
                                                            className="border-border bg-muted text-foreground hover:bg-secondary hover:text-secondary-foreground h-9 rounded-md px-3 transition-colors duration-200"
                                                            asChild
                                                        >
                                                            <Link
                                                                href={route('admin.visits.edit', visit.id)}
                                                                aria-label={`Edit visit for ${visit.pet.name}`}
                                                            >
                                                                <Pencil className="size-4" aria-hidden="true" />
                                                                Edit
                                                            </Link>
                                                        </Button>
                                                        {visit.payment_status === 'pending' && (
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
                                                        )}
                                                    </div>
                                                </TableCell>
                                            ) : (
                                                <TableCell>
                                                    <Button variant="outline" size="sm" asChild>
                                                        <Link href={route('visits.show', visit.id)}>
                                                            <Eye aria-hidden="true" />
                                                            Details
                                                        </Link>
                                                    </Button>
                                                </TableCell>
                                            )}
                                        </TableRow>
                                    ))
                                ) : (
                                    <TableRow>
                                        <TableCell colSpan={9} className="text-muted-foreground h-24 text-center">
                                            <ClipboardList className="mx-auto mb-2 size-5" aria-hidden="true" />
                                            {hasActiveFilters
                                                ? 'No matching examination records were found.'
                                                : 'No medical visits have been recorded yet.'}
                                        </TableCell>
                                    </TableRow>
                                )}
                            </TableBody>
                        </Table>

                        <div className="mt-4 flex flex-col gap-3 border-t pt-4 sm:flex-row sm:items-center sm:justify-between">
                            <p className="text-muted-foreground text-sm">
                                {visits.from && visits.to ? `Showing ${visits.from}–${visits.to} of ${visits.total} visits` : 'No visits to show'}
                            </p>
                            <div className="flex items-center gap-2">
                                {visits.prev_page_url ? (
                                    <Button variant="outline" size="sm" asChild>
                                        <Link href={visits.prev_page_url}>
                                            <ChevronLeft aria-hidden="true" />
                                            Previous
                                        </Link>
                                    </Button>
                                ) : (
                                    <Button variant="outline" size="sm" disabled>
                                        <ChevronLeft aria-hidden="true" />
                                        Previous
                                    </Button>
                                )}
                                <span className="text-muted-foreground px-2 text-sm">
                                    Page {visits.current_page} of {visits.last_page}
                                </span>
                                {visits.next_page_url ? (
                                    <Button variant="outline" size="sm" asChild>
                                        <Link href={visits.next_page_url}>
                                            Next
                                            <ChevronRight aria-hidden="true" />
                                        </Link>
                                    </Button>
                                ) : (
                                    <Button variant="outline" size="sm" disabled>
                                        Next
                                        <ChevronRight aria-hidden="true" />
                                    </Button>
                                )}
                            </div>
                        </div>
                    </CardContent>
                </Card>
            </div>
        </ClinicLayout>
    );
}
