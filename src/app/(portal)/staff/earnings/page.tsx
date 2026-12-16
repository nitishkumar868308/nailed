
"use client";

import { useCallback, useEffect, useMemo, useState } from "react";
import {
    IndianRupee,
    TrendingUp,
    Wallet,
    Clock3,
    Search,
    CalendarDays,
    ArrowUpRight,
    Receipt,
    CircleAlert,
    CreditCard,
    RefreshCw,
    Sparkles,
} from "lucide-react";
import { motion } from "motion/react";
import {
    getPortalSession,
    type PortalSession,
} from "@/lib/portal-auth";
import {
    getAppointments,
    subscribeToAppointments,
} from "@/lib/appointments";
import {
    getPayments,
    subscribeToPayments,
    type SalonPayment,
} from "@/lib/payments";

const currency = (amount: number) =>
    new Intl.NumberFormat("en-IN", {
        style: "currency",
        currency: "INR",
        maximumFractionDigits: 0,
    }).format(amount);

const formatDate = (value: string) => {
    if (!value) return "Date unavailable";

    return new Date(value).toLocaleDateString("en-IN", {
        day: "numeric",
        month: "short",
        year: "numeric",
    });
};

const paymentStyles: Record<string, string> = {
    Paid: "border-emerald-500/20 bg-emerald-500/10 text-emerald-500",
    Pending: "border-amber-500/20 bg-amber-500/10 text-amber-500",
    Failed: "border-red-500/20 bg-red-500/10 text-red-500",
    Refunded: "border-purple-500/20 bg-purple-500/10 text-purple-500",
};

const PAYMENT_EVENT = "nailed-it-payments-change";

