
"use client";

import { useEffect, useMemo, useState } from "react";
import { motion } from "motion/react";
import {
    CalendarDays,
    Users,
    IndianRupee,
    TrendingUp,
    Clock3,
    ArrowUpRight,
    ArrowRight,
    CheckCircle2,
    XCircle,
    CreditCard,
    Sparkles,
    Scissors,
    Wallet,
    Activity,
    CalendarCheck,
    UserRound,
    RefreshCw,
} from "lucide-react";
import Link from "next/link";

import {
    BarChart,
    Bar,
    XAxis,
    YAxis,
    CartesianGrid,
    Tooltip,
    ResponsiveContainer,
    AreaChart,
    Area,
} from "recharts";

import {
    getAppointments,
    subscribeToAppointments,
    type Appointment,
} from "@/lib/appointments";

import {
    getPayments,
    subscribeToPayments,
    type SalonPayment,
} from "@/lib/payments";

import {
    getStaffMembers,
    subscribeToStaff,
    type StaffMember,
} from "@/lib/staff";

const currency = (value: number) =>
    `₹${value.toLocaleString("en-IN", { maximumFractionDigits: 0 })}`;

const getLocalDateKey = (date: Date) => {
    const year = date.getFullYear();
    const month = String(date.getMonth() + 1).padStart(2, "0");
    const day = String(date.getDate()).padStart(2, "0");
    return `${year}-${month}-${day}`;
};

const formatTime = (value: string) => {
    if (!value) return "Time not set";

    const [hours, minutes] = value.split(":").map(Number);

    if (Number.isNaN(hours) || Number.isNaN(minutes)) return value;

    const date = new Date();
    date.setHours(hours, minutes, 0, 0);

    return date.toLocaleTimeString("en-IN", {
        hour: "numeric",
        minute: "2-digit",
    });
};

const formatDate = (value: string) => {
    if (!value) return "Date unavailable";

    const date = new Date(`${value}T00:00:00`);

    if (Number.isNaN(date.getTime())) return value;

    return date.toLocaleDateString("en-IN", {
        day: "numeric",
        month: "short",
        year: "numeric",
    });
};

const getStatusStyle = (status: string) => {
    switch (status) {
        case "Confirmed":
            return "bg-blue-500/10 text-blue-500";
        case "In Progress":
            return "bg-amber-500/10 text-amber-500";
        case "Completed":
            return "bg-emerald-500/10 text-emerald-500";
        case "Rejected":
        case "Cancelled":
            return "bg-red-500/10 text-red-500";
        default:
            return "bg-[#C6A56B]/10 text-[#C6A56B]";
    }
};

const getPaymentStyle = (status: string) => {
    switch (status) {
        case "Paid":
            return "bg-emerald-500/10 text-emerald-500";
        case "Failed":
            return "bg-red-500/10 text-red-500";
        case "Refunded":
            return "bg-purple-500/10 text-purple-500";
        default:
            return "bg-amber-500/10 text-amber-500";
    }
};

