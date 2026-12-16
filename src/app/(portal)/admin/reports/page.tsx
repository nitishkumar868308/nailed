
"use client";

import { useEffect, useMemo, useState } from "react";
import {
    BarChart3,
    TrendingUp,
    CalendarDays,
    IndianRupee,
    Download,
    CheckCircle2,
    Clock3,
    XCircle,
    CreditCard,
    Scissors,
} from "lucide-react";
import {
    BarChart,
    Bar,
    XAxis,
    YAxis,
    CartesianGrid,
    Tooltip,
    ResponsiveContainer,
    PieChart,
    Pie,
    Cell,
    Legend,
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

const COLORS = ["#C6A56B", "#D9A7A7", "#6B9E8A", "#7896C8", "#A78BCA"];

const currency = (value: number) =>
    `₹${value.toLocaleString("en-IN", { maximumFractionDigits: 0 })}`;

const monthLabels = [
    "Jan", "Feb", "Mar", "Apr", "May", "Jun",
    "Jul", "Aug", "Sep", "Oct", "Nov", "Dec",
];

function downloadCSV(filename: string, rows: string[][]) {
    const csv = rows
        .map((row) =>
            row
                .map((cell) => `"${String(cell).replace(/"/g, '""')}"`)
                .join(",")
        )
        .join("\n");

    const blob = new Blob(["\uFEFF" + csv], {
        type: "text/csv;charset=utf-8;",
    });

    const url = URL.createObjectURL(blob);
    const link = document.createElement("a");

    link.href = url;
    link.download = filename;
    link.click();

    URL.revokeObjectURL(url);
}

function dateStart(value: string) {
    return new Date(`${value}T00:00:00`).getTime();
}

export default function AdminReportsPage() {
    const [appointments, setAppointments] = useState<Appointment[]>([]);
    const [payments, setPayments] = useState<SalonPayment[]>([]);
    const [period, setPeriod] = useState("12");
    const [startDate, setStartDate] = useState("");
    const [endDate, setEndDate] = useState("");

    useEffect(() => {
        const refreshAppointments = () => setAppointments(getAppointments());
        const refreshPayments = () => setPayments(getPayments());

        refreshAppointments();
        refreshPayments();

        const unsubscribeAppointments = subscribeToAppointments(refreshAppointments);
        const unsubscribePayments = subscribeToPayments(refreshPayments);

        return () => {
            unsubscribeAppointments();
            unsubscribePayments();
        };
    }, []);

    const filteredAppointments = useMemo(() => {
        const now = new Date();

        const start = startDate
            ? dateStart(startDate)
            : new Date(
                now.getFullYear(),
                now.getMonth() - Number(period) + 1,
                1
            ).getTime();

        const end = endDate
            ? dateStart(endDate) + 86400000 - 1
            : now.getTime();

        return appointments.filter((item) => {
            if (!item.date) return false;
            const date = dateStart(item.date);
            return date >= start && date <= end;
        });
    }, [appointments, period, startDate, endDate]);

    const filteredPayments = useMemo(() => {
        const now = new Date();

        const start = startDate
            ? dateStart(startDate)
            : new Date(
                now.getFullYear(),
                now.getMonth() - Number(period) + 1,
                1
            ).getTime();

        const end = endDate
            ? dateStart(endDate) + 86400000 - 1
            : now.getTime();

        return payments.filter((item) => {
            const date = new Date(item.createdAt).getTime();
            return date >= start && date <= end;
        });
    }, [payments, period, startDate, endDate]);

    const paidPayments = filteredPayments.filter(
        (item) => item.status === "Paid"
    );

    const revenue = paidPayments.reduce(
        (sum, item) => sum + item.amount,
        0
    );

    const pendingPayments = filteredPayments.filter(
        (item) => item.status === "Pending"
    );

    const pendingAmount = pendingPayments.reduce(
        (sum, item) => sum + item.amount,
        0
    );

    const completed = filteredAppointments.filter(
        (item) => item.status === "Completed"
    ).length;

    const pending = filteredAppointments.filter(
        (item) => item.status === "Pending"
    ).length;

    const confirmed = filteredAppointments.filter(
        (item) => item.status === "Confirmed"
    ).length;

    const cancelled = filteredAppointments.filter(
        (item) =>
            item.status === "Cancelled" ||
            item.status === "Rejected"
    ).length;

    const monthlyRevenue = useMemo(() => {
        const now = new Date();
        const months = Array.from({ length: 12 }, (_, index) => {
            const date = new Date(
                now.getFullYear(),
                now.getMonth() - 11 + index,
                1
            );

            return {
                key: `${date.getFullYear()}-${date.getMonth()}`,
                month: monthLabels[date.getMonth()],
                revenue: 0,
                transactions: 0,
            };
        });

        paidPayments.forEach((payment) => {
            const date = new Date(payment.createdAt);
            const key = `${date.getFullYear()}-${date.getMonth()}`;
            const month = months.find((item) => item.key === key);

            if (month) {
                month.revenue += payment.amount;
                month.transactions += 1;
            }
        });

        return months;
    }, [paidPayments]);

    const servicePerformance = useMemo(() => {
        const grouped: Record<string, number> = {};

        filteredAppointments.forEach((appointment) => {
            const name = appointment.service || "Other";
            grouped[name] = (grouped[name] || 0) + 1;
        });

        return Object.entries(grouped)
            .map(([name, bookings]) => ({ name, bookings }))
            .sort((a, b) => b.bookings - a.bookings)
            .slice(0, 6);
    }, [filteredAppointments]);

    const paymentMethods = useMemo(() => {
        const grouped: Record<string, number> = {};

        paidPayments.forEach((payment) => {
            grouped[payment.method] =
                (grouped[payment.method] || 0) + payment.amount;
        });

        return Object.entries(grouped).map(([name, value]) => ({
            name,
            value,
        }));
    }, [paidPayments]);

    const appointmentStats = [
        { name: "Completed", value: completed },
        { name: "Confirmed", value: confirmed },
        { name: "Pending", value: pending },
        { name: "Cancelled / Rejected", value: cancelled },
        {
            name: "In Progress",
            value: filteredAppointments.filter(
                (item) => item.status === "In Progress"
            ).length,
        },
    ].filter((item) => item.value > 0);

    const exportReport = () => {
        const rows = [
            [
                "Appointment ID",
                "Customer",
                "Email",
                "Service",
                "Appointment Date",
                "Time",
                "Status",
                "Payment Status",
                "Payment Amount",
            ],
            ...filteredAppointments.map((appointment) => {
                const relatedPayments = filteredPayments.filter(
                    (payment) =>
                        payment.appointmentId === appointment.id
                );

                const paid = relatedPayments
                    .filter((payment) => payment.status === "Paid")
                    .reduce((sum, payment) => sum + payment.amount, 0);

                const paymentStatus = relatedPayments.length
                    ? relatedPayments.map((item) => item.status).join(" / ")
                    : "No payment record";

                return [
                    appointment.id,
                    appointment.name,
                    appointment.email,
                    appointment.service,
                    appointment.date,
                    appointment.time,
                    appointment.status,
                    paymentStatus,
                    String(paid),
                ];
            }),
        ];

        downloadCSV("nailed-it-studio-report.csv", rows);
    };

    const clearDateFilter = () => {
        setStartDate("");
        setEndDate("");
        setPeriod("12");
    };

    const stats = [
        {
            label: "Collected Revenue",
            value: currency(revenue),
            detail: `${paidPayments.length} paid transactions`,
            icon: IndianRupee,
            color: "text-emerald-500",
        },
        {
            label: "Total Appointments",
            value: filteredAppointments.length,
            detail: `${completed} completed`,
            icon: CalendarDays,
            color: "text-[#C6A56B]",
        },
        {
            label: "Pending Payments",
            value: currency(pendingAmount),
            detail: `${pendingPayments.length} transactions`,
            icon: Clock3,
            color: "text-amber-500",
        },
        {
            label: "Completion Rate",
            value: filteredAppointments.length
                ? `${Math.round((completed / filteredAppointments.length) * 100)}%`
                : "0%",
            detail: "Based on appointments",
            icon: TrendingUp,
            color: "text-blue-500",
        },
    ];

    return (
        <div className="min-h-screen space-y-7 bg-[var(--background)] p-4 text-[var(--foreground)] sm:p-6 lg:p-8">
            <div className="flex flex-col justify-between gap-4 sm:flex-row sm:items-center">
                <div>
                    <p className="mb-2 text-xs font-semibold uppercase tracking-[0.25em] text-[#C6A56B]">
                        Business Intelligence
                    </p>
                    <h1 className="text-2xl font-semibold sm:text-3xl">
                        Reports & Analytics
                    </h1>
                    <p className="mt-2 text-sm text-[var(--muted)]">
                        Understand studio performance and financial activity.
                    </p>
                </div>

                <button
                    onClick={exportReport}
                    className="inline-flex items-center justify-center gap-2 rounded-xl bg-[#C6A56B] px-5 py-3 text-sm font-semibold text-black transition hover:bg-[#d6b77d]"
                >
                    <Download size={17} />
                    Export CSV
                </button>
            </div>

            <section className="rounded-2xl border border-[var(--border)] bg-[var(--surface)] p-5">
                <div className="mb-4 flex items-center gap-2">
                    <CalendarDays size={18} className="text-[#C6A56B]" />
                    <h2 className="font-semibold">Report Period</h2>
                </div>

                <div className="grid grid-cols-1 gap-3 sm:grid-cols-2 lg:grid-cols-4">
                    <select
                        value={period}
                        onChange={(e) => {
                            setPeriod(e.target.value);
                            setStartDate("");
                            setEndDate("");
                        }}
                        disabled={Boolean(startDate || endDate)}
                        className="rounded-xl border border-[var(--border)] bg-[var(--background)] px-4 py-3 text-sm outline-none focus:border-[#C6A56B] disabled:opacity-50"
                    >
                        <option value="1">Current Month</option>
                        <option value="3">Last 3 Months</option>
                        <option value="6">Last 6 Months</option>
                        <option value="12">Last 12 Months</option>
                    </select>

                    <input
                        type="date"
                        value={startDate}
                        max={endDate || undefined}
                        onChange={(e) => setStartDate(e.target.value)}
                        className="rounded-xl border border-[var(--border)] bg-[var(--background)] px-4 py-3 text-sm outline-none focus:border-[#C6A56B]"
                    />

                    <input
                        type="date"
                        value={endDate}
                        min={startDate || undefined}
                        onChange={(e) => setEndDate(e.target.value)}
                        className="rounded-xl border border-[var(--border)] bg-[var(--background)] px-4 py-3 text-sm outline-none focus:border-[#C6A56B]"
                    />

                    <button
                        onClick={clearDateFilter}
                        className="rounded-xl border border-[var(--border)] px-4 py-3 text-sm transition hover:border-[#C6A56B]"
                    >
                        Reset Filters
                    </button>
                </div>

                {startDate && endDate && startDate > endDate && (
                    <p className="mt-3 text-xs text-red-500">
                        Start date cannot be later than end date.
                    </p>
                )}
            </section>

            <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 xl:grid-cols-4">
                {stats.map((stat) => {
                    const Icon = stat.icon;

                    return (
                        <div
                            key={stat.label}
                            className="rounded-2xl border border-[var(--border)] bg-[var(--surface)] p-5"
                        >
                            <div className="flex items-center justify-between">
                                <p className="text-sm text-[var(--muted)]">{stat.label}</p>
                                <Icon size={20} className={stat.color} />
                            </div>
                            <p className="mt-4 text-2xl font-semibold">{stat.value}</p>
                            <p className="mt-2 text-xs text-[var(--muted)]">{stat.detail}</p>
                        </div>
                    );
                })}
            </div>

            <div className="grid grid-cols-1 gap-6 xl:grid-cols-[1.6fr_1fr]">
                <section className="rounded-2xl border border-[var(--border)] bg-[var(--surface)] p-5">
                    <div className="mb-6">
                        <h2 className="text-lg font-semibold">Monthly Revenue</h2>
                        <p className="mt-1 text-xs text-[var(--muted)]">
                            Paid payment records over the last 12 calendar months
                        </p>
                    </div>

                    <div className="h-[300px] w-full">
                        <ResponsiveContainer width="100%" height="100%">
                            <BarChart data={monthlyRevenue}>
                                <CartesianGrid
                                    stroke="var(--border)"
                                    strokeDasharray="3 3"
                                    vertical={false}
                                />
                                <XAxis
                                    dataKey="month"
                                    tick={{ fill: "var(--muted)", fontSize: 12 }}
                                    axisLine={false}
                                    tickLine={false}
                                />
                                <YAxis
                                    tick={{ fill: "var(--muted)", fontSize: 11 }}
                                    axisLine={false}
                                    tickLine={false}
                                    tickFormatter={(value: number) =>
                                        value >= 1000
                                            ? `₹${value / 1000}k`
                                            : `₹${value}`
                                    }
                                />
                                <Tooltip
                                    formatter={(value) => [
                                        currency(Number(value)),
                                        "Revenue",
                                    ]}
                                    contentStyle={{
                                        background: "var(--surface)",
                                        border: "1px solid var(--border)",
                                        borderRadius: 12,
                                        color: "var(--foreground)",
                                    }}
                                />
                                <Bar
                                    dataKey="revenue"
                                    fill="#C6A56B"
                                    radius={[6, 6, 0, 0]}
                                />
                            </BarChart>
                        </ResponsiveContainer>
                    </div>
                </section>

                <section className="rounded-2xl border border-[var(--border)] bg-[var(--surface)] p-5">
                    <h2 className="text-lg font-semibold">Payment Methods</h2>
                    <p className="mt-1 text-xs text-[var(--muted)]">
                        Distribution by paid transaction value
                    </p>

                    <div className="h-[260px] w-full">
                        {paymentMethods.length > 0 ? (
                            <ResponsiveContainer width="100%" height="100%">
                                <PieChart>
                                    <Pie
                                        data={paymentMethods}
                                        dataKey="value"
                                        nameKey="name"
                                        cx="50%"
                                        cy="48%"
                                        outerRadius={90}
                                        innerRadius={55}
                                        paddingAngle={3}
                                    >
                                        {paymentMethods.map((item, index) => (
                                            <Cell
                                                key={item.name}
                                                fill={COLORS[index % COLORS.length]}
                                            />
                                        ))}
                                    </Pie>
                                    <Tooltip
                                        formatter={(value) => currency(Number(value))}
                                        contentStyle={{
                                            background: "var(--surface)",
                                            border: "1px solid var(--border)",
                                            borderRadius: 12,
                                            color: "var(--foreground)",
                                        }}
                                    />
                                    <Legend />
                                </PieChart>
                            </ResponsiveContainer>
                        ) : (
                            <div className="flex h-full flex-col items-center justify-center text-center">
                                <CreditCard
                                    size={32}
                                    className="mb-3 text-[var(--muted)]"
                                />
                                <p className="text-sm font-medium">No paid transactions</p>
                                <p className="mt-1 text-xs text-[var(--muted)]">
                                    Payment method analytics will appear here.
                                </p>
                            </div>
                        )}
                    </div>
                </section>
            </div>

            <div className="grid grid-cols-1 gap-6 xl:grid-cols-2">
                <section className="rounded-2xl border border-[var(--border)] bg-[var(--surface)] p-5">
                    <div className="mb-5 flex items-center gap-2">
                        <Scissors size={19} className="text-[#C6A56B]" />
                        <div>
                            <h2 className="font-semibold">Popular Services</h2>
                            <p className="mt-1 text-xs text-[var(--muted)]">
                                Ranked by appointment count
                            </p>
                        </div>
                    </div>

                    {servicePerformance.length > 0 ? (
                        <div className="space-y-5">
                            {servicePerformance.map((service, index) => {
                                const maximum = servicePerformance[0].bookings;

                                return (
                                    <div key={service.name}>
                                        <div className="mb-2 flex items-center justify-between gap-3">
                                            <div className="flex items-center gap-3">
                                                <span className="flex h-7 w-7 items-center justify-center rounded-lg bg-[#C6A56B]/10 text-xs font-semibold text-[#C6A56B]">
                                                    {index + 1}
                                                </span>
                                                <span className="text-sm font-medium">
                                                    {service.name}
                                                </span>
                                            </div>
                                            <span className="text-sm text-[var(--muted)]">
                                                {service.bookings} bookings
                                            </span>
                                        </div>
                                        <div className="h-2 overflow-hidden rounded-full bg-[var(--background)]">
                                            <div
                                                className="h-full rounded-full bg-[#C6A56B]"
                                                style={{
                                                    width: `${(service.bookings / maximum) * 100}%`,
                                                }}
                                            />
                                        </div>
                                    </div>
                                );
                            })}
                        </div>
                    ) : (
                        <p className="py-12 text-center text-sm text-[var(--muted)]">
                            No appointment data available.
                        </p>
                    )}
                </section>

                <section className="rounded-2xl border border-[var(--border)] bg-[var(--surface)] p-5">
                    <div className="mb-5">
                        <h2 className="font-semibold">Appointment Overview</h2>
                        <p className="mt-1 text-xs text-[var(--muted)]">
                            Status breakdown for selected period
                        </p>
                    </div>

                    <div className="space-y-4">
                        {[
                            {
                                label: "Completed",
                                value: completed,
                                icon: CheckCircle2,
                                color: "bg-emerald-500",
                            },
                            {
                                label: "Confirmed",
                                value: confirmed,
                                icon: CalendarDays,
                                color: "bg-blue-500",
                            },
                            {
                                label: "Pending",
                                value: pending,
                                icon: Clock3,
                                color: "bg-amber-500",
                            },
                            {
                                label: "Cancelled / Rejected",
                                value: cancelled,
                                icon: XCircle,
                                color: "bg-red-500",
                            },
                        ].map((item) => {
                            const Icon = item.icon;
                            const percentage = filteredAppointments.length
                                ? (item.value / filteredAppointments.length) * 100
                                : 0;

                            return (
                                <div key={item.label}>
                                    <div className="mb-2 flex items-center justify-between">
                                        <div className="flex items-center gap-2 text-sm">
                                            <Icon size={16} className="text-[var(--muted)]" />
                                            {item.label}
                                        </div>
                                        <span className="text-sm font-semibold">
                                            {item.value}
                                        </span>
                                    </div>
                                    <div className="h-2 overflow-hidden rounded-full bg-[var(--background)]">
                                        <div
                                            className={`h-full rounded-full ${item.color}`}
                                            style={{ width: `${percentage}%` }}
                                        />
                                    </div>
                                </div>
                            );
                        })}
                    </div>
                </section>
            </div>

            <section className="rounded-2xl border border-[var(--border)] bg-[var(--surface)] p-5">
                <h2 className="font-semibold">Report Summary</h2>
                <div className="mt-4 grid grid-cols-1 gap-4 text-sm sm:grid-cols-3">
                    <div className="rounded-xl bg-[var(--background)] p-4">
                        <p className="text-xs text-[var(--muted)]">Paid Transactions</p>
                        <p className="mt-2 text-xl font-semibold">
                            {paidPayments.length}
                        </p>
                    </div>
                    <div className="rounded-xl bg-[var(--background)] p-4">
                        <p className="text-xs text-[var(--muted)]">Failed Transactions</p>
                        <p className="mt-2 text-xl font-semibold">
                            {filteredPayments.filter((item) => item.status === "Failed").length}
                        </p>
                    </div>
                    <div className="rounded-xl bg-[var(--background)] p-4">
                        <p className="text-xs text-[var(--muted)]">Refunded Transactions</p>
                        <p className="mt-2 text-xl font-semibold">
                            {filteredPayments.filter((item) => item.status === "Refunded").length}
                        </p>
                    </div>
                </div>
                <p className="mt-4 text-xs leading-5 text-[var(--muted)]">
                    Revenue is calculated exclusively from payment records marked Paid.
                    Appointment completion does not automatically count as revenue.
                    Reports are based on data stored in this browser.
                </p>
            </section>
        </div>
    );
}