export default function StaffEarningsPage() {
    const [session, setSession] = useState<PortalSession | null>(null);
    const [payments, setPayments] = useState<SalonPayment[]>([]);
    const [search, setSearch] = useState("");
    const [statusFilter, setStatusFilter] = useState("All");
    const [period, setPeriod] = useState("All");
    const [loading, setLoading] = useState(true);

    const refresh = useCallback(() => {
        setSession(getPortalSession());
        setPayments(getPayments());
        setLoading(false);
    }, []);

    useEffect(() => {
        refresh();

        const unsubscribePayments = subscribeToPayments(refresh);
        const unsubscribeAppointments = subscribeToAppointments(refresh);

        const authHandler = () => refresh();

        window.addEventListener(
            "nailed-it-portal-auth-change",
            authHandler
        );

        return () => {
            unsubscribePayments();
            unsubscribeAppointments();

            window.removeEventListener(
                "nailed-it-portal-auth-change",
                authHandler
            );
        };
    }, [refresh]);

    const assignedAppointmentIds = useMemo(() => {
        if (!session?.staffId) return new Set<string>();

        return new Set(
            getAppointments()
                .filter(
                    (appointment) =>
                        appointment.assignedStaff?.id === session.staffId
                )
                .map((appointment) => appointment.id)
        );
    }, [session, payments]);

    const staffPayments = useMemo(() => {
        return payments
            .filter((payment) =>
                assignedAppointmentIds.has(payment.appointmentId)
            )
            .sort(
                (a, b) =>
                    new Date(b.createdAt).getTime() -
                    new Date(a.createdAt).getTime()
            );
    }, [payments, assignedAppointmentIds]);

    const stats = useMemo(() => {
        const now = new Date();

        const currentMonth = now.getMonth();
        const currentYear = now.getFullYear();

        const previousMonthDate = new Date(
            currentYear,
            currentMonth - 1,
            1
        );

        const paidPayments = staffPayments.filter(
            (payment) => payment.status === "Paid"
        );

        const currentMonthEarnings = paidPayments
            .filter((payment) => {
                const date = new Date(payment.createdAt);

                return (
                    date.getMonth() === currentMonth &&
                    date.getFullYear() === currentYear
                );
            })
            .reduce((total, payment) => total + Number(payment.amount || 0), 0);

        const previousMonthEarnings = paidPayments
            .filter((payment) => {
                const date = new Date(payment.createdAt);

                return (
                    date.getMonth() === previousMonthDate.getMonth() &&
                    date.getFullYear() === previousMonthDate.getFullYear()
                );
            })
            .reduce((total, payment) => total + Number(payment.amount || 0), 0);

        return {
            total: paidPayments.reduce(
                (total, payment) => total + Number(payment.amount || 0),
                0
            ),
            currentMonth: currentMonthEarnings,
            previousMonth: previousMonthEarnings,
            paidCount: paidPayments.length,
            pending: staffPayments.filter(
                (payment) => payment.status === "Pending"
            ).length,
            refunded: staffPayments.filter(
                (payment) => payment.status === "Refunded"
            ).length,
            failed: staffPayments.filter(
                (payment) => payment.status === "Failed"
            ).length,
        };
    }, [staffPayments]);

    const filteredPayments = useMemo(() => {
        const now = new Date();

        return staffPayments.filter((payment) => {
            const matchesSearch = [
                payment.id,
                payment.appointmentId,
                payment.customerName,
                payment.customerEmail,
                payment.service,
                payment.reference,
                payment.method,
            ].some((value) =>
                value?.toLowerCase().includes(search.toLowerCase())
            );

            const matchesStatus =
                statusFilter === "All" ||
                payment.status === statusFilter;

            const paymentDate = new Date(payment.createdAt);

            let matchesPeriod = true;

            if (period === "This Month") {
                matchesPeriod =
                    paymentDate.getMonth() === now.getMonth() &&
                    paymentDate.getFullYear() === now.getFullYear();
            } else if (period === "Last Month") {
                const previous = new Date(
                    now.getFullYear(),
                    now.getMonth() - 1,
                    1
                );

                matchesPeriod =
                    paymentDate.getMonth() === previous.getMonth() &&
                    paymentDate.getFullYear() === previous.getFullYear();
            }

            return matchesSearch && matchesStatus && matchesPeriod;
        });
    }, [staffPayments, search, statusFilter, period]);

    if (loading) {
        return (
            <div className="flex min-h-[55vh] items-center justify-center">
                <div className="h-9 w-9 animate-spin rounded-full border-2 border-[#C6A56B]/20 border-t-[#C6A56B]" />
            </div>
        );
    }

    if (!session || session.role !== "Staff") {
        return (
            <div className="rounded-2xl border border-[var(--border)] bg-[var(--surface)] p-10 text-center">
                <CircleAlert className="mx-auto text-[#C6A56B]" size={30} />
                <p className="mt-3 text-sm text-[var(--foreground)]">
                    Staff session nahi mili. Please login again.
                </p>
            </div>
        );
    }

    const summaryCards = [
        {
            label: "Total Recorded Earnings",
            value: currency(stats.total),
            note: `${stats.paidCount} paid transactions`,
            icon: Wallet,
            color: "text-[#C6A56B]",
            bg: "bg-[#C6A56B]/10",
        },
        {
            label: "This Month",
            value: currency(stats.currentMonth),
            note: "Paid payments this month",
            icon: TrendingUp,
            color: "text-emerald-500",
            bg: "bg-emerald-500/10",
        },
        {
            label: "Last Month",
            value: currency(stats.previousMonth),
            note: "Previous month's paid payments",
            icon: CalendarDays,
            color: "text-blue-400",
            bg: "bg-blue-500/10",
        },
        {
            label: "Pending Payments",
            value: stats.pending,
            note: `${stats.refunded} refunded · ${stats.failed} failed`,
            icon: Clock3,
            color: "text-amber-500",
            bg: "bg-amber-500/10",
        },
    ];

    return (
        <div className="space-y-6 pb-8">
            {/* Header */}
            <div className="flex flex-col justify-between gap-4 sm:flex-row sm:items-end">
                <div>
                    <div className="mb-2 flex items-center gap-2 text-xs font-semibold tracking-wider text-[#C6A56B]">
                        <IndianRupee size={15} />
                        STAFF WORKSPACE
                    </div>

                    <h1 className="text-2xl font-semibold text-[var(--foreground)] sm:text-3xl">
                        My Earnings
                    </h1>

                    <p className="mt-2 text-sm text-[var(--muted)]">
                        Track payments linked to your assigned appointments.
                    </p>
                </div>

                <button
                    onClick={refresh}
                    className="inline-flex items-center justify-center gap-2 rounded-xl border border-[var(--border)] px-4 py-2.5 text-xs font-semibold text-[var(--foreground)] transition hover:border-[#C6A56B] hover:text-[#C6A56B]"
                >
                    <RefreshCw size={14} />
                    Refresh Records
                </button>
            </div>

            {/* Summary Cards */}
            <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 xl:grid-cols-4">
                {summaryCards.map((card, index) => {
                    const Icon = card.icon;

                    return (
                        <motion.div
                            key={card.label}
                            initial={{ opacity: 0, y: 12 }}
                            animate={{ opacity: 1, y: 0 }}
                            transition={{ delay: index * 0.06 }}
                            className="rounded-2xl border border-[var(--border)] bg-[var(--surface)] p-5 transition hover:-translate-y-1 hover:border-[#C6A56B]/40"
                        >
                            <div className="flex items-center justify-between">
                                <p className="text-xs font-medium text-[var(--muted)]">
                                    {card.label}
                                </p>
                                <div className={`flex h-10 w-10 items-center justify-center rounded-xl ${card.bg} ${card.color}`}>
                                    <Icon size={19} />
                                </div>
                            </div>

                            <h2 className="mt-4 text-2xl font-semibold text-[var(--foreground)]">
                                {card.value}
                            </h2>

                            <p className="mt-2 text-[10px] text-[var(--muted)]">
                                {card.note}
                            </p>
                        </motion.div>
                    );
                })}
            </div>

            {/* Earnings Information */}
            <section className="relative overflow-hidden rounded-2xl border border-[#C6A56B]/20 bg-gradient-to-br from-[#29231A] to-[#171717] p-6 sm:p-7">
                <div className="pointer-events-none absolute -right-12 -top-20 h-56 w-56 rounded-full bg-[#C6A56B]/10 blur-3xl" />

                <div className="relative flex flex-col justify-between gap-5 sm:flex-row sm:items-center">
                    <div>
                        <div className="flex items-center gap-2 text-xs font-medium text-[#D9B77C]">
                            <Sparkles size={14} />
                            YOUR PAYMENT SUMMARY
                        </div>

                        <h2 className="mt-3 text-3xl font-semibold text-[#F5EFE7]">
                            {currency(stats.total)}
                        </h2>

                        <p className="mt-2 max-w-md text-xs leading-5 text-white/50">
                            Total amount from recorded Paid transactions
                            associated with your assigned appointments.
                        </p>
                    </div>

                    <div className="flex items-center gap-3 rounded-xl border border-white/10 bg-white/[0.04] p-4">
                        <div className="flex h-11 w-11 items-center justify-center rounded-xl bg-[#C6A56B]/15 text-[#D9B77C]">
                            <CreditCard size={20} />
                        </div>
                        <div>
                            <p className="text-[10px] text-white/45">
                                Successful payments
                            </p>
                            <p className="mt-1 text-xl font-semibold text-white">
                                {stats.paidCount}
                            </p>
                        </div>
                    </div>
                </div>
            </section>

            {/* Payment History */}
            <section className="overflow-hidden rounded-2xl border border-[var(--border)] bg-[var(--surface)]">
                <div className="flex flex-col justify-between gap-3 border-b border-[var(--border)] p-5 lg:flex-row lg:items-center">
                    <div>
                        <h2 className="text-base font-semibold text-[var(--foreground)]">
                            Payment History
                        </h2>
                        <p className="mt-1 text-xs text-[var(--muted)]">
                            {filteredPayments.length} matching transactions
                        </p>
                    </div>

                    <div className="flex flex-col gap-2 sm:flex-row">
                        <div className="relative">
                            <Search
                                size={15}
                                className="absolute left-3 top-1/2 -translate-y-1/2 text-[var(--muted)]"
                            />
                            <input
                                value={search}
                                onChange={(event) => setSearch(event.target.value)}
                                placeholder="Search payment..."
                                className="h-10 w-full rounded-xl border border-[var(--border)] bg-[var(--background)] pl-9 pr-3 text-xs text-[var(--foreground)] outline-none placeholder:text-[var(--muted)] focus:border-[#C6A56B] sm:w-48"
                            />
                        </div>

                        <select
                            value={period}
                            onChange={(event) => setPeriod(event.target.value)}
                            className="h-10 rounded-xl border border-[var(--border)] bg-[var(--background)] px-3 text-xs text-[var(--foreground)] outline-none focus:border-[#C6A56B]"
                        >
                            <option>All</option>
                            <option>This Month</option>
                            <option>Last Month</option>
                        </select>

                        <select
                            value={statusFilter}
                            onChange={(event) => setStatusFilter(event.target.value)}
                            className="h-10 rounded-xl border border-[var(--border)] bg-[var(--background)] px-3 text-xs text-[var(--foreground)] outline-none focus:border-[#C6A56B]"
                        >
                            <option>All</option>
                            <option>Paid</option>
                            <option>Pending</option>
                            <option>Failed</option>
                            <option>Refunded</option>
                        </select>
                    </div>
                </div>

                {filteredPayments.length === 0 ? (
                    <div className="px-5 py-16 text-center">
                        <div className="mx-auto flex h-14 w-14 items-center justify-center rounded-2xl bg-[#C6A56B]/10 text-[#C6A56B]">
                            <Receipt size={25} />
                        </div>

                        <h3 className="mt-4 text-sm font-semibold text-[var(--foreground)]">
                            No payment records found
                        </h3>

                        <p className="mx-auto mt-2 max-w-sm text-xs leading-5 text-[var(--muted)]">
                            Payments will appear here when Admin records a
                            transaction for one of your assigned appointments.
                        </p>

                        {(search || statusFilter !== "All" || period !== "All") && (
                            <button
                                onClick={() => {
                                    setSearch("");
                                    setStatusFilter("All");
                                    setPeriod("All");
                                }}
                                className="mt-4 text-xs font-semibold text-[#C6A56B]"
                            >
                                Clear filters
                            </button>
                        )}
                    </div>
                ) : (
                    <>
                        {/* Desktop table */}
                        <div className="hidden overflow-x-auto md:block">
                            <table className="w-full text-left">
                                <thead className="bg-[var(--background)]">
                                    <tr className="text-[10px] uppercase tracking-wide text-[var(--muted)]">
                                        <th className="px-5 py-4 font-semibold">Transaction</th>
                                        <th className="px-5 py-4 font-semibold">Customer</th>
                                        <th className="px-5 py-4 font-semibold">Service</th>
                                        <th className="px-5 py-4 font-semibold">Date</th>
                                        <th className="px-5 py-4 font-semibold">Method</th>
                                        <th className="px-5 py-4 font-semibold">Status</th>
                                        <th className="px-5 py-4 text-right font-semibold">Amount</th>
                                    </tr>
                                </thead>

                                <tbody className="divide-y divide-[var(--border)]">
                                    {filteredPayments.map((payment) => (
                                        <tr
                                            key={payment.id}
                                            className="transition hover:bg-[var(--background)]"
                                        >
                                            <td className="px-5 py-4">
                                                <p className="text-xs font-semibold text-[var(--foreground)]">
                                                    {payment.id}
                                                </p>
                                                <p className="mt-1 text-[10px] text-[var(--muted)]">
                                                    {payment.appointmentId}
                                                </p>
                                            </td>

                                            <td className="px-5 py-4">
                                                <p className="text-xs font-semibold text-[var(--foreground)]">
                                                    {payment.customerName}
                                                </p>
                                                <p className="mt-1 text-[10px] text-[var(--muted)]">
                                                    {payment.customerEmail}
                                                </p>
                                            </td>

                                            <td className="px-5 py-4 text-xs text-[var(--foreground)]">
                                                {payment.service}
                                            </td>

                                            <td className="px-5 py-4 text-xs text-[var(--muted)]">
                                                {formatDate(payment.createdAt)}
                                            </td>

                                            <td className="px-5 py-4 text-xs text-[var(--muted)]">
                                                {payment.method}
                                            </td>

                                            <td className="px-5 py-4">
                                                <span className={`rounded-full border px-2.5 py-1 text-[9px] font-semibold ${paymentStyles[payment.status] || ""}`}>
                                                    {payment.status}
                                                </span>
                                            </td>

                                            <td className="px-5 py-4 text-right text-xs font-semibold text-[var(--foreground)]">
                                                {currency(Number(payment.amount || 0))}
                                            </td>
                                        </tr>
                                    ))}
                                </tbody>
                            </table>
                        </div>

                        {/* Mobile cards */}
                        <div className="divide-y divide-[var(--border)] md:hidden">
                            {filteredPayments.map((payment) => (
                                <div key={payment.id} className="space-y-3 p-4">
                                    <div className="flex items-start justify-between gap-3">
                                        <div className="min-w-0">
                                            <p className="truncate text-xs font-semibold text-[var(--foreground)]">
                                                {payment.customerName}
                                            </p>
                                            <p className="mt-1 text-[10px] text-[var(--muted)]">
                                                {payment.service}
                                            </p>
                                        </div>

                                        <p className="shrink-0 text-sm font-semibold text-[var(--foreground)]">
                                            {currency(Number(payment.amount || 0))}
                                        </p>
                                    </div>

                                    <div className="flex flex-wrap items-center justify-between gap-2">
                                        <span className={`rounded-full border px-2.5 py-1 text-[9px] font-semibold ${paymentStyles[payment.status] || ""}`}>
                                            {payment.status}
                                        </span>
                                        <span className="text-[10px] text-[var(--muted)]">
                                            {payment.method} · {formatDate(payment.createdAt)}
                                        </span>
                                    </div>

                                    <p className="break-all text-[10px] text-[var(--muted)]">
                                        {payment.id} · {payment.appointmentId}
                                    </p>
                                </div>
                            ))}
                        </div>
                    </>
                )}
            </section>

            {/* Disclaimer */}
            <div className="flex gap-3 rounded-2xl border border-[#C6A56B]/20 bg-[#C6A56B]/[0.06] p-4">
                <CircleAlert
                    size={17}
                    className="mt-0.5 shrink-0 text-[#C6A56B]"
                />
                <p className="text-xs leading-5 text-[var(--muted)]">
                    This page displays recorded customer payments, not
                    calculated staff salary, commission or actual payout.
                    Payment records must be linked to an appointment assigned
                    to your staff account.
                </p>
            </div>
        </div>
    );
}
