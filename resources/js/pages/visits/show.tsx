import AccordionCard from '@/components/accordion-card';
import { Button } from '@/components/ui/button';
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from '@/components/ui/table';
import ClinicLayout from '@/layouts/clinic-layout';
import { type SharedData } from '@/types';
import { Head, Link, usePage } from '@inertiajs/react';
import { ArrowLeft, CalendarDays, ClipboardList, CreditCard, PawPrint, Pencil, Stethoscope } from 'lucide-react';

interface VisitDetail {
    id: number;
    examination_date: string;
    diagnosis: string;
    procedure_cost: string;
    total_cost: string;
    payment_status: 'pending' | 'paid' | 'cancelled';
    paid_at: string | null;
    pet: { name: string; species: string; breed: string | null; owner: string | null };
    veterinarian: string;
    treatments: { name: string; description: string | null; cost: string }[];
}

function formatCurrency(value: string): string {
    return Number(value).toLocaleString('en-PH', {
        style: 'currency',
        currency: 'PHP',
        minimumFractionDigits: 2,
        maximumFractionDigits: 2,
    });
}

export default function VisitShow({ visit }: { visit: VisitDetail }) {
    const { isAdmin } = usePage<SharedData>().props;

    return (
        <ClinicLayout>
            <Head title={`Examination for ${visit.pet.name}`} />
            <div className="mx-auto max-w-4xl space-y-6">
                <div className="flex flex-wrap items-center justify-between gap-3">
                    <Button variant="ghost" size="sm" asChild>
                        <Link href={route('visits.index')}>
                            <ArrowLeft aria-hidden="true" />
                            Back to examination history
                        </Link>
                    </Button>
                    {isAdmin && (
                        <Button variant="outline" asChild>
                            <Link href={route('admin.visits.edit', visit.id)}>
                                <Pencil aria-hidden="true" />
                                Edit examination
                            </Link>
                        </Button>
                    )}
                </div>

                <div className="space-y-3">
                    <AccordionCard
                        title="Pet information"
                        icon={<PawPrint className="size-4" aria-hidden="true" />}
                        summary={visit.pet.name}
                        defaultOpen
                    >
                        <dl className="grid gap-4 sm:grid-cols-3">
                            <div>
                                <dt className="text-muted-foreground text-xs font-medium uppercase">Pet</dt>
                                <dd className="mt-1 font-medium">{visit.pet.name}</dd>
                            </div>
                            <div>
                                <dt className="text-muted-foreground text-xs font-medium uppercase">Species</dt>
                                <dd className="mt-1 font-medium">{visit.pet.species}</dd>
                            </div>
                            <div>
                                <dt className="text-muted-foreground text-xs font-medium uppercase">Breed and owner</dt>
                                <dd className="mt-1 font-medium">{visit.pet.breed ?? 'Breed not specified'}</dd>
                                <dd className="text-muted-foreground text-sm">{visit.pet.owner ?? 'Unknown owner'}</dd>
                            </div>
                        </dl>
                    </AccordionCard>

                    <AccordionCard
                        title="Examination and diagnosis"
                        icon={<CalendarDays className="size-4" aria-hidden="true" />}
                        summary={visit.examination_date}
                    >
                        <div className="space-y-3">
                            <p className="text-muted-foreground text-sm">Examination date: {visit.examination_date}</p>
                            <div>
                                <h2 className="mb-1 text-sm font-semibold">Diagnosis</h2>
                                <p className="text-muted-foreground whitespace-pre-wrap">{visit.diagnosis}</p>
                            </div>
                        </div>
                    </AccordionCard>

                    <AccordionCard
                        title="Veterinarian information"
                        icon={<Stethoscope className="size-4" aria-hidden="true" />}
                        summary={visit.veterinarian}
                    >
                        <p className="font-medium">{visit.veterinarian}</p>
                    </AccordionCard>

                    <AccordionCard
                        title="Treatments"
                        icon={<ClipboardList className="size-4" aria-hidden="true" />}
                        summary={`${visit.treatments.length} ${visit.treatments.length === 1 ? 'treatment' : 'treatments'}`}
                    >
                        <Table>
                            <TableHeader>
                                <TableRow>
                                    <TableHead>Description</TableHead>
                                    <TableHead className="text-right">Cost</TableHead>
                                </TableRow>
                            </TableHeader>
                            <TableBody>
                                {visit.treatments.map((treatment, index) => (
                                    <TableRow key={`${visit.id}-${index}`}>
                                        <TableCell>
                                            <div className="font-medium">{treatment.name}</div>
                                            {treatment.description && <div className="text-muted-foreground text-sm">{treatment.description}</div>}
                                        </TableCell>
                                        <TableCell className="text-right">{formatCurrency(treatment.cost)}</TableCell>
                                    </TableRow>
                                ))}
                                {visit.treatments.length === 0 && (
                                    <TableRow>
                                        <TableCell colSpan={2} className="text-muted-foreground text-center">
                                            No treatments recorded.
                                        </TableCell>
                                    </TableRow>
                                )}
                            </TableBody>
                        </Table>
                    </AccordionCard>

                    <AccordionCard
                        title="Payment information"
                        icon={<CreditCard className="size-4" aria-hidden="true" />}
                        summary={
                            <span
                                className={`inline-flex items-center rounded-full px-2.5 py-0.5 text-xs font-semibold capitalize ${
                                    visit.payment_status === 'paid'
                                        ? 'bg-success text-success-foreground'
                                        : visit.payment_status === 'cancelled'
                                          ? 'bg-destructive text-destructive-foreground'
                                          : 'bg-secondary text-secondary-foreground'
                                }`}
                            >
                                {visit.payment_status}
                            </span>
                        }
                    >
                        <dl className="grid gap-4 sm:grid-cols-3">
                            <div>
                                <dt className="text-muted-foreground text-xs font-medium uppercase">Examination fee</dt>
                                <dd className="mt-1 font-medium">{formatCurrency(visit.procedure_cost)}</dd>
                            </div>
                            <div>
                                <dt className="text-muted-foreground text-xs font-medium uppercase">Total cost</dt>
                                <dd className="mt-1 font-semibold">{formatCurrency(visit.total_cost)}</dd>
                            </div>
                            <div>
                                <dt className="text-muted-foreground text-xs font-medium uppercase">Payment status</dt>
                                <dd className="mt-1 flex flex-wrap items-center gap-2">
                                    <span className="capitalize">{visit.payment_status}</span>
                                    {visit.paid_at && <span className="text-muted-foreground text-sm">Paid {visit.paid_at}</span>}
                                </dd>
                            </div>
                        </dl>
                    </AccordionCard>
                </div>
            </div>
        </ClinicLayout>
    );
}
