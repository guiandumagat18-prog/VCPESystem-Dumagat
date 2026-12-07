import AccordionCard from '@/components/accordion-card';
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from '@/components/ui/table';
import ClinicLayout from '@/layouts/clinic-layout';
import { Head } from '@inertiajs/react';
import { Stethoscope } from 'lucide-react';

interface Veterinarian {
    id: number;
    name: string | null;
    specialization: string | null;
}

export default function VeterinariansIndex({ veterinarians }: { veterinarians: Veterinarian[] }) {
    return (
        <ClinicLayout>
            <Head title="Veterinarians" />
            <div className="space-y-6">
                <div className="space-y-1">
                    <h1 className="text-3xl font-semibold tracking-tight">Veterinarians</h1>
                    <p className="text-muted-foreground text-sm">Veterinarians registered with the clinic.</p>
                </div>

                <AccordionCard
                    title="Veterinarian directory"
                    icon={<Stethoscope className="size-4" aria-hidden="true" />}
                    summary={`${veterinarians.length} ${veterinarians.length === 1 ? 'veterinarian' : 'veterinarians'} registered`}
                    defaultOpen
                >
                    <Table>
                        <TableHeader>
                            <TableRow>
                                <TableHead>Name</TableHead>
                                <TableHead>Specialization</TableHead>
                            </TableRow>
                        </TableHeader>
                        <TableBody>
                            {veterinarians.length > 0 ? (
                                veterinarians.map((veterinarian) => (
                                    <TableRow key={veterinarian.id}>
                                        <TableCell className="font-medium">{veterinarian.name || 'Unnamed veterinarian'}</TableCell>
                                        <TableCell>
                                            {veterinarian.specialization || <span className="text-muted-foreground">Not specified</span>}
                                        </TableCell>
                                    </TableRow>
                                ))
                            ) : (
                                <TableRow>
                                    <TableCell colSpan={2} className="text-muted-foreground h-24 text-center">
                                        No veterinarians have been added yet.
                                    </TableCell>
                                </TableRow>
                            )}
                        </TableBody>
                    </Table>
                </AccordionCard>
            </div>
        </ClinicLayout>
    );
}
