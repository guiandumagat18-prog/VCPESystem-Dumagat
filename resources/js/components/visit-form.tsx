import InputError from '@/components/input-error';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { useForm } from '@inertiajs/react';
import { Plus, Trash2 } from 'lucide-react';
import { type FormEventHandler } from 'react';

export interface VisitPetOption {
    id: number;
    name: string;
    owner: { name: string } | null;
}

export interface VisitVeterinarianOption {
    id: number;
    name: string;
}

export type VisitTreatment = {
    treatment_given: string;
    description: string;
    cost: string;
};

export type VisitFormValues = {
    pet_id: string;
    veterinarian_id: string;
    examination_date: string;
    diagnosis: string;
    procedure_cost: string;
    treatments: VisitTreatment[];
    treatments_submitted: boolean;
};

interface VisitFormProps {
    pets: VisitPetOption[];
    veterinarians: VisitVeterinarianOption[];
    initialValues?: VisitFormValues;
    visitId?: number;
}

const fieldClassName =
    'flex h-10 w-full rounded-md border border-input bg-background px-3 py-2 text-base ring-offset-background focus-visible:outline-hidden focus-visible:ring-2 focus-visible:ring-ring focus-visible:ring-offset-2 disabled:cursor-not-allowed disabled:opacity-50 md:text-sm';

function today(): string {
    const now = new Date();
    const month = String(now.getMonth() + 1).padStart(2, '0');
    const day = String(now.getDate()).padStart(2, '0');
    return `${now.getFullYear()}-${month}-${day}`;
}

export function calculateProcedureCost(treatments: ReadonlyArray<{ cost: string }>): string | null {
    let totalCents = 0;

    for (const treatment of treatments) {
        const input = treatment.cost.trim();
        if (input === '') continue;
        if (!/^(?:\d{1,8}(?:\.\d{0,2})?|\.\d{1,2})$/.test(input)) return null;

        const cost = Number(input);
        if (!Number.isFinite(cost) || cost < 0 || cost > 99_999_999.99) return null;

        totalCents += Math.round(cost * 100);
    }

    return (totalCents / 100).toFixed(2);
}

export function calculateTotalCost(procedureCost: string, treatments: ReadonlyArray<{ cost: string }>): string | null {
    const fee = calculateProcedureCost([{ cost: procedureCost }]);
    const treatmentTotal = calculateProcedureCost(treatments);
    if (fee === null || treatmentTotal === null) return null;

    return ((Math.round(Number(fee) * 100) + Math.round(Number(treatmentTotal) * 100)) / 100).toFixed(2);
}

export function formatProcedureCost(cost: string | null): string {
    if (cost === null) return 'Invalid amount';

    return Number(cost).toLocaleString('en-PH', {
        style: 'currency',
        currency: 'PHP',
        minimumFractionDigits: 2,
        maximumFractionDigits: 2,
    });
}

