
"use client";

import { useEffect, useMemo, useState } from "react";
import Link from "next/link";
import {
    CalendarDays,
    Clock3,
    CheckCircle2,
    IndianRupee,
    ArrowUpRight,
    ArrowRight,
    CalendarCheck,
    Users,
    TrendingUp,
    Sparkles,
    CircleAlert,
} from "lucide-react";
import { motion } from "motion/react";
import {
    getPortalSession,
    subscribeToPortalAuth,
    type PortalSession,
} from "@/lib/portal-auth";
import {
    getAppointments,
    subscribeToAppointments,
    type Appointment,
} from "@/lib/appointments";
import {
    getPayments,
    subscribeToPayments,
} from "@/lib/payments";

const currency = (amount: number) =>
    new Intl.NumberFormat("en-IN", {
        style: "currency",
        currency: "INR",
        maximumFractionDigits: 0,
    }).format(amount);

const dateLabel = (date: string) => {
    if (!date) return "Date not set";

    return new Date(`${date}T00:00:00`).toLocaleDateString("en-IN", {
        day: "numeric",
        month: "short",
        year: "numeric",
    });
};

const timeLabel = (time: string) => time || "Time not set";

const statusStyles: Record<string, string> = {
    Pending: "bg-amber-500/10 text-amber-500 border-amber-500/20",
    Confirmed: "bg-blue-500/10 text-blue-500 border-blue-500/20",
    "In Progress": "bg-purple-500/10 text-purple-500 border-purple-500/20",
    Completed: "bg-emerald-500/10 text-emerald-500 border-emerald-500/20",
    Cancelled: "bg-red-500/10 text-red-500 border-red-500/20",
    Rejected: "bg-red-500/10 text-red-500 border-red-500/20",
};

