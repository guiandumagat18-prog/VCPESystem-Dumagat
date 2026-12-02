import { Badge } from '@/components/ui/badge';
import { Button } from '@/components/ui/button';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from '@/components/ui/table';
import ClinicLayout from '@/layouts/clinic-layout';
import { type SharedData } from '@/types';
import { Head, Link, usePage } from '@inertiajs/react';
import { ArrowLeft, Pencil } from 'lucide-react';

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

                <Card>
                    <CardHeader>
                        <CardTitle>Examination details</CardTitle>
                        <CardDescription>
                            {visit.pet.name} · {visit.examination_date}
                        </CardDescription>
                    </CardHeader>
                    <CardContent className="space-y-6">
                        <dl className="grid gap-4 sm:grid-cols-2">
                            <div>
                                <dt className="text-muted-foreground text-sm">Pet</dt>
                                <dd className="font-medium">
                                    {visit.pet.name} ({visit.pet.species})
                                </dd>
                            </div>
                            <div>
                                <dt className="text-muted-foreground text-sm">Owner</dt>
                                <dd className="font-medium">{visit.pet.owner ?? 'Unknown owner'}</dd>
                            </div>
                            {visit.pet.breed && (
                                <div>
                                    <dt className="text-muted-foreground text-sm">Breed</dt>
                                    <dd className="font-medium">{visit.pet.breed}</dd>
                                </div>
                            )}
                            <div>
                                <dt className="text-muted-foreground text-sm">Veterinarian</dt>
                                <dd className="font-medium">{visit.veterinarian}</dd>
                            </div>
                            <div>
                                <dt className="text-muted-foreground text-sm">Examination date</dt>
                                <dd className="font-medium">{visit.examination_date}</dd>
                            </div>
                            <div>
                                <dt className="text-muted-foreground text-sm">Payment</dt>
                                <dd className="flex items-center gap-2">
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
                                    {visit.paid_at && <span className="text-muted-foreground text-sm">Paid {visit.paid_at}</span>}
                                </dd>
                            </div>
                        </dl>

                        <section className="space-y-2">
                            <h2 className="font-semibold">Diagnosis</h2>
                            <p className="text-muted-foreground whitespace-pre-wrap">{visit.diagnosis}</p>
                        </section>

                        <section className="space-y-3">
                            <h2 className="font-semibold">Cost breakdown</h2>
                            <Table>
                                <TableHeader>
                                    <TableRow>
                                        <TableHead>Description</TableHead>
                                        <TableHead className="text-right">Cost</TableHead>
                                    </TableRow>
                                </TableHeader>
                                <TableBody>
                                    <TableRow>
                                        <TableCell>Examination fee</TableCell>
                                        <TableCell className="text-right">{formatCurrency(visit.procedure_cost)}</TableCell>
                                    </TableRow>
                                    {visit.treatments.map((treatment, index) => (
                                        <TableRow key={`${visit.id}-${index}`}>
                                            <TableCell>
                                                <div className="font-medium">{treatment.name}</div>
                                                {treatment.description && (
                                                    <div className="text-muted-foreground text-sm">{treatment.description}</div>
                                                )}
                                            </TableCell>
                                            <TableCell className="text-right">{formatCurrency(treatment.cost)}</TableCell>
                                        </TableRow>
                                    ))}
                                    {visit.treatments.length === 0 && (
                                        <TableRow>
                                            <TableCell className="text-muted-foreground">No treatments recorded</TableCell>
                                            <TableCell className="text-right">{formatCurrency('0.00')}</TableCell>
                                        </TableRow>
                                    )}
                                    <TableRow>
                                        <TableCell className="font-semibold">Total</TableCell>
                                        <TableCell className="text-right font-semibold">{formatCurrency(visit.total_cost)}</TableCell>
                                    </TableRow>
                                </TableBody>
                            </Table>
                        </section>
                    </CardContent>
                </Card>
            </div>
        </ClinicLayout>
    );
}