export default function VisitForm({ pets, veterinarians, initialValues, visitId }: VisitFormProps) {
    const { data, setData, post, put, processing, errors } = useForm<VisitFormValues>(
        initialValues
            ? { ...initialValues }
            : {
                  pet_id: '',
                  veterinarian_id: '',
                  examination_date: today(),
                  diagnosis: '',
                  procedure_cost: '0.00',
                  treatments: [],
                  treatments_submitted: false,
              },
    );
    const errorFor = (field: string) => Object.entries(errors).find(([key]) => key === field)?.[1];
    const treatmentTotal = calculateProcedureCost(data.treatments);
    const totalCost = calculateTotalCost(data.procedure_cost, data.treatments);

    const submit: FormEventHandler = (event) => {
        event.preventDefault();
        if (visitId === undefined) {
            post(route('admin.visits.store'));
            return;
        }

        put(route('admin.visits.update', visitId));
    };

    const setTreatments = (treatments: VisitTreatment[]) => {
        setData((previous) => ({
            ...previous,
            treatments,
            treatments_submitted: true,
        }));
    };

    const updateTreatment = (index: number, field: keyof VisitTreatment, value: string) => {
        setTreatments(data.treatments.map((treatment, treatmentIndex) => (treatmentIndex === index ? { ...treatment, [field]: value } : treatment)));
    };

    return (
        <form onSubmit={submit} className="space-y-5">
            <InputError message={errorFor('general')} />
            <div className="grid gap-5 sm:grid-cols-2">
                <div className="grid gap-2">
                    <Label htmlFor="pet_id">Pet</Label>
                    <select
                        id="pet_id"
                        className={fieldClassName}
                        value={data.pet_id}
                        onChange={(event) => setData('pet_id', event.target.value)}
                        aria-invalid={Boolean(errors.pet_id)}
                        required
                    >
                        <option value="" disabled>
                            Select a pet
                        </option>
                        {pets.map((pet) => (
                            <option key={pet.id} value={pet.id}>
                                {pet.name} — {pet.owner?.name ?? 'Unknown owner'}
                            </option>
                        ))}
                    </select>
                    <InputError message={errors.pet_id} />
                </div>

                <div className="grid gap-2">
                    <Label htmlFor="veterinarian_id">Veterinarian</Label>
                    <select
                        id="veterinarian_id"
                        className={fieldClassName}
                        value={data.veterinarian_id}
                        onChange={(event) => setData('veterinarian_id', event.target.value)}
                        aria-invalid={Boolean(errors.veterinarian_id)}
                        required
                    >
                        <option value="" disabled>
                            Select a veterinarian
                        </option>
                        {veterinarians.map((veterinarian) => (
                            <option key={veterinarian.id} value={veterinarian.id}>
                                {veterinarian.name}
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
                        onChange={(event) => setData('examination_date', event.target.value)}
                        aria-invalid={Boolean(errors.examination_date)}
                        max={today()}
                        required
                    />
                    <InputError message={errors.examination_date} />
                </div>
            </div>

            <div className="grid gap-2">
                <Label htmlFor="diagnosis">Diagnosis</Label>
                <textarea
                    id="diagnosis"
                    className={`${fieldClassName} h-auto min-h-28`}
                    value={data.diagnosis}
                    onChange={(event) => setData('diagnosis', event.target.value)}
                    aria-invalid={Boolean(errors.diagnosis)}
                    required
                    minLength={5}
                />
                <InputError message={errors.diagnosis} />
            </div>

            <div className="grid gap-5 sm:grid-cols-2">
                <div className="grid gap-2">
                    <Label htmlFor="procedure_cost">Procedure cost (examination fee)</Label>
                    <Input
                        id="procedure_cost"
                        type="number"
                        min="0"
                        max="99999999.99"
                        step="0.01"
                        value={data.procedure_cost}
                        onChange={(event) => setData('procedure_cost', event.target.value)}
                        aria-invalid={Boolean(errors.procedure_cost) || calculateProcedureCost([{ cost: data.procedure_cost }]) === null}
                        required
                    />
                    <InputError message={errors.procedure_cost} />
                </div>
                <div className="grid gap-2">
                    <Label htmlFor="total_cost">Total cost</Label>
                    <Input id="total_cost" value={formatProcedureCost(totalCost)} readOnly aria-readonly="true" />
                    <p className="text-muted-foreground text-xs">Examination fee plus all treatment costs.</p>
                    {totalCost === null && (
                        <p className="text-destructive text-xs">Enter valid non-negative costs with no more than two decimal places.</p>
                    )}
                </div>
                <p className="text-muted-foreground text-sm sm:col-span-2">Treatment subtotal: {formatProcedureCost(treatmentTotal)}</p>
            </div>

            <div className="space-y-3 border-t pt-5">
                <div className="flex items-center justify-between gap-3">
                    <div>
                        <h3 className="font-medium">Treatments</h3>
                        <p className="text-muted-foreground text-sm">Optional itemized treatments. Each treatment cost is added to the total.</p>
                    </div>
                    <Button
                        type="button"
                        variant="outline"
                        size="sm"
                        onClick={() => {
                            setTreatments([...data.treatments, { treatment_given: '', description: '', cost: '0.00' }]);
                        }}
                    >
                        <Plus aria-hidden="true" />
                        Add treatment
                    </Button>
                </div>

                {data.treatments.map((treatment, index) => (
                    <div key={index} className="grid gap-3 rounded-lg border p-4 sm:grid-cols-[1fr_1fr_12rem_auto] sm:items-end">
                        <div className="grid gap-2">
                            <Label htmlFor={`treatment-${index}`}>Treatment name</Label>
                            <Input
                                id={`treatment-${index}`}
                                value={treatment.treatment_given}
                                onChange={(event) => updateTreatment(index, 'treatment_given', event.target.value)}
                                aria-invalid={Boolean(errorFor(`treatments.${index}.treatment_given`))}
                                maxLength={255}
                                required
                            />
                            <InputError message={errorFor(`treatments.${index}.treatment_given`)} />
                        </div>
                        <div className="grid gap-2">
                            <Label htmlFor={`treatment-description-${index}`}>Description</Label>
                            <Input
                                id={`treatment-description-${index}`}
                                value={treatment.description}
                                onChange={(event) => updateTreatment(index, 'description', event.target.value)}
                                aria-invalid={Boolean(errorFor(`treatments.${index}.description`))}
                                maxLength={1000}
                            />
                            <InputError message={errorFor(`treatments.${index}.description`)} />
                        </div>
                        <div className="grid gap-2">
                            <Label htmlFor={`treatment-cost-${index}`}>Cost</Label>
                            <Input
                                id={`treatment-cost-${index}`}
                                type="number"
                                min="0"
                                max="99999999.99"
                                step="0.01"
                                value={treatment.cost}
                                onChange={(event) => updateTreatment(index, 'cost', event.target.value)}
                                aria-invalid={Boolean(errorFor(`treatments.${index}.cost`))}
                            />
                            <InputError message={errorFor(`treatments.${index}.cost`)} />
                        </div>
                        <Button
                            type="button"
                            variant="ghost"
                            size="icon"
                            aria-label={`Remove treatment ${index + 1}`}
                            onClick={() => {
                                setTreatments(data.treatments.filter((_, treatmentIndex) => treatmentIndex !== index));
                            }}
                        >
                            <Trash2 aria-hidden="true" />
                        </Button>
                    </div>
                ))}
            </div>

            <div className="flex justify-end gap-3 border-t pt-5">
                <Button type="button" variant="outline" asChild>
                    <a href={route('visits.index')}>Cancel</a>
                </Button>
                <Button type="submit" disabled={processing || pets.length === 0 || veterinarians.length === 0 || totalCost === null}>
                    {processing ? 'Saving…' : visitId === undefined ? 'Record visit' : 'Save changes'}
                </Button>
            </div>
            {(pets.length === 0 || veterinarians.length === 0) && (
                <p className="text-destructive text-sm">
                    {pets.length === 0 ? 'Add a pet before recording a visit. ' : ''}
                    {veterinarians.length === 0 ? 'Add a veterinarian before recording a visit.' : ''}
                </p>
            )}
        </form>
    );
}
