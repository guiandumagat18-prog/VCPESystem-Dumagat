import AccordionCard from '@/components/accordion-card';
import { Badge } from '@/components/ui/badge';
import { Button } from '@/components/ui/button';
import { Card } from '@/components/ui/card';
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from '@/components/ui/table';
import ClinicLayout from '@/layouts/clinic-layout';
import { Head, Link } from '@inertiajs/react';
import { CalendarDays, ClipboardList, PawPrint, Plus, Stethoscope } from 'lucide-react';

// ---------------------------------------------------------------------------
// TypeScript interfaces
// ---------------------------------------------------------------------------

export interface UserPet {
    id: number;
    name: string;
    species: string;
    breed: string | null;
}

export interface UserRecentVisit {
    id: number;
    examination_date: string;
    diagnosis: string;
    procedure_cost: string;
    total_cost: string;
    payment_status: 'pending' | 'paid' | 'cancelled';
    paid_at: string | null;
    pet_name: string;
    veterinarian: string;
    treatments: { name: string; description: string | null; cost: string }[];
}

interface Props {
    userName: string;
    pets: UserPet[];
    recentVisits: UserRecentVisit[];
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

function formatCurrency(value: string): string {
    return Number(value).toLocaleString('en-PH', {
        style: 'currency',
        currency: 'PHP',
        minimumFractionDigits: 2,
        maximumFractionDigits: 2,
    });
}

function paymentVariant(status: UserRecentVisit['payment_status']): 'success' | 'secondary' | 'destructive' {
    if (status === 'paid') return 'success';
    if (status === 'cancelled') return 'destructive';
    return 'secondary';
}

// Species → simple emoji for a bit of personality
function speciesEmoji(species: string): string {
    const s = species.toLowerCase();
    if (s.includes('dog')) return '🐶';
    if (s.includes('cat')) return '🐱';
    if (s.includes('bird') || s.includes('parrot')) return '🦜';
    if (s.includes('rabbit')) return '🐰';
    if (s.includes('hamster')) return '🐹';
    if (s.includes('fish')) return '🐟';
    return '🐾';
}

// ---------------------------------------------------------------------------
// Component
// ---------------------------------------------------------------------------

export default function UserDashboard({ userName, pets, recentVisits }: Props) {
    return (
        <ClinicLayout>
            <Head title="My Dashboard" />

            <div className="space-y-8">
                {/* ── Welcome banner ── */}
                <div className="bg-card rounded-xl border px-6 py-5 shadow-sm">
                    <div className="flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between">
                        <div className="space-y-1">
                            <h1 className="text-2xl font-semibold tracking-tight">Welcome back, {userName}! 👋</h1>
                            <p className="text-muted-foreground text-sm">Here's a summary of your pets and their recent health records.</p>
                        </div>
                        <div className="flex gap-3">
                            <Button asChild variant="outline" size="sm">
                                <Link href={route('pets.index')}>
                                    <PawPrint className="size-4" aria-hidden="true" />
                                    View all pets
                                </Link>
                            </Button>
                            <Button asChild size="sm">
                                <Link href={route('pets.create')}>
                                    <Plus className="size-4" aria-hidden="true" />
                                    Add new pet
                                </Link>
                            </Button>
                        </div>
                    </div>
                </div>

                {/* ── My Pets ── */}
                <section aria-labelledby="pets-heading">
                    <div className="mb-4 flex items-center justify-between">
                        <div>
                            <h2 id="pets-heading" className="text-xl font-semibold tracking-tight">
                                My Pets
                            </h2>
                            <p className="text-muted-foreground text-sm">
                                {pets.length === 0
                                    ? 'You have no pets registered yet.'
                                    : `${pets.length} ${pets.length === 1 ? 'pet' : 'pets'} registered.`}
                            </p>
                        </div>
                    </div>

                    {pets.length === 0 ? (
                        <Card className="flex flex-col items-center justify-center py-16 text-center">
                            <PawPrint className="text-muted-foreground mb-3 size-10" aria-hidden="true" />
                            <p className="text-muted-foreground mb-4 text-sm">No pets yet. Add your first pet!</p>
                            <Button asChild>
                                <Link href={route('pets.create')}>
                                    <Plus className="size-4" aria-hidden="true" />
                                    Add a pet
                                </Link>
                            </Button>
                        </Card>
                    ) : (
                        <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
                            {pets.map((pet) => (
                                <AccordionCard
                                    key={pet.id}
                                    title={pet.name}
                                    icon={
                                        <span className="text-xl" aria-hidden="true">
                                            {speciesEmoji(pet.species)}
                                        </span>
                                    }
                                    summary={
                                        <span className="capitalize">
                                            {pet.species}
                                            {pet.breed ? ` · ${pet.breed}` : ''}
                                        </span>
                                    }
                                >
                                    <div className="flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between">
                                        <dl className="grid flex-1 gap-4 sm:grid-cols-2">
                                            <div>
                                                <dt className="text-muted-foreground text-xs font-medium uppercase">Species</dt>
                                                <dd className="mt-1 font-medium capitalize">{pet.species}</dd>
                                            </div>
                                            <div>
                                                <dt className="text-muted-foreground text-xs font-medium uppercase">Breed</dt>
                                                <dd className="mt-1 font-medium">{pet.breed ?? 'Not specified'}</dd>
                                            </div>
                                        </dl>
                                        <Button variant="outline" size="sm" asChild>
                                            <Link href={route('pets.edit', pet.id)}>Edit pet</Link>
                                        </Button>
                                    </div>
                                </AccordionCard>
                            ))}
                        </div>
                    )}
                </section>

                {/* ── Recent Medical Visits ── */}
                <section aria-label="Recent medical visits">
                    <AccordionCard
                        title="Recent Medical Visits"
                        icon={<Stethoscope className="size-4" aria-hidden="true" />}
                        summary="The latest health records across all your pets."
                        defaultOpen
                    >
                        <div className="flex justify-end pb-3">
                            <Button variant="outline" size="sm" asChild>
                                <Link href={route('visits.index')}>
                                    <ClipboardList className="size-4" aria-hidden="true" />
                                    View all
                                </Link>
                            </Button>
                        </div>
                        <div className="overflow-x-auto">
                            <Table>
                                <TableHeader>
                                    <TableRow>
                                        <TableHead>Date</TableHead>
                                        <TableHead>Pet</TableHead>
                                        <TableHead className="hidden sm:table-cell">Veterinarian</TableHead>
                                        <TableHead className="hidden lg:table-cell">Diagnosis</TableHead>
                                        <TableHead className="hidden lg:table-cell">Treatments</TableHead>
                                        <TableHead>Payment</TableHead>
                                        <TableHead className="text-right">Procedure fee</TableHead>
                                        <TableHead className="text-right">Total</TableHead>
                                    </TableRow>
                                </TableHeader>
                                <TableBody>
                                    {recentVisits.length > 0 ? (
                                        recentVisits.map((visit) => (
                                            <TableRow key={visit.id}>
                                                <TableCell className="whitespace-nowrap">
                                                    <CalendarDays className="text-muted-foreground mr-1.5 inline size-4" aria-hidden="true" />
                                                    {formatDate(visit.examination_date)}
                                                </TableCell>
                                                <TableCell className="font-medium">{visit.pet_name}</TableCell>
                                                <TableCell className="hidden sm:table-cell">{visit.veterinarian}</TableCell>
                                                <TableCell className="hidden max-w-xs truncate lg:table-cell">{visit.diagnosis}</TableCell>
                                                <TableCell className="hidden lg:table-cell">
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
                                                    <Badge variant={paymentVariant(visit.payment_status)} className="capitalize">
                                                        {visit.payment_status}
                                                    </Badge>
                                                    {visit.paid_at && <div className="text-muted-foreground mt-1 text-xs">Paid {visit.paid_at}</div>}
                                                </TableCell>
                                                <TableCell className="text-right whitespace-nowrap">{formatCurrency(visit.procedure_cost)}</TableCell>
                                                <TableCell className="text-right font-semibold whitespace-nowrap">
                                                    {formatCurrency(visit.total_cost)}
                                                </TableCell>
                                            </TableRow>
                                        ))
                                    ) : (
                                        <TableRow>
                                            <TableCell colSpan={8} className="text-muted-foreground h-24 text-center">
                                                <ClipboardList className="mx-auto mb-2 size-5" aria-hidden="true" />
                                                No medical visits recorded yet.
                                            </TableCell>
                                        </TableRow>
                                    )}
                                </TableBody>
                            </Table>
                        </div>
                    </AccordionCard>
                </section>
            </div>
        </ClinicLayout>
    );
}