export default function StaffOverviewPage() {
    const [session, setSession] = useState<PortalSession | null>(null);
    const [appointments, setAppointments] = useState<Appointment[]>([]);
    const [paymentRefresh, setPaymentRefresh] = useState(0);
    const [loading, setLoading] = useState(true);

    useEffect(() => {
        const syncSession = () => {
            setSession(getPortalSession());
        };

        syncSession();

        const unsubscribe = subscribeToPortalAuth(syncSession);

        return unsubscribe;
    }, []);

    useEffect(() => {
        const refresh = () => {
            setAppointments(getAppointments());
            setPaymentRefresh((value) => value + 1);
            setLoading(false);
        };

        refresh();

        const unsubscribe = subscribeToAppointments(refresh);

        return unsubscribe;
    }, []);

    useEffect(() => {
        const refreshPayments = () => {
            setPaymentRefresh((value) => value + 1);
        };

        window.addEventListener("nailed-it-payments-change", refreshPayments);
        window.addEventListener("storage", refreshPayments);

        return () => {
            window.removeEventListener(
                "nailed-it-payments-change",
                refreshPayments
            );
            window.removeEventListener("storage", refreshPayments);
        };
    }, []);

    const staffAppointments = useMemo(() => {
        if (!session?.staffId) return [];

        return appointments.filter(
            (appointment) =>
                appointment.assignedStaff?.id === session.staffId
        );
    }, [appointments, session]);

    const stats = useMemo(() => {
        const today = new Date();
        const todayString = [
            today.getFullYear(),
            String(today.getMonth() + 1).padStart(2, "0"),
            String(today.getDate()).padStart(2, "0"),
        ].join("-");

        const activeStatuses = ["Pending", "Confirmed", "In Progress"];

        const todayAppointments = staffAppointments.filter(
            (item) => item.date === todayString &&
                !["Cancelled", "Rejected"].includes(item.status)
        );

        const upcoming = staffAppointments.filter(
            (item) =>
                item.date >= todayString &&
                activeStatuses.includes(item.status)
        );

        const completed = staffAppointments.filter(
            (item) => item.status === "Completed"
        );

        const payments = getPayments().filter(
            (payment) =>
                payment.status === "Paid" &&
                staffAppointments.some(
                    (appointment) => appointment.id === payment.appointmentId
                )
        );

        const earnings = payments.reduce(
            (total, payment) => total + Number(payment.amount || 0),
            0
        );

        return {
            today: todayAppointments.length,
            upcoming: upcoming.length,
            completed: completed.length,
            earnings,
            pending: staffAppointments.filter(
                (item) => item.status === "Pending"
            ).length,
        };
    }, [staffAppointments, paymentRefresh]);

    const recentAppointments = useMemo(() => {
        return [...staffAppointments]
            .sort((a, b) => {
                const dateA = `${a.date} ${a.time}`;
                const dateB = `${b.date} ${b.time}`;
                return dateB.localeCompare(dateA);
            })
            .slice(0, 5);
    }, [staffAppointments]);

    const firstName = session?.name?.split(" ")[0] || "Staff";

    if (loading) {
        return (
            <div className="flex min-h-[60vh] items-center justify-center">
                <div className="h-9 w-9 animate-spin rounded-full border-2 border-[#C6A56B]/20 border-t-[#C6A56B]" />
            </div>
        );
    }

    if (!session || session.role !== "Staff") {
        return (
            <div className="flex min-h-[60vh] items-center justify-center">
                <div className="text-center">
                    <CircleAlert className="mx-auto mb-3 text-[#C6A56B]" size={32} />
                    <p className="text-[var(--foreground)]">
                        Staff session nahi mili. Please login again.
                    </p>
                    <Link
                        href="/portal-login"
                        className="mt-4 inline-flex rounded-xl bg-[#C6A56B] px-5 py-2.5 text-sm font-semibold text-[#111]"
                    >
                        Login
                    </Link>
                </div>
            </div>
        );
    }

    const statCards = [
        {
            label: "Today's Appointments",
            value: stats.today,
            icon: CalendarDays,
            color: "text-blue-400",
            bg: "bg-blue-500/10",
            note: "Scheduled for today",
        },
        {
            label: "Upcoming Appointments",
            value: stats.upcoming,
            icon: Clock3,
            color: "text-amber-500",
            bg: "bg-amber-500/10",
            note: "Active bookings",
        },
        {
            label: "Completed Services",
            value: stats.completed,
            icon: CheckCircle2,
            color: "text-emerald-500",
            bg: "bg-emerald-500/10",
            note: "All-time completed",
        },
        {
            label: "Recorded Earnings",
            value: currency(stats.earnings),
            icon: IndianRupee,
            color: "text-[#C6A56B]",
            bg: "bg-[#C6A56B]/10",
            note: "From recorded paid payments",
        },
    ];

    return (
        <div className="space-y-7 pb-8">
            {/* Welcome */}
            <motion.section
                initial={{ opacity: 0, y: 15 }}
                animate={{ opacity: 1, y: 0 }}
                className="relative overflow-hidden rounded-3xl border border-[#C6A56B]/20 bg-gradient-to-br from-[#24201A] via-[#1D1B19] to-[#171717] p-6 sm:p-8"
            >
                <div className="pointer-events-none absolute -right-16 -top-24 h-64 w-64 rounded-full bg-[#C6A56B]/10 blur-3xl" />
                <div className="pointer-events-none absolute -bottom-24 right-1/3 h-48 w-48 rounded-full bg-[#D9A7A7]/10 blur-3xl" />

                <div className="relative flex flex-col justify-between gap-6 sm:flex-row sm:items-center">
                    <div>
                        <div className="mb-3 inline-flex items-center gap-2 rounded-full border border-[#C6A56B]/25 bg-[#C6A56B]/10 px-3 py-1.5 text-[11px] font-medium tracking-wide text-[#D9B77C]">
                            <Sparkles size={13} />
                            STAFF WORKSPACE
                        </div>

                        <h1 className="text-2xl font-semibold tracking-tight text-[#F5EFE7] sm:text-3xl">
                            Welcome back, {firstName}!
                        </h1>

                        <p className="mt-2 max-w-xl text-sm leading-6 text-white/55">
                            Here's your studio activity at a glance. Stay
                            organised and make every client experience special.
                        </p>

                        <div className="mt-5 flex flex-wrap items-center gap-3 text-xs text-white/55">
                            <span className="inline-flex items-center gap-1.5">
                                <CalendarCheck size={14} className="text-[#C6A56B]" />
                                {new Date().toLocaleDateString("en-IN", {
                                    weekday: "long",
                                    day: "numeric",
                                    month: "long",
                                    year: "numeric",
                                })}
                            </span>
                            <span className="hidden h-1 w-1 rounded-full bg-white/30 sm:block" />
                            <span className="inline-flex items-center gap-1.5">
                                <Users size={14} className="text-[#C6A56B]" />
                                {session.email}
                            </span>
                        </div>
                    </div>

                    <Link
                        href="/staff/appointments"
                        className="inline-flex shrink-0 items-center justify-center gap-2 rounded-xl bg-[#C6A56B] px-5 py-3 text-sm font-semibold text-[#171411] transition hover:bg-[#D9B77C]"
                    >
                        View Appointments
                        <ArrowUpRight size={16} />
                    </Link>
                </div>
            </motion.section>

            {/* Stats */}
            <section>
                <div className="mb-4 flex items-center justify-between">
                    <div>
                        <h2 className="text-lg font-semibold text-[var(--foreground)]">
                            Your Overview
                        </h2>
                        <p className="mt-1 text-xs text-[var(--muted)]">
                            Your assigned work and recorded activity
                        </p>
                    </div>
                    <TrendingUp size={19} className="text-[#C6A56B]" />
                </div>

                <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 xl:grid-cols-4">
                    {statCards.map((stat, index) => {
                        const Icon = stat.icon;

                        return (
                            <motion.div
                                key={stat.label}
                                initial={{ opacity: 0, y: 15 }}
                                animate={{ opacity: 1, y: 0 }}
                                transition={{ delay: index * 0.07 }}
                                className="rounded-2xl border border-[var(--border)] bg-[var(--surface)] p-5 transition hover:-translate-y-1 hover:border-[#C6A56B]/40"
                            >
                                <div className="flex items-start justify-between">
                                    <div>
                                        <p className="text-xs font-medium text-[var(--muted)]">
                                            {stat.label}
                                        </p>
                                        <h3 className="mt-3 text-2xl font-semibold tracking-tight text-[var(--foreground)]">
                                            {stat.value}
                                        </h3>
                                    </div>
                                    <div className={`flex h-11 w-11 items-center justify-center rounded-xl ${stat.bg} ${stat.color}`}>
                                        <Icon size={20} />
                                    </div>
                                </div>
                                <p className="mt-3 text-[11px] text-[var(--muted)]">
                                    {stat.note}
                                </p>
                            </motion.div>
                        );
                    })}
                </div>
            </section>

            {/* Pending reminder */}
            {stats.pending > 0 && (
                <div className="flex flex-col justify-between gap-3 rounded-2xl border border-amber-500/20 bg-amber-500/[0.06] p-4 sm:flex-row sm:items-center">
                    <div className="flex items-center gap-3">
                        <div className="flex h-10 w-10 shrink-0 items-center justify-center rounded-xl bg-amber-500/10 text-amber-500">
                            <Clock3 size={19} />
                        </div>
                        <div>
                            <p className="text-sm font-semibold text-[var(--foreground)]">
                                {stats.pending} appointment{stats.pending > 1 ? "s" : ""} awaiting confirmation
                            </p>
                            <p className="mt-1 text-xs text-[var(--muted)]">
                                Review your assigned pending appointments.
                            </p>
                        </div>
                    </div>
                    <Link
                        href="/staff/appointments"
                        className="inline-flex items-center gap-1 text-xs font-semibold text-amber-500"
                    >
                        Review now <ArrowRight size={14} />
                    </Link>
                </div>
            )}

            {/* Recent Appointments */}
            <section className="overflow-hidden rounded-2xl border border-[var(--border)] bg-[var(--surface)]">
                <div className="flex flex-col justify-between gap-3 border-b border-[var(--border)] p-5 sm:flex-row sm:items-center">
                    <div>
                        <h2 className="text-lg font-semibold text-[var(--foreground)]">
                            Recent Appointments
                        </h2>
                        <p className="mt-1 text-xs text-[var(--muted)]">
                            Your latest assigned bookings
                        </p>
                    </div>
                    <Link
                        href="/staff/appointments"
                        className="inline-flex items-center gap-1 text-xs font-semibold text-[#C6A56B] hover:underline"
                    >
                        View all <ArrowUpRight size={14} />
                    </Link>
                </div>

                {recentAppointments.length === 0 ? (
                    <div className="px-5 py-14 text-center">
                        <div className="mx-auto flex h-14 w-14 items-center justify-center rounded-2xl bg-[#C6A56B]/10 text-[#C6A56B]">
                            <CalendarDays size={25} />
                        </div>
                        <h3 className="mt-4 text-sm font-semibold text-[var(--foreground)]">
                            No appointments assigned yet
                        </h3>
                        <p className="mx-auto mt-2 max-w-sm text-xs leading-5 text-[var(--muted)]">
                            When the Admin assigns appointments to you, they
                            will appear here.
                        </p>
                    </div>
                ) : (
                    <div className="divide-y divide-[var(--border)]">
                        {recentAppointments.map((appointment) => (
                            <div
                                key={appointment.id}
                                className="flex flex-col justify-between gap-3 p-5 transition hover:bg-[var(--background)] sm:flex-row sm:items-center"
                            >
                                <div className="flex min-w-0 items-center gap-3">
                                    <div className="flex h-11 w-11 shrink-0 items-center justify-center rounded-xl bg-[#C6A56B]/10 text-sm font-semibold text-[#C6A56B]">
                                        {appointment.name
                                            .split(" ")
                                            .map((part) => part[0])
                                            .slice(0, 2)
                                            .join("")
                                            .toUpperCase()}
                                    </div>

                                    <div className="min-w-0">
                                        <p className="truncate text-sm font-semibold text-[var(--foreground)]">
                                            {appointment.name}
                                        </p>
                                        <p className="mt-1 truncate text-xs text-[var(--muted)]">
                                            {appointment.service}
                                        </p>
                                        <p className="mt-1 text-[11px] text-[var(--muted)]">
                                            {dateLabel(appointment.date)} · {timeLabel(appointment.time)}
                                        </p>
                                    </div>
                                </div>

                                <div className="flex items-center justify-between gap-3 sm:justify-end">
                                    <span
                                        className={`rounded-full border px-3 py-1 text-[10px] font-semibold ${statusStyles[appointment.status] || "border-[var(--border)] text-[var(--muted)]"}`}
                                    >
                                        {appointment.status}
                                    </span>
                                    <Link
                                        href="/staff/appointments"
                                        className="rounded-lg border border-[var(--border)] p-2 text-[var(--muted)] transition hover:border-[#C6A56B] hover:text-[#C6A56B]"
                                        aria-label="View appointments"
                                    >
                                        <ArrowUpRight size={15} />
                                    </Link>
                                </div>
                            </div>
                        ))}
                    </div>
                )}
            </section>

            {/* Quick Links */}
            <section>
                <h2 className="mb-4 text-lg font-semibold text-[var(--foreground)]">
                    Quick Access
                </h2>

                <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 xl:grid-cols-3">
                    {[
                        {
                            title: "My Appointments",
                            description: "View and update your assigned bookings.",
                            href: "/staff/appointments",
                            icon: CalendarDays,
                        },
                        {
                            title: "My Schedule",
                            description: "Check your daily and weekly schedule.",
                            href: "/staff/schedule",
                            icon: CalendarCheck,
                        },
                        {
                            title: "Working Hours",
                            description: "Manage your availability and days off.",
                            href: "/staff/working-hours",
                            icon: Clock3,
                        },
                        {
                            title: "My Earnings",
                            description: "Review your recorded payment history.",
                            href: "/staff/earnings",
                            icon: IndianRupee,
                        },
                        {
                            title: "My Profile",
                            description: "View and update your staff details.",
                            href: "/staff/profile",
                            icon: Users,
                        },
                    ].map((item, index) => {
                        const Icon = item.icon;

                        return (
                            <motion.div
                                key={item.title}
                                initial={{ opacity: 0, y: 10 }}
                                animate={{ opacity: 1, y: 0 }}
                                transition={{ delay: index * 0.05 }}
                            >
                                <Link
                                    href={item.href}
                                    className="group flex h-full items-center gap-4 rounded-2xl border border-[var(--border)] bg-[var(--surface)] p-5 transition hover:-translate-y-1 hover:border-[#C6A56B]/50"
                                >
                                    <div className="flex h-12 w-12 shrink-0 items-center justify-center rounded-xl bg-[#C6A56B]/10 text-[#C6A56B] transition group-hover:bg-[#C6A56B] group-hover:text-[#171411]">
                                        <Icon size={21} />
                                    </div>
                                    <div className="min-w-0 flex-1">
                                        <h3 className="text-sm font-semibold text-[var(--foreground)]">
                                            {item.title}
                                        </h3>
                                        <p className="mt-1 text-xs leading-5 text-[var(--muted)]">
                                            {item.description}
                                        </p>
                                    </div>
                                    <ArrowUpRight
                                        size={16}
                                        className="shrink-0 text-[var(--muted)] transition group-hover:text-[#C6A56B]"
                                    />
                                </Link>
                            </motion.div>
                        );
                    })}
                </div>
            </section>
        </div>
    );
}
