import { type SharedData } from '@/types';
import { Head, Link, usePage } from '@inertiajs/react';
import {
    Activity,
    CalendarCheck,
    Heart,
    MapPin,
    PawPrint,
    Phone,
    Shield,
    Stethoscope,
    Syringe,
} from 'lucide-react';

// ---------------------------------------------------------------------------
// TypeScript interfaces
// ---------------------------------------------------------------------------

interface Props {
    canLogin: boolean;
    canRegister: boolean;
}

// ---------------------------------------------------------------------------
// Data — services & stats (static)
// ---------------------------------------------------------------------------

const SERVICES = [
    {
        icon: Stethoscope,
        title: 'Routine Checkups',
        description:
            'Comprehensive nose-to-tail wellness exams to catch health issues early and keep your pet in peak condition year-round.',
    },
    {
        icon: Syringe,
        title: 'Vaccinations',
        description:
            'Personalised vaccination schedules for dogs, cats, and exotic pets — protecting them from common and life-threatening diseases.',
    },
    {
        icon: Activity,
        title: 'Emergency Care',
        description:
            'Rapid-response care when every minute counts. Our team is equipped to handle critical cases with urgency and compassion.',
    },
] as const;

const STATS = [
    { value: '10+', label: 'Years serving the community' },
    { value: '5,000+', label: 'Happy patients treated' },
    { value: '3', label: 'Licensed veterinarians' },
    { value: '24 / 7', label: 'Emergency support' },
] as const;

// ---------------------------------------------------------------------------
// Sub-components
// ---------------------------------------------------------------------------

function Navbar({ isLoggedIn }: { isLoggedIn: boolean }) {
    return (
        <header className="bg-background/80 fixed top-0 right-0 left-0 z-50 border-b backdrop-blur-md">
            <div className="mx-auto flex h-16 max-w-6xl items-center justify-between px-4 sm:px-6">
                {/* Brand */}
                <Link href={route('home')} className="flex items-center gap-2 font-semibold tracking-tight">
                    <div className="bg-primary text-primary-foreground flex size-8 items-center justify-center rounded-lg">
                        <PawPrint className="size-4" aria-hidden="true" />
                    </div>
                    <span className="text-lg">VetCare Clinic</span>
                </Link>

                {/* Nav links */}
                <nav className="hidden items-center gap-6 text-sm font-medium sm:flex">
                    <a href="#about" className="text-muted-foreground hover:text-foreground transition-colors">
                        About
                    </a>
                    <a href="#services" className="text-muted-foreground hover:text-foreground transition-colors">
                        Services
                    </a>
                    <a href="#contact" className="text-muted-foreground hover:text-foreground transition-colors">
                        Contact
                    </a>
                </nav>

                {/* Auth buttons */}
                <div className="flex items-center gap-2">
                    {isLoggedIn ? (
                        <Link
                            href={route('dashboard')}
                            className="bg-primary text-primary-foreground hover:bg-primary/90 inline-flex items-center gap-2 rounded-lg px-4 py-2 text-sm font-medium transition-colors"
                        >
                            <PawPrint className="size-4" aria-hidden="true" />
                            Go to Dashboard
                        </Link>
                    ) : (
                        <>
                            <Link
                                href={route('login')}
                                className="text-muted-foreground hover:text-foreground rounded-lg px-4 py-2 text-sm font-medium transition-colors"
                            >
                                Log in
                            </Link>
                            <Link
                                href={route('register')}
                                className="bg-primary text-primary-foreground hover:bg-primary/90 rounded-lg px-4 py-2 text-sm font-medium transition-colors"
                            >
                                Register
                            </Link>
                        </>
                    )}
                </div>
            </div>
        </header>
    );
}

// ---------------------------------------------------------------------------
// Main component
// ---------------------------------------------------------------------------

