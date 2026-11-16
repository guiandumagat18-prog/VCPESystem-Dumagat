import InputError from '@/components/input-error';
import { Button } from '@/components/ui/button';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import AdminLayout from '@/layouts/admin-layout';
import { type SharedData } from '@/types';
import { Head, Link, useForm, usePage } from '@inertiajs/react';
import { ArrowLeft, ClipboardPlus, Plus, Trash2 } from 'lucide-react';
import { type FormEventHandler, useMemo } from 'react';

// ---------------------------------------------------------------------------
// TypeScript interfaces for props from AdminVisitController
// ---------------------------------------------------------------------------

export interface AdminPetOption {
    id: number;
    owner_id: number;
    name: string;
    species: string;
    breed: string | null;
}

export interface AdminOwnerOption {
    id: number;
    name: string;
    phone: string | null;
    pets: AdminPetOption[];
}

export interface AdminVeterinarianOption {
    id: number;
    name: string;
    specialization: string | null;
}

interface Props {
    owners: AdminOwnerOption[];
    veterinarians: AdminVeterinarianOption[];
}

// ---------------------------------------------------------------------------
// Form value shape
// ---------------------------------------------------------------------------

interface TreatmentRow {
    treatment_given: string;
    cost: string;
}

interface FormValues {
    owner_id: string;
    pet_id: string;
    veterinarian_id: string;
    examination_date: string;
    diagnosis: string;
    procedure_cost: string;
    payment_status: 'pending' | 'paid' | 'cancelled';
    treatments: TreatmentRow[];
}

// ---------------------------------------------------------------------------
// Helpers
// ---------------------------------------------------------------------------

function today(): string {
    const now = new Date();
    return `${now.getFullYear()}-${String(now.getMonth() + 1).padStart(2, '0')}-${String(now.getDate()).padStart(2, '0')}`;
}

const selectClass =
    'flex h-10 w-full rounded-md border border-input bg-background px-3 py-2 text-base ' +
    'ring-offset-background focus-visible:outline-hidden focus-visible:ring-2 ' +
    'focus-visible:ring-ring focus-visible:ring-offset-2 ' +
    'disabled:cursor-not-allowed disabled:opacity-50 md:text-sm';

// ---------------------------------------------------------------------------
// Component
// ---------------------------------------------------------------------------

