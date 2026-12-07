import AccordionCard from '@/components/accordion-card';
import { Alert, AlertDescription, AlertTitle } from '@/components/ui/alert';
import { Button } from '@/components/ui/button';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import ClinicLayout from '@/layouts/clinic-layout';
import { type SharedData } from '@/types';
import { Head, Link, router, usePage } from '@inertiajs/react';
import { CheckCircle2, ChevronLeft, ChevronRight, PawPrint, Pencil, Plus, Search, Trash2 } from 'lucide-react';

interface PetOwner {
    name: string;
    phone: string | null;
}

interface Pet {
    id: number;
    name: string;
    species: string;
    breed: string | null;
    owner: PetOwner | null;
}

interface PaginatedPets {
    data: Pet[];
    current_page: number;
    last_page: number;
    from: number | null;
    to: number | null;
    total: number;
    prev_page_url: string | null;
    next_page_url: string | null;
}

export default function PetsIndex({ pets, filters }: { pets: PaginatedPets; filters: { search: string } }) {
    const { flash, isAdmin } = usePage<SharedData>().props;

    return (
        <ClinicLayout>
            <Head title="Pets" />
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
                        <h1 className="text-3xl font-semibold tracking-tight">Pets</h1>
                        <p className="text-muted-foreground text-sm">Manage pets and their owners.</p>
                    </div>
                    <Button asChild>
                        <Link href={route('pets.create')}>
                            <Plus aria-hidden="true" />
                            Add pet
                        </Link>
                    </Button>
                </div>

                <Card>
                    <CardHeader>
                        <CardTitle>Pet directory</CardTitle>
                        <CardDescription>
                            {pets.total} {pets.total === 1 ? 'pet' : 'pets'} registered
                        </CardDescription>
                    </CardHeader>
                    <form method="get" action={route('pets.index')} className="flex flex-col gap-3 border-y px-6 py-4 sm:flex-row">
                        <input
                            name="search"
                            defaultValue={filters.search}
                            placeholder="Search pet name, species, or breed"
                            aria-label="Search your pets"
                            className="bg-background h-10 flex-1 rounded-md border px-3 text-sm"
                        />
                        <div className="flex gap-2">
                            <Button type="submit">
                                <Search aria-hidden="true" />
                                Search
                            </Button>
                            <Button variant="outline" asChild>
                                <Link href={route('pets.index')}>Clear</Link>
                            </Button>
                        </div>
                    </form>
                    <CardContent>
                        {pets.data.length > 0 ? (
                            <div className="space-y-3">
                                {pets.data.map((pet) => (
                                    <AccordionCard
                                        key={pet.id}
                                        title={pet.name}
                                        icon={<PawPrint className="size-4" aria-hidden="true" />}
                                        summary={
                                            <span className="flex items-center justify-end gap-2">
                                                <span className="bg-secondary text-secondary-foreground rounded-full px-2.5 py-0.5 text-xs font-medium">
                                                    {pet.species}
                                                </span>
                                                {pet.breed && <span className="hidden sm:inline">{pet.breed}</span>}
                                            </span>
                                        }
                                    >
                                        <div className="flex flex-col gap-5 sm:flex-row sm:items-end sm:justify-between">
                                            <dl className="grid flex-1 gap-4 sm:grid-cols-3">
                                                <div>
                                                    <dt className="text-muted-foreground text-xs font-medium uppercase">Species</dt>
                                                    <dd className="mt-1 font-medium">{pet.species}</dd>
                                                </div>
                                                <div>
                                                    <dt className="text-muted-foreground text-xs font-medium uppercase">Breed</dt>
                                                    <dd className="mt-1 font-medium">{pet.breed || 'Not specified'}</dd>
                                                </div>
                                                <div>
                                                    <dt className="text-muted-foreground text-xs font-medium uppercase">Owner</dt>
                                                    <dd className="mt-1 font-medium">{pet.owner?.name ?? 'Unknown owner'}</dd>
                                                    {pet.owner?.phone && <dd className="text-muted-foreground text-sm">{pet.owner.phone}</dd>}
                                                </div>
                                            </dl>
                                            <div className="flex items-center gap-2 sm:justify-end">
                                                <Button variant="outline" size="sm" asChild>
                                                    <Link href={route('pets.edit', pet.id)}>
                                                        <Pencil aria-hidden="true" />
                                                        Edit
                                                    </Link>
                                                </Button>
                                                {isAdmin && (
                                                    <Button
                                                        type="button"
                                                        variant="outline"
                                                        size="sm"
                                                        onClick={() =>
                                                            router.delete(route('pets.destroy', pet.id), {
                                                                onBefore: () =>
                                                                    window.confirm(
                                                                        `Delete ${pet.name}? Its medical visits and treatments will also be deleted.`,
                                                                    ),
                                                            })
                                                        }
                                                    >
                                                        <Trash2 aria-hidden="true" />
                                                        Delete
                                                    </Button>
                                                )}
                                            </div>
                                        </div>
                                    </AccordionCard>
                                ))}
                            </div>
                        ) : (
                            <p className="text-muted-foreground py-10 text-center">No pets have been added yet.</p>
                        )}

                        <div className="mt-4 flex flex-col gap-3 border-t pt-4 sm:flex-row sm:items-center sm:justify-between">
                            <p className="text-muted-foreground text-sm">
                                {pets.from && pets.to ? `Showing ${pets.from}–${pets.to} of ${pets.total} pets` : 'No pets to show'}
                            </p>
                            <div className="flex items-center gap-2">
                                {pets.prev_page_url ? (
                                    <Button variant="outline" size="sm" asChild>
                                        <Link href={pets.prev_page_url}>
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
                                    Page {pets.current_page} of {pets.last_page}
                                </span>
                                {pets.next_page_url ? (
                                    <Button variant="outline" size="sm" asChild>
                                        <Link href={pets.next_page_url}>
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
