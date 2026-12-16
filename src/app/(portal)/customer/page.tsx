"use client";
import Link from "next/link";
import {
    CalendarDays,
    Clock3,
    CheckCircle2,
    Heart,
    ArrowUpRight,
    Sparkles,
    Plus,
    ChevronRight,
    MapPin,
    LogOut,
} from "lucide-react";
import { useEffect, useState } from "react";
import { useRouter } from "next/navigation";
import toast from "react-hot-toast";
import {
    clearCustomerSession,
    CUSTOMER_AUTH_EVENT,
    CustomerUser,
    getCustomerSession,
} from "@/lib/customer-auth";

const stats = [
    {
        label: "Total Appointments",
        value: "12",
        detail: "All-time bookings",
        icon: CalendarDays,
    },
    {
        label: "Upcoming Visits",
        value: "02",
        detail: "Your next beauty sessions",
        icon: Clock3,
    },
    {
        label: "Completed Visits",
        value: "10",
        detail: "Beautiful moments together",
        icon: CheckCircle2,
    },
    {
        label: "Saved Favourites",
        value: "06",
        detail: "Services in your wishlist",
        icon: Heart,
    },
];

const appointments = [
    {
        id: "NIS-1024",
        service: "Luxury Gel Manicure",
        category: "Nail Care",
        date: "22 December 2026",
        time: "11:30 AM",
        status: "Confirmed",
        price: "₹1,499",
    },
    {
        id: "NIS-1025",
        service: "Signature Spa Pedicure",
        category: "Foot Care",
        date: "28 December 2026",
        time: "02:00 PM",
        status: "Pending",
        price: "₹1,199",
    },
];

const activities = [
    {
        title: "Appointment confirmed",
        description: "Your Luxury Gel Manicure booking is confirmed.",
        time: "Yesterday",
        icon: CheckCircle2,
    },
    {
        title: "New services added",
        description: "Explore the latest beauty treatments.",
        time: "2 days ago",
        icon: Sparkles,
    },
    {
        title: "Wishlist updated",
        description: "You saved a new favourite service.",
        time: "5 days ago",
        icon: Heart,
    },
];