export default function AdminCreateVisit({ owners, veterinarians }: Props) {
    const { flash } = usePage<SharedData>().props;

    const { data, setData, post, processing, errors } = useForm<FormValues>({
        owner_id: '',
        pet_id: '',
        veterinarian_id: '',
        examination_date: today(),
        diagnosis: '',
        procedure_cost: '0',
        payment_status: 'pending',
        treatments: [],
    });

    // Pets that belong to the currently selected owner
    const availablePets = useMemo<AdminPetOption[]>(() => {
        if (!data.owner_id) return [];
        const owner = owners.find((o) => String(o.id) === data.owner_id);
        return owner?.pets ?? [];
    }, [data.owner_id, owners]);

    // When owner changes, reset the pet selection
    const handleOwnerChange = (ownerId: string) => {
        setData((prev) => ({ ...prev, owner_id: ownerId, pet_id: '' }));
    };

    // Treatment helpers
    const addTreatment = () =>
        setData('treatments', [...data.treatments, { treatment_given: '', cost: '0' }]);

    const removeTreatment = (index: number) =>
        setData(
            'treatments',
            data.treatments.filter((_, i) => i !== index),
        );

    const updateTreatment = (index: number, field: keyof TreatmentRow, value: string) =>
        setData(
            'treatments',
            data.treatments.map((t, i) => (i === index ? { ...t, [field]: value } : t)),
        );

    // Error helper for nested treatment fields
    const treatmentError = (index: number, field: keyof TreatmentRow): string | undefined =>
        (errors as Record<string, string>)[`treatments.${index}.${field}`];

    const submit: FormEventHandler = (e) => {
        e.preventDefault();
        post(route('admin.visits.store'));
    };

    const noPets = availablePets.length === 0 && data.owner_id !== '';
    const noVets = veterinarians.length === 0;

    return (
        <AdminLayout>
            <Head title="Admin — Record a Visit" />

            <div className="mx-auto max-w-3xl space-y-6">
                {/* Back button */}
                <Button variant="ghost" size="sm" asChild>
                    <Link href={route('admin.dashboard')}>
                        <ArrowLeft aria-hidden="true" />
                        Back to admin dashboard
                    </Link>
                </Button>

                <Card>
                    <CardHeader>
                        <div className="bg-muted mb-2 flex size-10 items-center justify-center rounded-lg">
                            <ClipboardPlus className="size-5" aria-hidden="true" />
                        </div>
                        <CardTitle>Record a medical visit</CardTitle>
                        <CardDescription>
                            Select the owner first — the pet dropdown will populate automatically.
                        </CardDescription>
                    </CardHeader>

                    <CardContent>
                        {/* General (server-side business-rule) error */}
                        {errors.general && (
                            <div className="mb-4 rounded-md border border-destructive bg-destructive/10 px-4 py-3 text-sm text-destructive">
                                {errors.general}
                            </div>
                        )}

                        <form onSubmit={submit} className="space-y-6">
                            {/* ── Owner + Pet ── */}
                            <div className="grid gap-5 sm:grid-cols-2">
                                {/* Owner */}
                                <div className="grid gap-2">
                                    <Label htmlFor="owner_id">Pet owner</Label>
                                    <select
                                        id="owner_id"
                                        className={selectClass}
                                        value={data.owner_id}
                                        onChange={(e) => handleOwnerChange(e.target.value)}
                                        aria-invalid={Boolean(errors.owner_id)}
                                        required
                                    >
                                        <option value="" disabled>
                                            Select an owner
                                        </option>
                                        {owners.map((owner) => (
                                            <option key={owner.id} value={owner.id}>
                                                {owner.name}
                                                {owner.phone ? ` — ${owner.phone}` : ''}
                                            </option>
                                        ))}
                                    </select>
                                    <InputError message={errors.owner_id} />
                                </div>

                                {/* Pet — cascades from owner */}
                                <div className="grid gap-2">
                                    <Label htmlFor="pet_id">Pet</Label>
                                    <select
                                        id="pet_id"
                                        className={selectClass}
                                        value={data.pet_id}
                                        onChange={(e) => setData('pet_id', e.target.value)}
                                        aria-invalid={Boolean(errors.pet_id)}
                                        disabled={!data.owner_id}
                                        required
                                    >
                                        <option value="" disabled>
                                            {data.owner_id ? 'Select a pet' : 'Select an owner first'}
                                        </option>
                                        {availablePets.map((pet) => (
                                            <option key={pet.id} value={pet.id}>
                                                {pet.name} ({pet.species}
                                                {pet.breed ? `, ${pet.breed}` : ''})
                                            </option>
                                        ))}
                                    </select>
                                    {noPets && (
                                        <p className="text-muted-foreground text-xs">
                                            This owner has no pets registered yet.
                                        </p>
                                    )}
                                    <InputError message={errors.pet_id} />
                                </div>
                            </div>

                            {/* ── Veterinarian + Date ── */}
                            <div className="grid gap-5 sm:grid-cols-2">
                                <div className="grid gap-2">
                                    <Label htmlFor="veterinarian_id">Veterinarian</Label>
                                    <select
                                        id="veterinarian_id"
                                        className={selectClass}
                                        value={data.veterinarian_id}
                                        onChange={(e) => setData('veterinarian_id', e.target.value)}
                                        aria-invalid={Boolean(errors.veterinarian_id)}
                                        required
                                    >
                                        <option value="" disabled>
                                            Select a veterinarian
                                        </option>
                                        {veterinarians.map((vet) => (
                                            <option key={vet.id} value={vet.id}>
                                                {vet.name}
                                                {vet.specialization ? ` — ${vet.specialization}` : ''}
                                            </option>
                                        ))}
                                    </select>
                                    <InputError message={errors.veterinarian_id} />
                                </div>

                                <div className="grid gap-2">
                                    <Label htmlFor="examination_date">Examination date</Label>
                                    <Input
                                        id="examination_date"
                                        type="date"
                                        value={data.examination_date}
                                        onChange={(e) => setData('examination_date', e.target.value)}
                                        aria-invalid={Boolean(errors.examination_date)}
                                        required
                                    />
                                    <InputError message={errors.examination_date} />
                                </div>
                            </div>

                            {/* ── Diagnosis ── */}
                            <div className="grid gap-2">
                                <Label htmlFor="diagnosis">Diagnosis notes</Label>
                                <textarea
                                    id="diagnosis"
                                    className={`${selectClass} h-auto min-h-28`}
                                    value={data.diagnosis}
                                    onChange={(e) => setData('diagnosis', e.target.value)}
                                    aria-invalid={Boolean(errors.diagnosis)}
                                    minLength={5}
                                    required
                                    placeholder="Describe the clinical findings and diagnosis…"
                                />
                                <InputError message={errors.diagnosis} />
                            </div>

                            {/* ── Cost + Payment status ── */}
                            <div className="grid gap-5 sm:grid-cols-2">
                                <div className="grid gap-2">
                                    <Label htmlFor="procedure_cost">Procedure cost (₱)</Label>
                                    <Input
                                        id="procedure_cost"
                                        type="number"
                                        min="0"
                                        step="0.01"
                                        value={data.procedure_cost}
                                        onChange={(e) => setData('procedure_cost', e.target.value)}
                                        aria-invalid={Boolean(errors.procedure_cost)}
                                        required
                                    />
                                    {data.treatments.length > 0 && (
                                        <p className="text-muted-foreground text-xs">
                                            Will be replaced by the sum of treatment costs when saved.
                                        </p>
                                    )}
                                    <InputError message={errors.procedure_cost} />
                                </div>

                                <div className="grid gap-2">
                                    <Label htmlFor="payment_status">Payment status</Label>
                                    <select
                                        id="payment_status"
                                        className={selectClass}
                                        value={data.payment_status}
                                        onChange={(e) =>
                                            setData('payment_status', e.target.value as FormValues['payment_status'])
                                        }
                                        aria-invalid={Boolean(errors.payment_status)}
                                        required
                                    >
                                        <option value="pending">Pending</option>
                                        <option value="paid">Paid</option>
                                        <option value="cancelled">Cancelled</option>
                                    </select>
                                    <InputError message={errors.payment_status} />
                                </div>
                            </div>

                            {/* ── Treatments (dynamic) ── */}
                            <div className="space-y-3 border-t pt-5">
                                <div className="flex items-center justify-between gap-3">
                                    <div>
                                        <h3 className="font-medium">Treatments</h3>
                                        <p className="text-muted-foreground text-sm">
                                            Optional itemised treatments. Costs will sum into the total.
                                        </p>
                                    </div>
                                    <Button type="button" variant="outline" size="sm" onClick={addTreatment}>
                                        <Plus aria-hidden="true" />
                                        Add treatment
                                    </Button>
                                </div>

                                {data.treatments.map((treatment, index) => (
                                    <div
                                        key={index}
                                        className="grid gap-3 rounded-lg border p-4 sm:grid-cols-[1fr_12rem_auto] sm:items-end"
                                    >
                                        <div className="grid gap-2">
                                            <Label htmlFor={`treatment-${index}`}>Treatment description</Label>
                                            <Input
                                                id={`treatment-${index}`}
                                                value={treatment.treatment_given}
                                                onChange={(e) => updateTreatment(index, 'treatment_given', e.target.value)}
                                                aria-invalid={Boolean(treatmentError(index, 'treatment_given'))}
                                                maxLength={255}
                                                placeholder="e.g. Rabies vaccination"
                                                required
                                            />
                                            <InputError message={treatmentError(index, 'treatment_given')} />
                                        </div>
                                        <div className="grid gap-2">
                                            <Label htmlFor={`treatment-cost-${index}`}>Cost (₱)</Label>
                                            <Input
                                                id={`treatment-cost-${index}`}
                                                type="number"
                                                min="0"
                                                step="0.01"
                                                value={treatment.cost}
                                                onChange={(e) => updateTreatment(index, 'cost', e.target.value)}
                                                aria-invalid={Boolean(treatmentError(index, 'cost'))}
                                                required
                                            />
                                            <InputError message={treatmentError(index, 'cost')} />
                                        </div>
                                        <Button
                                            type="button"
                                            variant="ghost"
                                            size="icon"
                                            aria-label={`Remove treatment ${index + 1}`}
                                            onClick={() => removeTreatment(index)}
                                        >
                                            <Trash2 aria-hidden="true" />
                                        </Button>
                                    </div>
                                ))}
                            </div>

                            {/* ── Form actions ── */}
                            <div className="flex justify-end gap-3 border-t pt-5">
                                <Button type="button" variant="outline" asChild>
                                    <Link href={route('admin.dashboard')}>Cancel</Link>
                                </Button>
                                <Button
                                    type="submit"
                                    disabled={processing || noVets || !data.owner_id || !data.pet_id}
                                >
                                    {processing ? 'Saving…' : 'Record visit'}
                                </Button>
                            </div>

                            {noVets && (
                                <p className="text-destructive text-sm">
                                    At least one veterinarian must be registered before recording a visit.
                                </p>
                            )}
                        </form>
                    </CardContent>
                </Card>
            </div>
        </AdminLayout>
    );
}