export default function Home({ canLogin, canRegister }: Props) {
    const { auth } = usePage<SharedData>().props;
    const isLoggedIn = Boolean(auth?.user);

    return (
        <>
            <Head title="Welcome — VetCare Clinic" />

            <div className="bg-background text-foreground min-h-screen">
                <Navbar isLoggedIn={isLoggedIn} />

                {/* ── Hero ── */}
                <section className="relative overflow-hidden pt-32 pb-20 sm:pt-40 sm:pb-28">
                    {/* Decorative background blobs */}
                    <div
                        aria-hidden="true"
                        className="bg-primary/10 absolute -top-32 -left-32 h-96 w-96 rounded-full blur-3xl"
                    />
                    <div
                        aria-hidden="true"
                        className="bg-primary/5 absolute -right-32 -bottom-16 h-80 w-80 rounded-full blur-3xl"
                    />

                    <div className="relative mx-auto max-w-6xl px-4 text-center sm:px-6">
                        {/* Badge */}
                        <span className="bg-primary/10 text-primary mb-6 inline-flex items-center gap-1.5 rounded-full px-3 py-1 text-sm font-medium">
                            <Heart className="size-3.5" aria-hidden="true" />
                            Compassionate veterinary care since 2014
                        </span>

                        <h1 className="mb-6 text-4xl font-bold tracking-tight sm:text-5xl lg:text-6xl">
                            Compassionate Care for
                            <br />
                            <span className="text-primary">Your Furry Friends</span>
                        </h1>

                        <p className="text-muted-foreground mx-auto mb-10 max-w-2xl text-lg leading-relaxed sm:text-xl">
                            We treat every patient like our own. From routine checkups to emergency care,
                            our experienced team is here to keep your pets healthy and happy.
                        </p>

                        <div className="flex flex-col items-center justify-center gap-4 sm:flex-row">
                            {isLoggedIn ? (
                                <Link
                                    href={route('dashboard')}
                                    className="bg-primary text-primary-foreground hover:bg-primary/90 inline-flex items-center gap-2 rounded-xl px-8 py-3.5 text-base font-semibold shadow-lg transition-all hover:shadow-xl"
                                >
                                    <CalendarCheck className="size-5" aria-hidden="true" />
                                    Go to My Dashboard
                                </Link>
                            ) : (
                                <>
                                    <Link
                                        href={route('login')}
                                        className="bg-primary text-primary-foreground hover:bg-primary/90 inline-flex items-center gap-2 rounded-xl px-8 py-3.5 text-base font-semibold shadow-lg transition-all hover:shadow-xl"
                                    >
                                        <CalendarCheck className="size-5" aria-hidden="true" />
                                        Login to Portal
                                    </Link>
                                    {canRegister && (
                                        <Link
                                            href={route('register')}
                                            className="border-input bg-background hover:bg-muted inline-flex items-center gap-2 rounded-xl border px-8 py-3.5 text-base font-semibold transition-all"
                                        >
                                            Create an Account
                                        </Link>
                                    )}
                                </>
                            )}
                        </div>

                        {/* Quick trust indicators */}
                        <div className="mt-12 grid grid-cols-2 gap-4 sm:grid-cols-4">
                            {STATS.map(({ value, label }) => (
                                <div key={label} className="border-border rounded-xl border bg-card p-4 shadow-sm">
                                    <div className="text-primary text-2xl font-bold">{value}</div>
                                    <div className="text-muted-foreground mt-0.5 text-xs">{label}</div>
                                </div>
                            ))}
                        </div>
                    </div>
                </section>

                {/* ── About Us ── */}
                <section id="about" className="bg-muted/30 py-20 sm:py-28">
                    <div className="mx-auto max-w-6xl px-4 sm:px-6">
                        <div className="grid items-center gap-12 lg:grid-cols-2">
                            {/* Text */}
                            <div className="space-y-6">
                                <div className="inline-flex items-center gap-2 rounded-full bg-primary/10 px-3 py-1 text-sm font-medium text-primary">
                                    <Shield className="size-3.5" aria-hidden="true" />
                                    About VetCare Clinic
                                </div>
                                <h2 className="text-3xl font-bold tracking-tight sm:text-4xl">
                                    Serving the community
                                    <br />
                                    <span className="text-primary">for over 10 years</span>
                                </h2>
                                <p className="text-muted-foreground text-lg leading-relaxed">
                                    Founded in 2014, VetCare Clinic started with a simple mission: to provide
                                    affordable, high-quality veterinary care to every pet in the community —
                                    regardless of size, species, or background.
                                </p>
                                <p className="text-muted-foreground leading-relaxed">
                                    Our team of licensed veterinarians and caring support staff bring decades
                                    of combined experience, the latest diagnostic equipment, and genuine
                                    compassion to every appointment. We believe the bond between people and
                                    their pets is extraordinary — and it's our privilege to help protect it.
                                </p>
                                <div className="grid grid-cols-2 gap-4 pt-2">
                                    {[
                                        { icon: Stethoscope, text: 'State-of-the-art diagnostics' },
                                        { icon: Heart, text: 'Fear-free handling techniques' },
                                        { icon: Shield, text: 'Fully licensed & insured' },
                                        { icon: CalendarCheck, text: 'Easy online scheduling' },
                                    ].map(({ icon: Icon, text }) => (
                                        <div key={text} className="flex items-center gap-2 text-sm">
                                            <div className="bg-primary/10 flex size-7 shrink-0 items-center justify-center rounded-lg">
                                                <Icon className="text-primary size-3.5" aria-hidden="true" />
                                            </div>
                                            <span className="text-muted-foreground">{text}</span>
                                        </div>
                                    ))}
                                </div>
                            </div>

                            {/* Illustration / placeholder visual */}
                            <div className="relative">
                                <div className="bg-primary/5 border-primary/10 relative overflow-hidden rounded-2xl border p-8 shadow-xl">
                                    {/* Decorative paw prints */}
                                    <div aria-hidden="true" className="absolute top-4 right-4 opacity-10">
                                        <PawPrint className="text-primary size-24" />
                                    </div>
                                    <div aria-hidden="true" className="absolute bottom-4 left-4 opacity-5">
                                        <PawPrint className="text-primary size-32" />
                                    </div>

                                    <div className="relative space-y-6">
                                        <div className="bg-primary/10 flex size-16 items-center justify-center rounded-2xl">
                                            <PawPrint className="text-primary size-8" aria-hidden="true" />
                                        </div>
                                        <blockquote className="text-foreground text-xl font-medium leading-relaxed italic">
                                            "We don't just treat animals — we care for family members."
                                        </blockquote>
                                        <div className="border-primary/20 border-t pt-4">
                                            <div className="font-semibold">Dr. Maria Santos, DVM</div>
                                            <div className="text-muted-foreground text-sm">
                                                Founder & Chief Veterinarian, VetCare Clinic
                                            </div>
                                        </div>

                                        {/* Mini stats */}
                                        <div className="grid grid-cols-3 gap-3 pt-2">
                                            {[
                                                { n: '98%', l: 'Client satisfaction' },
                                                { n: '50+', l: 'Species treated' },
                                                { n: '10K+', l: 'Visits recorded' },
                                            ].map(({ n, l }) => (
                                                <div
                                                    key={l}
                                                    className="bg-background/60 rounded-xl p-3 text-center shadow-sm"
                                                >
                                                    <div className="text-primary font-bold">{n}</div>
                                                    <div className="text-muted-foreground mt-0.5 text-xs">{l}</div>
                                                </div>
                                            ))}
                                        </div>
                                    </div>
                                </div>
                            </div>
                        </div>
                    </div>
                </section>

                {/* ── Services ── */}
                <section id="services" className="py-20 sm:py-28">
                    <div className="mx-auto max-w-6xl px-4 sm:px-6">
                        <div className="mb-12 text-center">
                            <div className="mb-3 inline-flex items-center gap-2 rounded-full bg-primary/10 px-3 py-1 text-sm font-medium text-primary">
                                <Stethoscope className="size-3.5" aria-hidden="true" />
                                What we offer
                            </div>
                            <h2 className="mb-4 text-3xl font-bold tracking-tight sm:text-4xl">
                                Our Services
                            </h2>
                            <p className="text-muted-foreground mx-auto max-w-xl text-lg">
                                Everything your pet needs under one roof — delivered by a team that
                                genuinely cares.
                            </p>
                        </div>

                        <div className="grid gap-6 sm:grid-cols-3">
                            {SERVICES.map(({ icon: Icon, title, description }) => (
                                <div
                                    key={title}
                                    className="group border-border hover:border-primary/30 hover:bg-primary/5 rounded-2xl border bg-card p-6 shadow-sm transition-all hover:shadow-md"
                                >
                                    <div className="bg-primary/10 group-hover:bg-primary/15 mb-4 flex size-12 items-center justify-center rounded-xl transition-colors">
                                        <Icon className="text-primary size-6" aria-hidden="true" />
                                    </div>
                                    <h3 className="mb-2 text-lg font-semibold">{title}</h3>
                                    <p className="text-muted-foreground leading-relaxed">{description}</p>
                                </div>
                            ))}
                        </div>

                        {/* CTA banner */}
                        <div className="bg-primary mt-12 rounded-2xl px-8 py-10 text-center shadow-lg">
                            <h3 className="text-primary-foreground mb-2 text-2xl font-bold">
                                Ready to book an appointment?
                            </h3>
                            <p className="text-primary-foreground/80 mb-6">
                                Create a free account to access your pet's health records and schedule visits
                                online.
                            </p>
                            <div className="flex flex-col items-center justify-center gap-3 sm:flex-row">
                                {isLoggedIn ? (
                                    <Link
                                        href={route('dashboard')}
                                        className="bg-background text-foreground hover:bg-muted inline-flex items-center gap-2 rounded-xl px-6 py-3 font-semibold transition-colors"
                                    >
                                        <CalendarCheck className="size-4" aria-hidden="true" />
                                        Open Dashboard
                                    </Link>
                                ) : (
                                    <>
                                        {canRegister && (
                                            <Link
                                                href={route('register')}
                                                className="bg-background text-foreground hover:bg-muted inline-flex items-center gap-2 rounded-xl px-6 py-3 font-semibold transition-colors"
                                            >
                                                Get Started — It's Free
                                            </Link>
                                        )}
                                        {canLogin && (
                                            <Link
                                                href={route('login')}
                                                className="text-primary-foreground/80 hover:text-primary-foreground inline-flex items-center gap-1 text-sm transition-colors"
                                            >
                                                Already have an account? Log in →
                                            </Link>
                                        )}
                                    </>
                                )}
                            </div>
                        </div>
                    </div>
                </section>

                {/* ── Footer ── */}
                <footer id="contact" className="border-t bg-card">
                    <div className="mx-auto max-w-6xl px-4 py-12 sm:px-6">
                        <div className="grid gap-8 sm:grid-cols-3">
                            {/* Brand */}
                            <div className="space-y-3">
                                <div className="flex items-center gap-2 font-semibold">
                                    <div className="bg-primary text-primary-foreground flex size-7 items-center justify-center rounded-lg">
                                        <PawPrint className="size-3.5" aria-hidden="true" />
                                    </div>
                                    VetCare Clinic
                                </div>
                                <p className="text-muted-foreground text-sm leading-relaxed">
                                    Dedicated to the health and happiness of your beloved pets since 2014.
                                </p>
                            </div>

                            {/* Quick links */}
                            <div className="space-y-3">
                                <h4 className="font-semibold">Quick Links</h4>
                                <ul className="text-muted-foreground space-y-2 text-sm">
                                    <li>
                                        <a href="#about" className="hover:text-foreground transition-colors">
                                            About Us
                                        </a>
                                    </li>
                                    <li>
                                        <a href="#services" className="hover:text-foreground transition-colors">
                                            Services
                                        </a>
                                    </li>
                                    <li>
                                        <Link href={route('login')} className="hover:text-foreground transition-colors">
                                            Owner Portal
                                        </Link>
                                    </li>
                                    {canRegister && (
                                        <li>
                                            <Link
                                                href={route('register')}
                                                className="hover:text-foreground transition-colors"
                                            >
                                                Create Account
                                            </Link>
                                        </li>
                                    )}
                                </ul>
                            </div>

                            {/* Contact */}
                            <div className="space-y-3">
                                <h4 className="font-semibold">Contact Us</h4>
                                <ul className="text-muted-foreground space-y-2 text-sm">
                                    <li className="flex items-start gap-2">
                                        <MapPin className="mt-0.5 size-4 shrink-0" aria-hidden="true" />
                                        <span>123 Mabini Street, Brgy. San Antonio,<br />Quezon City, Philippines</span>
                                    </li>
                                    <li className="flex items-center gap-2">
                                        <Phone className="size-4 shrink-0" aria-hidden="true" />
                                        <span>(02) 8-123-4567</span>
                                    </li>
                                    <li className="flex items-center gap-2">
                                        <Heart className="size-4 shrink-0" aria-hidden="true" />
                                        <span>hello@vetcareclinic.ph</span>
                                    </li>
                                </ul>
                            </div>
                        </div>

                        <div className="border-border mt-10 flex flex-col items-center justify-between gap-3 border-t pt-6 text-center sm:flex-row">
                            <p className="text-muted-foreground text-sm">
                                © {new Date().getFullYear()} VetCare Clinic. All rights reserved.
                            </p>
                            <p className="text-muted-foreground text-xs">
                                Built with ❤️ for every pet owner.
                            </p>
                        </div>
                    </div>
                </footer>
            </div>
        </>
    );
}