export default function CustomerDashboardPage() {
    const router = useRouter();
    const [user, setUser] = useState<CustomerUser | null>(null);

    useEffect(() => {
        const syncUser = () => setUser(getCustomerSession());

        syncUser();
        window.addEventListener(CUSTOMER_AUTH_EVENT, syncUser);

        return () => {
            window.removeEventListener(CUSTOMER_AUTH_EVENT, syncUser);
        };
    }, []);

    const handleLogout = () => {
        clearCustomerSession();
        toast.success("You have been signed out.");
        router.push("/");
    };

    const firstName = user?.name?.split(" ")[0] || "Customer";

    return (
        <div className="space-y-8">

            {/* Welcome Section */}
            <section className="relative overflow-hidden border border-premium bg-[var(--surface)] p-6 sm:p-9 lg:p-10">
                <div className="pointer-events-none absolute -right-20 -top-28 h-72 w-72 rounded-full bg-[var(--gold)]/10 blur-[90px]" />

                <div className="relative flex flex-col justify-between gap-7 md:flex-row md:items-center">
                    <div className="max-w-xl">
                        <div className="mb-4 inline-flex items-center gap-2 border border-[var(--gold)]/30 bg-[var(--gold)]/10 px-3 py-2 text-[9px] font-semibold tracking-[2px] text-[var(--gold)]">
                            <Sparkles size={13} />
                            YOUR PERSONAL BEAUTY SPACE
                        </div>

                        <h1 className="font-serif text-3xl leading-tight sm:text-4xl lg:text-5xl">
                            Welcome back,{" "}
                            <span className="text-[var(--gold)]">
                                {firstName}!
                            </span>
                        </h1>

                        <button
                            type="button"
                            onClick={handleLogout}
                            className="inline-flex items-center gap-2 border border-red-500/30 px-5 py-3 text-xs text-red-500 transition hover:bg-red-500/10"
                        >
                            <LogOut size={15} />
                            Logout
                        </button>

                        <p className="mt-4 max-w-lg text-sm leading-7 text-[var(--muted)]">
                            Your next little moment of self-care is waiting.
                            Manage your appointments, discover treatments
                            and enjoy your beauty journey with us.
                        </p>

                        <div className="mt-7 flex flex-wrap gap-3">
                            <Link
                                href="/book-appointment"
                                className="premium-button inline-flex items-center gap-2 px-5 py-3 text-xs"
                            >
                                <Plus size={16} />
                                Book an Appointment
                            </Link>

                            <Link
                                href="/services"
                                className="inline-flex items-center gap-2 border border-premium px-5 py-3 text-xs transition-colors hover:border-[var(--gold)] hover:text-[var(--gold)]"
                            >
                                Explore Services
                                <ArrowUpRight size={15} />
                            </Link>
                        </div>
                    </div>

                    <div className="hidden shrink-0 md:block">
                        <div className="flex h-36 w-36 items-center justify-center rounded-full border border-[var(--gold)]/30 bg-[var(--gold)]/5">
                            <div className="flex h-28 w-28 items-center justify-center rounded-full border border-[var(--gold)]/40">
                                <Sparkles
                                    size={48}
                                    strokeWidth={1}
                                    className="text-[var(--gold)]"
                                />
                            </div>
                        </div>
                    </div>
                </div>
            </section>

            {/* Stats */}
            <section className="grid gap-4 sm:grid-cols-2 xl:grid-cols-4">
                {stats.map((stat) => {
                    const Icon = stat.icon;

                    return (
                        <div
                            key={stat.label}
                            className="border border-premium bg-[var(--surface)] p-5 transition-all duration-300 hover:-translate-y-1 hover:border-[var(--gold)]/50"
                        >
                            <div className="flex items-center justify-between">
                                <div className="flex h-11 w-11 items-center justify-center border border-[var(--gold)]/20 bg-[var(--gold)]/10 text-[var(--gold)]">
                                    <Icon size={20} strokeWidth={1.7} />
                                </div>
                                <ArrowUpRight
                                    size={16}
                                    className="text-[var(--muted)]"
                                />
                            </div>

                            <p className="mt-6 font-serif text-3xl">
                                {stat.value}
                            </p>

                            <p className="mt-2 text-xs font-medium">
                                {stat.label}
                            </p>

                            <p className="mt-1 text-[10px] text-[var(--muted)]">
                                {stat.detail}
                            </p>
                        </div>
                    );
                })}
            </section>

            {/* Appointments */}
            <section className="border border-premium bg-[var(--surface)]">
                <div className="flex flex-col justify-between gap-3 border-b border-premium p-5 sm:flex-row sm:items-center sm:px-6">
                    <div>
                        <p className="font-serif text-xl">
                            Upcoming Appointments
                        </p>
                        <p className="mt-1 text-xs text-[var(--muted)]">
                            Your next scheduled beauty sessions
                        </p>
                    </div>

                    <Link
                        href="/customer/appointments"
                        className="inline-flex items-center gap-2 text-xs font-medium text-[var(--gold)] hover:underline"
                    >
                        View All
                        <ArrowUpRight size={14} />
                    </Link>
                </div>

                <div className="divide-y divide-[var(--border)]">
                    {appointments.map((appointment) => (
                        <div
                            key={appointment.id}
                            className="flex flex-col justify-between gap-5 p-5 transition-colors hover:bg-[var(--background)]/50 sm:flex-row sm:items-center sm:px-6"
                        >
                            <div className="flex items-start gap-4">
                                <div className="flex h-12 w-12 shrink-0 items-center justify-center border border-[var(--gold)]/20 bg-[var(--gold)]/10 text-[var(--gold)]">
                                    <Sparkles size={21} />
                                </div>

                                <div>
                                    <p className="text-sm font-semibold">
                                        {appointment.service}
                                    </p>

                                    <p className="mt-1 text-[10px] text-[var(--muted)]">
                                        {appointment.category} · {appointment.id}
                                    </p>

                                    <div className="mt-3 flex flex-wrap items-center gap-3 text-[11px] text-[var(--muted)]">
                                        <span className="inline-flex items-center gap-1.5">
                                            <CalendarDays size={13} />
                                            {appointment.date}
                                        </span>

                                        <span className="inline-flex items-center gap-1.5">
                                            <Clock3 size={13} />
                                            {appointment.time}
                                        </span>
                                    </div>
                                </div>
                            </div>

                            <div className="flex items-center justify-between gap-4 sm:justify-end">
                                <div>
                                    <p className="text-sm font-semibold">
                                        {appointment.price}
                                    </p>
                                    <span
                                        className={`mt-2 inline-flex border px-2.5 py-1 text-[9px] font-medium ${appointment.status === "Confirmed"
                                            ? "border-emerald-500/20 bg-emerald-500/10 text-emerald-500"
                                            : "border-amber-500/20 bg-amber-500/10 text-amber-500"
                                            }`}
                                    >
                                        {appointment.status}
                                    </span>
                                </div>

                                <Link
                                    href="/customer/appointments"
                                    aria-label={`View ${appointment.service}`}
                                    className="flex h-9 w-9 items-center justify-center border border-premium text-[var(--muted)] transition-colors hover:border-[var(--gold)] hover:text-[var(--gold)]"
                                >
                                    <ChevronRight size={17} />
                                </Link>
                            </div>
                        </div>
                    ))}
                </div>
            </section>

            {/* Bottom Sections */}
            <section className="grid gap-5 xl:grid-cols-2">

                {/* Recent Activity */}
                <div className="border border-premium bg-[var(--surface)]">
                    <div className="border-b border-premium p-5 sm:px-6">
                        <p className="font-serif text-xl">
                            Recent Activity
                        </p>
                        <p className="mt-1 text-xs text-[var(--muted)]">
                            A little update from your studio journey
                        </p>
                    </div>

                    <div className="space-y-5 p-5 sm:p-6">
                        {activities.map((activity, index) => {
                            const Icon = activity.icon;

                            return (
                                <div
                                    key={activity.title}
                                    className="flex gap-4"
                                >
                                    <div className="flex h-10 w-10 shrink-0 items-center justify-center border border-[var(--gold)]/20 bg-[var(--gold)]/10 text-[var(--gold)]">
                                        <Icon size={17} />
                                    </div>

                                    <div className="min-w-0 flex-1">
                                        <div className="flex flex-wrap items-center justify-between gap-2">
                                            <p className="text-xs font-semibold">
                                                {activity.title}
                                            </p>
                                            <span className="text-[9px] text-[var(--muted)]">
                                                {activity.time}
                                            </span>
                                        </div>

                                        <p className="mt-1 text-[11px] leading-5 text-[var(--muted)]">
                                            {activity.description}
                                        </p>
                                    </div>
                                </div>
                            );
                        })}
                    </div>
                </div>

                {/* Quick Actions */}
                <div className="border border-premium bg-[var(--surface)]">
                    <div className="border-b border-premium p-5 sm:px-6">
                        <p className="font-serif text-xl">
                            Quick Actions
                        </p>
                        <p className="mt-1 text-xs text-[var(--muted)]">
                            Everything you need, just a click away
                        </p>
                    </div>

                    <div className="grid gap-3 p-5 sm:grid-cols-2 sm:p-6">
                        <Link
                            href="/book-appointment"
                            className="group border border-premium p-5 transition-all hover:border-[var(--gold)]"
                        >
                            <CalendarDays
                                size={22}
                                className="text-[var(--gold)]"
                            />
                            <p className="mt-4 text-sm font-semibold">
                                Book a Visit
                            </p>
                            <p className="mt-1 text-[10px] leading-5 text-[var(--muted)]">
                                Schedule your next treatment.
                            </p>
                            <ArrowUpRight
                                size={15}
                                className="mt-4 text-[var(--muted)] transition-all group-hover:translate-x-1 group-hover:text-[var(--gold)]"
                            />
                        </Link>

                        <Link
                            href="/customer/wishlist"
                            className="group border border-premium p-5 transition-all hover:border-[var(--gold)]"
                        >
                            <Heart
                                size={22}
                                className="text-[var(--gold)]"
                            />
                            <p className="mt-4 text-sm font-semibold">
                                My Wishlist
                            </p>
                            <p className="mt-1 text-[10px] leading-5 text-[var(--muted)]">
                                Revisit your favourite services.
                            </p>
                            <ArrowUpRight
                                size={15}
                                className="mt-4 text-[var(--muted)] transition-all group-hover:translate-x-1 group-hover:text-[var(--gold)]"
                            />
                        </Link>

                        <Link
                            href="/customer/profile"
                            className="group border border-premium p-5 transition-all hover:border-[var(--gold)]"
                        >
                            <MapPin
                                size={22}
                                className="text-[var(--gold)]"
                            />
                            <p className="mt-4 text-sm font-semibold">
                                My Profile
                            </p>
                            <p className="mt-1 text-[10px] leading-5 text-[var(--muted)]">
                                Manage your personal details.
                            </p>
                            <ArrowUpRight
                                size={15}
                                className="mt-4 text-[var(--muted)] transition-all group-hover:translate-x-1 group-hover:text-[var(--gold)]"
                            />
                        </Link>

                        <Link
                            href="/contact"
                            className="group border border-premium p-5 transition-all hover:border-[var(--gold)]"
                        >
                            <Sparkles
                                size={22}
                                className="text-[var(--gold)]"
                            />
                            <p className="mt-4 text-sm font-semibold">
                                Need Assistance?
                            </p>
                            <p className="mt-1 text-[10px] leading-5 text-[var(--muted)]">
                                Get in touch with our studio.
                            </p>
                            <ArrowUpRight
                                size={15}
                                className="mt-4 text-[var(--muted)] transition-all group-hover:translate-x-1 group-hover:text-[var(--gold)]"
                            />
                        </Link>
                    </div>
                </div>
            </section>

            <p className="pb-3 text-center text-[9px] tracking-[1.5px] text-[var(--muted)]">
                NAILED IT BEAUTY STUDIO · CUSTOMER EXPERIENCE PORTAL
            </p>
        </div>
    );
}
