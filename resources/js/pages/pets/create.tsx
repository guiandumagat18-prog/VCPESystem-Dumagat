import InputError from '@/components/input-error';
import { Button } from '@/components/ui/button';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import ClinicLayout from '@/layouts/clinic-layout';
import { type SharedData } from '@/types';
import { Head, Link, useForm, usePage } from '@inertiajs/react';
import { ArrowLeft, PawPrint } from 'lucide-react';
import { type FormEventHandler } from 'react';

interface PetOwner {
    id: number;
    name: string;
}

export default function CreatePet({ owners }: { owners: PetOwner[] }) {
    const { isAdmin } = usePage<SharedData>().props;
    const { data, setData, post, processing, errors } = useForm({
        owner_id: '',
        name: '',
        species: '',
        breed: '',
    });

    const submit: FormEventHandler = (event) => {
        event.preventDefault();
        post(route('pets.store'));
    };

    return (
        <ClinicLayout>
            <Head title="Add a pet" />
            <div className="mx-auto max-w-2xl space-y-6">
                <Button variant="ghost" size="sm" asChild>
                    <Link href={route('pets.index')}>
                        <ArrowLeft aria-hidden="true" />
                        Back to pets
                    </Link>
                </Button>

                <Card>
                    <CardHeader>
                        <div className="bg-muted mb-2 flex size-10 items-center justify-center rounded-lg">
                            <PawPrint className="size-5" aria-hidden="true" />
                        </div>
                        <CardTitle>Add a pet</CardTitle>
                        <CardDescription>Register a pet to your account.</CardDescription>
                    </CardHeader>
                    <CardContent>
                        <form onSubmit={submit} className="space-y-5">
                            {isAdmin && (
                                <div className="grid gap-2">
                                    <Label htmlFor="owner_id">Pet owner</Label>
                                    <select
                                        id="owner_id"
                                        className="border-input bg-background flex h-10 w-full rounded-md border px-3 py-2 text-sm"
                                        value={data.owner_id}
                                        onChange={(event) => setData('owner_id', event.target.value)}
                                        aria-invalid={Boolean(errors.owner_id)}
                                        required
                                    >
                                        <option value="" disabled>
                                            Select an owner
                                        </option>
                                        {owners.map((owner) => (
                                            <option key={owner.id} value={owner.id}>
                                                {owner.name}
                                            </option>
                                        ))}
                                    </select>
                                    <InputError message={errors.owner_id} />
                                </div>
                            )}

                            <div className="grid gap-2">
                                <Label htmlFor="name">Pet name</Label>
                                <Input
                                    id="name"
                                    value={data.name}
                                    onChange={(event) => setData('name', event.target.value)}
                                    placeholder="e.g. Mochi"
                                    autoComplete="off"
                                    aria-invalid={Boolean(errors.name)}
                                    required
                                />
                                <InputError message={errors.name} />
                            </div>

                            <div className="grid gap-2">
                                <Label htmlFor="species">Species</Label>
                                <Input
                                    id="species"
                                    value={data.species}
                                    onChange={(event) => setData('species', event.target.value)}
                                    placeholder="e.g. Dog"
                                    aria-invalid={Boolean(errors.species)}
                                    required
                                />
                                <InputError message={errors.species} />
                            </div>

                            <div className="grid gap-2">
                                <Label htmlFor="breed">Breed</Label>
                                <Input
                                    id="breed"
                                    value={data.breed}
                                    onChange={(event) => setData('breed', event.target.value)}
                                    placeholder="e.g. Shih Tzu"
                                    aria-invalid={Boolean(errors.breed)}
                                />
                                <InputError message={errors.breed} />
                            </div>

                            <div className="flex justify-end gap-3 border-t pt-5">
                                <Button type="button" variant="outline" asChild>
                                    <Link href={route('pets.index')}>Cancel</Link>
                                </Button>
                                <Button type="submit" disabled={processing}>
                                    {processing ? 'Saving…' : 'Create pet'}
                                </Button>
                            </div>
                        </form>
                    </CardContent>
                </Card>
            </div>
        </ClinicLayout>
    );
}