export default function AdminDashboardPage() {
    const [appointments, setAppointments] = useState<Appointment[]>([]);
    const [payments, setPayments] = useState<SalonPayment[]>([]);
    const [staff, setStaff] = useState<StaffMember[]>([]);
    const [loaded, setLoaded] = useState(false);
    const [chartPeriod, setChartPeriod] = useState<"7" | "30">("7");

    useEffect(() => {
        const refresh = () => {
            setAppointments(getAppointments());
            setPayments(getPayments());
            setStaff(getStaffMembers());
            setLoaded(true);
        };

        refresh();

        const unsubscribeAppointments =
            subscribeToAppointments(refresh);

        const unsubscribePayments =
            subscribeToPayments(refresh);

        const unsubscribeStaff =
            subscribeToStaff(refresh);

        return () => {
            unsubscribeAppointments();
            unsubscribePayments();
            unsubscribeStaff();
        };
    }, []);

    const today = getLocalDateKey(new Date());

    const todayAppointments = useMemo(
        () => appointments.filter((item) => item.date === today),
        [appointments, today]
    );

    const todayRevenue = useMemo(
        () =>
            payments
                .filter(
                    (item) =>
                        item.status === "Paid" &&
                        getLocalDateKey(new Date(item.createdAt)) === today
                )
                .reduce((sum, item) => sum + item.amount, 0),
        [payments, today]
    );

    const currentMonthRevenue = useMemo(() => {
        const now = new Date();

        return payments
            .filter((item) => {
                const date = new Date(item.createdAt);

                return (
                    item.status === "Paid" &&
                    date.getMonth() === now.getMonth() &&
                    date.getFullYear() === now.getFullYear()
                );
            })
            .reduce((sum, item) => sum + item.amount, 0);
    }, [payments]);

    const customersCount = useMemo(() => {
        const unique = new Set(
            appointments.map((item) =>
                item.email?.trim().toLowerCase() ||
                item.phone?.trim() ||
                item.id
            )
        );

        return unique.size;
    }, [appointments]);

    const pendingAppointments = appointments.filter(
        (item) => item.status === "Pending"
    );

    const activeStaff = staff.filter(
        (item) => item.status === "Active"
    );

    const outstandingAmount = payments
        .filter((item) => item.status === "Pending")
        .reduce((sum, item) => sum + item.amount, 0);

    const completedToday = todayAppointments.filter(
        (item) => item.status === "Completed"
    ).length;

    const remainingToday = todayAppointments.filter(
        (item) =>
            item.status === "Pending" ||
            item.status === "Confirmed" ||
            item.status === "In Progress"
    ).length;

    const chartData = useMemo(() => {
        const days = Number(chartPeriod);
        const result: {
            label: string;
            bookings: number;
            revenue: number;
        }[] = [];

        const now = new Date();

        for (let index = days - 1; index >= 0; index--) {
            const date = new Date(
                now.getFullYear(),
                now.getMonth(),
                now.getDate() - index
            );

            const key = getLocalDateKey(date);

            const dayAppointments = appointments.filter(
                (item) => item.date === key
            );

            const dayRevenue = payments
                .filter(
                    (item) =>
                        item.status === "Paid" &&
                        getLocalDateKey(new Date(item.createdAt)) === key
                )
                .reduce((sum, item) => sum + item.amount, 0);

            result.push({
                label: date.toLocaleDateString("en-IN", {
                    day: "numeric",
                    month: "short",
                }),
                bookings: dayAppointments.length,
                revenue: dayRevenue,
            });
        }

        return result;
    }, [appointments, payments, chartPeriod]);

    const servicePerformance = useMemo(() => {
        const grouped: Record<string, number> = {};

        appointments.forEach((item) => {
            const service = item.service || "Other";
            grouped[service] = (grouped[service] || 0) + 1;
        });

        return Object.entries(grouped)
            .map(([name, count]) => ({ name, count }))
            .sort((a, b) => b.count - a.count)
            .slice(0, 5);
    }, [appointments]);

    const recentAppointments = useMemo(
        () =>
            [...appointments]
                .sort(
                    (a, b) =>
                        new Date(b.createdAt).getTime() -
                        new Date(a.createdAt).getTime()
                )
                .slice(0, 5),
        [appointments]
    );

    const recentPayments = useMemo(
        () =>
            [...payments]
                .sort(
                    (a, b) =>
                        new Date(b.createdAt).getTime() -
                        new Date(a.createdAt).getTime()
                )
                .slice(0, 5),
        [payments]
    );

    const stats = [
        {
            label: "Today's Appointments",
            value: todayAppointments.length.toString(),
            note: `${remainingToday} upcoming / in progress`,
            icon: CalendarDays,
            color: "text-[#C6A56B]",
            bg: "bg-[#C6A56B]/10",
            href: "/admin/appointments",
        },
        {
            label: "Today's Collections",
            value: currency(todayRevenue),
            note: `${payments.filter(
                (item) =>
                    item.status === "Paid" &&
                    getLocalDateKey(new Date(item.createdAt)) === today
            ).length} paid transactions`,
            icon: IndianRupee,
            color: "text-emerald-500",
            bg: "bg-emerald-500/10",
            href: "/admin/payments",
        },
        {
            label: "Total Customers",
            value: customersCount.toLocaleString("en-IN"),
            note: "Unique booking customers",
            icon: Users,
            color: "text-blue-500",
            bg: "bg-blue-500/10",
            href: "/admin/customers",
        },
        {
            label: "Monthly Revenue",
            value: currency(currentMonthRevenue),
            note: "Paid transactions this month",
            icon: TrendingUp,
            color: "text-purple-500",
            bg: "bg-purple-500/10",
            href: "/admin/reports",
        },
    ];

    const greeting = (() => {
        const hour = new Date().getHours();

        if (hour < 12) return "Good Morning";
        if (hour < 17) return "Good Afternoon";
        return "Good Evening";
    })();

    const containerVariants = {
        hidden: { opacity: 0 },
        visible: {
            opacity: 1,
            transition: { staggerChildren: 0.08 },
        },
    };

    const itemVariants = {
        hidden: { opacity: 0, y: 18 },
        visible: {
            opacity: 1,
            y: 0,
            transition: { duration: 0.45 },
        },
    };

    return (
        <motion.div
            variants={containerVariants}
            initial="hidden"
            animate="visible"
            className="space-y-7 pb-8"
        >
            {/* Welcome Header */}
            <motion.div
                variants={itemVariants}
                className="relative overflow-hidden rounded-3xl border border-[#C6A56B]/20 bg-gradient-to-br from-[#24211D] via-[#191919] to-[#111111] p-6 text-white sm:p-8"
            >
                <div className="pointer-events-none absolute -right-16 -top-24 h-72 w-72 rounded-full bg-[#C6A56B]/10 blur-3xl" />
                <div className="pointer-events-none absolute -bottom-24 right-1/3 h-48 w-48 rounded-full bg-[#D9A7A7]/10 blur-3xl" />

                <div className="relative z-10 flex flex-col justify-between gap-6 lg:flex-row lg:items-center">
                    <div>
                        <div className="mb-4 inline-flex items-center gap-2 rounded-full border border-[#C6A56B]/30 bg-[#C6A56B]/10 px-3 py-1.5 text-[10px] font-semibold uppercase tracking-[2px] text-[#D9B97C]">
                            <Sparkles size={13} />
                            Studio Management
                        </div>

                        <h1 className="text-2xl font-semibold tracking-tight sm:text-3xl lg:text-4xl">
                            {greeting}, Owner
                        </h1>

                        <p className="mt-3 max-w-lg text-sm leading-6 text-white/55">
                            Here's your studio at a glance. Keep track of
                            appointments, customers and business performance.
                        </p>

                        <div className="mt-6 flex flex-wrap items-center gap-3">
                            <Link
                                href="/admin/appointments"
                                className="inline-flex items-center gap-2 rounded-xl bg-[#C6A56B] px-4 py-3 text-xs font-semibold text-black transition hover:bg-[#d7b97f]"
                            >
                                Manage Appointments
                                <ArrowUpRight size={15} />
                            </Link>

                            <Link
                                href="/admin/reports"
                                className="inline-flex items-center gap-2 rounded-xl border border-white/15 px-4 py-3 text-xs font-medium text-white transition hover:bg-white/10"
                            >
                                View Reports
                                <ArrowRight size={15} />
                            </Link>
                        </div>
                    </div>

                    <div className="relative flex min-w-[190px] flex-col rounded-2xl border border-white/10 bg-white/[0.05] p-5 backdrop-blur-sm">
                        <p className="text-xs text-white/50">Today's Progress</p>

                        <div className="mt-3 flex items-end gap-2">
                            <span className="text-4xl font-semibold">
                                {completedToday}
                            </span>
                            <span className="mb-1 text-xs text-white/45">
                                / {todayAppointments.length} bookings
                            </span>
                        </div>

                        <div className="mt-4 h-2 overflow-hidden rounded-full bg-white/10">
                            <motion.div
                                initial={{ width: 0 }}
                                animate={{
                                    width: `${todayAppointments.length
                                            ? (completedToday / todayAppointments.length) * 100
                                            : 0
                                        }%`,
                                }}
                                transition={{ duration: 1, delay: 0.4 }}
                                className="h-full rounded-full bg-[#C6A56B]"
                            />
                        </div>

                        <p className="mt-3 text-[11px] text-white/45">
                            {remainingToday} appointments still active
                        </p>
                    </div>
                </div>
            </motion.div>

            {/* Stats */}
            <motion.div
                variants={containerVariants}
                className="grid grid-cols-1 gap-4 sm:grid-cols-2 xl:grid-cols-4"
            >
                {stats.map((stat, index) => {
                    const Icon = stat.icon;

                    return (
                        <motion.div
                            key={stat.label}
                            variants={itemVariants}
                            whileHover={{ y: -5 }}
                            transition={{ duration: 0.2 }}
                        >
                            <Link
                                href={stat.href}
                                className="group block h-full rounded-2xl border border-[var(--border)] bg-[var(--surface)] p-5 transition hover:border-[#C6A56B]/50 hover:shadow-xl hover:shadow-black/5"
                            >
                                <div className="flex items-start justify-between">
                                    <div className={`flex h-11 w-11 items-center justify-center rounded-xl ${stat.bg} ${stat.color}`}>
                                        <Icon size={21} />
                                    </div>

                                    <ArrowUpRight
                                        size={17}
                                        className="text-[var(--muted)] transition group-hover:-translate-y-1 group-hover:translate-x-1 group-hover:text-[#C6A56B]"
                                    />
                                </div>

                                <p className="mt-5 text-xs font-medium text-[var(--muted)]">
                                    {stat.label}
                                </p>

                                <h2 className="mt-2 break-words text-2xl font-semibold tracking-tight sm:text-3xl">
                                    {stat.value}
                                </h2>

                                <p className="mt-2 text-[11px] text-[var(--muted)]">
                                    {stat.note}
                                </p>

                                <div className="mt-5 h-1 overflow-hidden rounded-full bg-[var(--background)]">
                                    <motion.div
                                        initial={{ width: 0 }}
                                        animate={{ width: `${Math.max(12, 100 - index * 15)}%` }}
                                        transition={{ duration: 0.8, delay: 0.3 + index * 0.1 }}
                                        className="h-full rounded-full bg-[#C6A56B]"
                                    />
                                </div>
                            </Link>
                        </motion.div>
                    );
                })}
            </motion.div>

            {/* Charts */}
            <div className="grid grid-cols-1 gap-5 xl:grid-cols-[1.6fr_1fr]">
                <motion.section
                    variants={itemVariants}
                    className="min-w-0 rounded-2xl border border-[var(--border)] bg-[var(--surface)] p-5 sm:p-6"
                >
                    <div className="mb-6 flex flex-wrap items-center justify-between gap-3">
                        <div>
                            <div className="flex items-center gap-2">
                                <div className="rounded-lg bg-[#C6A56B]/10 p-2 text-[#C6A56B]">
                                    <Activity size={17} />
                                </div>
                                <h2 className="font-semibold">Business Performance</h2>
                            </div>
                            <p className="mt-2 text-xs text-[var(--muted)]">
                                Booking activity and collected revenue
                            </p>
                        </div>

                        <div className="flex rounded-xl border border-[var(--border)] p-1">
                            <button
                                onClick={() => setChartPeriod("7")}
                                className={`rounded-lg px-3 py-2 text-[11px] font-medium transition ${chartPeriod === "7"
                                        ? "bg-[#C6A56B] text-black"
                                        : "text-[var(--muted)] hover:text-[var(--foreground)]"
                                    }`}
                            >
                                7 Days
                            </button>
                            <button
                                onClick={() => setChartPeriod("30")}
                                className={`rounded-lg px-3 py-2 text-[11px] font-medium transition ${chartPeriod === "30"
                                        ? "bg-[#C6A56B] text-black"
                                        : "text-[var(--muted)] hover:text-[var(--foreground)]"
                                    }`}
                            >
                                30 Days
                            </button>
                        </div>
                    </div>

                    <div className="mb-5 flex flex-wrap gap-5">
                        <div className="flex items-center gap-2">
                            <span className="h-2.5 w-2.5 rounded-full bg-[#C6A56B]" />
                            <span className="text-xs text-[var(--muted)]">Revenue</span>
                        </div>
                        <div className="flex items-center gap-2">
                            <span className="h-2.5 w-2.5 rounded-full bg-[#D9A7A7]" />
                            <span className="text-xs text-[var(--muted)]">Bookings</span>
                        </div>
                    </div>

                    <div className="h-[280px] w-full">
                        <ResponsiveContainer width="100%" height="100%">
                            <AreaChart data={chartData}>
                                <defs>
                                    <linearGradient id="revenueGradient" x1="0" y1="0" x2="0" y2="1">
                                        <stop offset="0%" stopColor="#C6A56B" stopOpacity={0.3} />
                                        <stop offset="95%" stopColor="#C6A56B" stopOpacity={0} />
                                    </linearGradient>
                                </defs>
                                <CartesianGrid
                                    stroke="var(--border)"
                                    strokeDasharray="3 4"
                                    vertical={false}
                                />
                                <XAxis
                                    dataKey="label"
                                    tick={{ fill: "var(--muted)", fontSize: 10 }}
                                    axisLine={false}
                                    tickLine={false}
                                    interval={chartPeriod === "30" ? 4 : 0}
                                />
                                <YAxis
                                    yAxisId="revenue"
                                    tick={{ fill: "var(--muted)", fontSize: 10 }}
                                    axisLine={false}
                                    tickLine={false}
                                    tickFormatter={(value) =>
                                        value >= 1000
                                            ? `₹${value / 1000}k`
                                            : `₹${value}`
                                    }
                                    width={48}
                                />
                                <YAxis
                                    yAxisId="bookings"
                                    orientation="right"
                                    tick={{ fill: "var(--muted)", fontSize: 10 }}
                                    axisLine={false}
                                    tickLine={false}
                                    allowDecimals={false}
                                    width={28}
                                />
                                <Tooltip
                                    formatter={(value, name) => [
                                        name === "revenue"
                                            ? currency(Number(value))
                                            : Number(value),
                                        name === "revenue" ? "Revenue" : "Bookings",
                                    ]}
                                    contentStyle={{
                                        background: "var(--surface)",
                                        border: "1px solid var(--border)",
                                        borderRadius: 12,
                                        color: "var(--foreground)",
                                        fontSize: 12,
                                    }}
                                />
                                <Area
                                    yAxisId="revenue"
                                    type="monotone"
                                    dataKey="revenue"
                                    stroke="#C6A56B"
                                    strokeWidth={2.5}
                                    fill="url(#revenueGradient)"
                                    activeDot={{ r: 5 }}
                                />
                                <Area
                                    yAxisId="bookings"
                                    type="monotone"
                                    dataKey="bookings"
                                    stroke="#D9A7A7"
                                    strokeWidth={2}
                                    fill="transparent"
                                    activeDot={{ r: 4 }}
                                />
                            </AreaChart>
                        </ResponsiveContainer>
                    </div>
                </motion.section>

                {/* Studio Snapshot */}
                <motion.section
                    variants={itemVariants}
                    className="rounded-2xl border border-[var(--border)] bg-[var(--surface)] p-5 sm:p-6"
                >
                    <div className="mb-6">
                        <h2 className="font-semibold">Studio Snapshot</h2>
                        <p className="mt-1 text-xs text-[var(--muted)]">
                            Your current operational overview
                        </p>
                    </div>

                    <div className="space-y-5">
                        {[
                            {
                                label: "Pending Appointments",
                                value: pendingAppointments.length,
                                icon: Clock3,
                                color: "text-amber-500",
                                bg: "bg-amber-500/10",
                                href: "/admin/appointments",
                            },
                            {
                                label: "Available Staff",
                                value: activeStaff.length,
                                icon: Users,
                                color: "text-blue-500",
                                bg: "bg-blue-500/10",
                                href: "/admin/staff",
                            },
                            {
                                label: "Outstanding Amount",
                                value: currency(outstandingAmount),
                                icon: Wallet,
                                color: "text-purple-500",
                                bg: "bg-purple-500/10",
                                href: "/admin/payments",
                            },
                            {
                                label: "Completed Today",
                                value: completedToday,
                                icon: CheckCircle2,
                                color: "text-emerald-500",
                                bg: "bg-emerald-500/10",
                                href: "/admin/appointments",
                            },
                        ].map((item) => {
                            const Icon = item.icon;

                            return (
                                <Link
                                    key={item.label}
                                    href={item.href}
                                    className="group flex items-center justify-between gap-3"
                                >
                                    <div className="flex items-center gap-3">
                                        <div className={`flex h-10 w-10 items-center justify-center rounded-xl ${item.bg} ${item.color}`}>
                                            <Icon size={18} />
                                        </div>
                                        <span className="text-xs font-medium text-[var(--muted)] sm:text-sm">
                                            {item.label}
                                        </span>
                                    </div>
                                    <div className="flex items-center gap-2">
                                        <span className="text-sm font-semibold">
                                            {item.value}
                                        </span>
                                        <ArrowUpRight
                                            size={14}
                                            className="text-[var(--muted)] opacity-0 transition group-hover:opacity-100"
                                        />
                                    </div>
                                </Link>
                            );
                        })}
                    </div>

                    <div className="mt-7 rounded-xl border border-[#C6A56B]/20 bg-[#C6A56B]/5 p-4">
                        <div className="flex items-center gap-2 text-[#C6A56B]">
                            <Sparkles size={16} />
                            <span className="text-xs font-semibold">Studio Activity</span>
                        </div>
                        <p className="mt-2 text-xs leading-5 text-[var(--muted)]">
                            {todayAppointments.length
                                ? `You have ${todayAppointments.length} appointments scheduled for today. ${completedToday} have been completed.`
                                : "No appointments are scheduled for today. New bookings will appear here."}
                        </p>
                    </div>
                </motion.section>
            </div>

            {/* Recent Appointments and Services */}
            <div className="grid grid-cols-1 gap-5 xl:grid-cols-[1.5fr_1fr]">
                <motion.section
                    variants={itemVariants}
                    className="min-w-0 overflow-hidden rounded-2xl border border-[var(--border)] bg-[var(--surface)]"
                >
                    <div className="flex items-center justify-between gap-3 border-b border-[var(--border)] p-5">
                        <div>
                            <h2 className="font-semibold">Recent Appointments</h2>
                            <p className="mt-1 text-xs text-[var(--muted)]">
                                Latest customer booking activity
                            </p>
                        </div>

                        <Link
                            href="/admin/appointments"
                            className="flex items-center gap-1 text-xs font-semibold text-[#C6A56B] hover:underline"
                        >
                            View All <ArrowRight size={14} />
                        </Link>
                    </div>

                    {recentAppointments.length ? (
                        <div className="divide-y divide-[var(--border)]">
                            {recentAppointments.map((item, index) => (
                                <motion.div
                                    key={item.id}
                                    initial={{ opacity: 0, x: -10 }}
                                    animate={{ opacity: 1, x: 0 }}
                                    transition={{ delay: index * 0.06 }}
                                    className="flex flex-col gap-3 p-4 sm:flex-row sm:items-center sm:justify-between sm:p-5"
                                >
                                    <div className="flex min-w-0 items-center gap-3">
                                        <div className="flex h-10 w-10 shrink-0 items-center justify-center rounded-full bg-[#C6A56B]/10 text-sm font-semibold text-[#C6A56B]">
                                            {item.name?.charAt(0)?.toUpperCase() || "C"}
                                        </div>

                                        <div className="min-w-0">
                                            <p className="truncate text-sm font-semibold">
                                                {item.name}
                                            </p>
                                            <p className="mt-1 truncate text-xs text-[var(--muted)]">
                                                {item.service}
                                            </p>
                                            <p className="mt-1 text-[10px] text-[var(--muted)]">
                                                {formatDate(item.date)} · {formatTime(item.time)}
                                            </p>
                                        </div>
                                    </div>

                                    <div className="flex items-center justify-between gap-3 sm:justify-end">
                                        <span className={`rounded-full px-3 py-1.5 text-[10px] font-semibold ${getStatusStyle(item.status)}`}>
                                            {item.status}
                                        </span>

                                        <Link
                                            href="/admin/appointments"
                                            className="rounded-lg p-2 text-[var(--muted)] transition hover:bg-[var(--background)] hover:text-[#C6A56B]"
                                            aria-label="View appointments"
                                        >
                                            <ArrowUpRight size={17} />
                                        </Link>
                                    </div>
                                </motion.div>
                            ))}
                        </div>
                    ) : (
                        <div className="flex flex-col items-center justify-center px-5 py-12 text-center">
                            <CalendarDays size={34} className="mb-3 text-[var(--muted)]" />
                            <p className="text-sm font-semibold">No appointments yet</p>
                            <p className="mt-1 text-xs text-[var(--muted)]">
                                Customer bookings will appear here.
                            </p>
                        </div>
                    )}
                </motion.section>

                {/* Popular Services */}
                <motion.section
                    variants={itemVariants}
                    className="rounded-2xl border border-[var(--border)] bg-[var(--surface)] p-5 sm:p-6"
                >
                    <div className="mb-6 flex items-center gap-3">
                        <div className="rounded-xl bg-[#C6A56B]/10 p-2.5 text-[#C6A56B]">
                            <Scissors size={19} />
                        </div>
                        <div>
                            <h2 className="font-semibold">Popular Services</h2>
                            <p className="mt-1 text-xs text-[var(--muted)]">
                                Based on total bookings
                            </p>
                        </div>
                    </div>

                    {servicePerformance.length ? (
                        <div className="h-[240px] w-full">
                            <ResponsiveContainer width="100%" height="100%">
                                <BarChart
                                    data={servicePerformance}
                                    layout="vertical"
                                    margin={{ left: 5, right: 12, top: 5, bottom: 5 }}
                                >
                                    <CartesianGrid
                                        stroke="var(--border)"
                                        strokeDasharray="3 3"
                                        horizontal={false}
                                    />
                                    <XAxis
                                        type="number"
                                        allowDecimals={false}
                                        tick={{ fill: "var(--muted)", fontSize: 10 }}
                                        axisLine={false}
                                        tickLine={false}
                                    />
                                    <YAxis
                                        type="category"
                                        dataKey="name"
                                        width={105}
                                        tick={{ fill: "var(--muted)", fontSize: 10 }}
                                        axisLine={false}
                                        tickLine={false}
                                    />
                                    <Tooltip
                                        formatter={(value) => [Number(value), "Bookings"]}
                                        contentStyle={{
                                            background: "var(--surface)",
                                            border: "1px solid var(--border)",
                                            borderRadius: 12,
                                            color: "var(--foreground)",
                                            fontSize: 12,
                                        }}
                                    />
                                    <Bar
                                        dataKey="count"
                                        fill="#C6A56B"
                                        radius={[0, 6, 6, 0]}
                                        barSize={17}
                                    />
                                </BarChart>
                            </ResponsiveContainer>
                        </div>
                    ) : (
                        <div className="flex h-[240px] flex-col items-center justify-center text-center">
                            <Scissors size={30} className="mb-3 text-[var(--muted)]" />
                            <p className="text-sm font-medium">No service data yet</p>
                            <p className="mt-1 text-xs text-[var(--muted)]">
                                Services will rank here as bookings arrive.
                            </p>
                        </div>
                    )}

                    <Link
                        href="/admin/services"
                        className="mt-4 flex items-center justify-center gap-2 rounded-xl border border-[var(--border)] px-4 py-3 text-xs font-semibold transition hover:border-[#C6A56B] hover:text-[#C6A56B]"
                    >
                        Manage Services <ArrowUpRight size={15} />
                    </Link>
                </motion.section>
            </div>

            {/* Recent Transactions */}
            <motion.section
                variants={itemVariants}
                className="overflow-hidden rounded-2xl border border-[var(--border)] bg-[var(--surface)]"
            >
                <div className="flex items-center justify-between gap-3 border-b border-[var(--border)] p-5">
                    <div>
                        <h2 className="font-semibold">Recent Transactions</h2>
                        <p className="mt-1 text-xs text-[var(--muted)]">
                            Latest payment records
                        </p>
                    </div>

                    <Link
                        href="/admin/payments"
                        className="flex items-center gap-1 text-xs font-semibold text-[#C6A56B] hover:underline"
                    >
                        All Payments <ArrowRight size={14} />
                    </Link>
                </div>

                {recentPayments.length ? (
                    <>
                        <div className="hidden overflow-x-auto md:block">
                            <table className="w-full text-left">
                                <thead className="bg-[var(--background)] text-[10px] uppercase tracking-wider text-[var(--muted)]">
                                    <tr>
                                        <th className="px-5 py-4 font-medium">Transaction</th>
                                        <th className="px-5 py-4 font-medium">Customer</th>
                                        <th className="px-5 py-4 font-medium">Method</th>
                                        <th className="px-5 py-4 font-medium">Date</th>
                                        <th className="px-5 py-4 font-medium">Amount</th>
                                        <th className="px-5 py-4 font-medium">Status</th>
                                    </tr>
                                </thead>

                                <tbody className="divide-y divide-[var(--border)]">
                                    {recentPayments.map((payment) => (
                                        <tr key={payment.id} className="transition hover:bg-[var(--background)]">
                                            <td className="px-5 py-4 text-xs font-medium">
                                                {payment.id}
                                            </td>
                                            <td className="px-5 py-4">
                                                <p className="text-xs font-semibold">
                                                    {payment.customerName}
                                                </p>
                                                <p className="mt-1 text-[10px] text-[var(--muted)]">
                                                    {payment.service}
                                                </p>
                                            </td>
                                            <td className="px-5 py-4 text-xs text-[var(--muted)]">
                                                {payment.method}
                                            </td>
                                            <td className="px-5 py-4 text-xs text-[var(--muted)]">
                                                {new Date(payment.createdAt).toLocaleDateString("en-IN")}
                                            </td>
                                            <td className="px-5 py-4 text-xs font-semibold">
                                                {currency(payment.amount)}
                                            </td>
                                            <td className="px-5 py-4">
                                                <span className={`rounded-full px-3 py-1.5 text-[10px] font-semibold ${getPaymentStyle(payment.status)}`}>
                                                    {payment.status}
                                                </span>
                                            </td>
                                        </tr>
                                    ))}
                                </tbody>
                            </table>
                        </div>

                        <div className="divide-y divide-[var(--border)] md:hidden">
                            {recentPayments.map((payment) => (
                                <div key={payment.id} className="space-y-3 p-4">
                                    <div className="flex items-start justify-between gap-3">
                                        <div className="min-w-0">
                                            <p className="truncate text-sm font-semibold">
                                                {payment.customerName}
                                            </p>
                                            <p className="mt-1 truncate text-xs text-[var(--muted)]">
                                                {payment.service}
                                            </p>
                                        </div>
                                        <span className={`shrink-0 rounded-full px-2.5 py-1 text-[10px] font-semibold ${getPaymentStyle(payment.status)}`}>
                                            {payment.status}
                                        </span>
                                    </div>
                                    <div className="flex items-center justify-between text-xs">
                                        <span className="text-[var(--muted)]">
                                            {payment.method} · {new Date(payment.createdAt).toLocaleDateString("en-IN")}
                                        </span>
                                        <span className="font-semibold">
                                            {currency(payment.amount)}
                                        </span>
                                    </div>
                                </div>
                            ))}
                        </div>
                    </>
                ) : (
                    <div className="flex flex-col items-center justify-center px-5 py-12 text-center">
                        <CreditCard size={34} className="mb-3 text-[var(--muted)]" />
                        <p className="text-sm font-semibold">No transactions yet</p>
                        <p className="mt-1 text-xs text-[var(--muted)]">
                            Payment records will appear here when added.
                        </p>
                        <Link
                            href="/admin/payments"
                            className="mt-4 text-xs font-semibold text-[#C6A56B] hover:underline"
                        >
                            Add a Payment
                        </Link>
                    </div>
                )}
            </motion.section>

            {/* Quick Actions */}
            <motion.section
                variants={itemVariants}
                className="rounded-2xl border border-[var(--border)] bg-[var(--surface)] p-5 sm:p-6"
            >
                <div className="mb-5">
                    <h2 className="font-semibold">Quick Actions</h2>
                    <p className="mt-1 text-xs text-[var(--muted)]">
                        Jump directly to important studio operations.
                    </p>
                </div>

                <div className="grid grid-cols-2 gap-3 sm:grid-cols-3 xl:grid-cols-5">
                    {[
                        {
                            label: "Appointments",
                            icon: CalendarCheck,
                            href: "/admin/appointments",
                        },
                        {
                            label: "Customers",
                            icon: UserRound,
                            href: "/admin/customers",
                        },
                        {
                            label: "Manage Staff",
                            icon: Users,
                            href: "/admin/staff",
                        },
                        {
                            label: "Payments",
                            icon: Wallet,
                            href: "/admin/payments",
                        },
                        {
                            label: "Settings",
                            icon: RefreshCw,
                            href: "/admin/settings",
                        },
                    ].map((action) => {
                        const Icon = action.icon;

                        return (
                            <Link
                                key={action.label}
                                href={action.href}
                                className="group flex flex-col items-center justify-center gap-3 rounded-xl border border-[var(--border)] p-4 text-center transition hover:border-[#C6A56B] hover:bg-[#C6A56B]/5"
                            >
                                <div className="flex h-10 w-10 items-center justify-center rounded-xl bg-[#C6A56B]/10 text-[#C6A56B] transition group-hover:scale-110">
                                    <Icon size={19} />
                                </div>
                                <span className="text-xs font-semibold">
                                    {action.label}
                                </span>
                            </Link>
                        );
                    })}
                </div>
            </motion.section>

            {!loaded && (
                <div className="text-center text-xs text-[var(--muted)]">
                    Loading studio data...
                </div>
            )}
        </motion.div>
    );
}
