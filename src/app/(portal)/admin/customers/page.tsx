
"use client";

import { useEffect, useMemo, useState } from "react";
import {
    Search,
    Users,
    UserCheck,
    CalendarDays,
    CheckCircle2,
    XCircle,
    Clock3,
    Mail,
    Phone,
    X,
    Eye,
    ArrowUpRight,
    UserRound,
} from "lucide-react";

import {
    getAppointments,
    subscribeToAppointments,
    type Appointment,
} from "@/lib/appointments";

type Customer = {
    id: string;
    name: string;
    email: string;
    phone: string;
    bookings: Appointment[];
    totalBookings: number;
    completed: number;
    pending: number;
    cancelled: number;
    lastVisit: string;
    totalSpent: number;
};

const currency = (amount: number) =>
    new Intl.NumberFormat("en-IN", {
        style: "currency",
        currency: "INR",
        maximumFractionDigits: 0,
    }).format(amount);

const formatDate = (date: string) => {
    if (!date) return "—";

    return new Date(`${date}T00:00:00`).toLocaleDateString("en-IN", {
        day: "2-digit",
        month: "short",
        year: "numeric",
    });
};

const statusStyles: Record<string, string> = {
    Pending: "bg-amber-500/10 text-amber-500",
    Confirmed: "bg-blue-500/10 text-blue-500",
    Rejected: "bg-red-500/10 text-red-500",
    "In Progress": "bg-purple-500/10 text-purple-500",
    Completed: "bg-emerald-500/10 text-emerald-500",
    Cancelled: "bg-gray-500/10 text-gray-500",
};

export default function AdminCustomersPage() {
    const [appointments, setAppointments] = useState<Appointment[]>([]);
    const [search, setSearch] = useState("");
    const [filter, setFilter] = useState("All");
    const [selectedCustomer, setSelectedCustomer] = useState<Customer | null>(null);

    useEffect(() => {
        const refresh = () => setAppointments(getAppointments());

        refresh();
        return subscribeToAppointments(refresh);
    }, []);

    const customers = useMemo<Customer[]>(() => {
        const grouped = new Map<string, Appointment[]>();

        appointments.forEach((appointment) => {
            const email = appointment.email.trim().toLowerCase();
            const key = email || appointment.phone.trim() || appointment.id;

            const existing = grouped.get(key) || [];
            grouped.set(key, [...existing, appointment]);
        });

        return Array.from(grouped.entries())
            .map(([key, bookings]) => {
                const sorted = [...bookings].sort(
                    (a, b) =>
                        new Date(b.createdAt).getTime() -
                        new Date(a.createdAt).getTime()
                );

                const latest = sorted[0];

                const completed = bookings.filter(
                    (item) => item.status === "Completed"
                ).length;

                const pending = bookings.filter(
                    (item) =>
                        item.status === "Pending" ||
                        item.status === "Confirmed" ||
                        item.status === "In Progress"
                ).length;

                const cancelled = bookings.filter(
                    (item) =>
                        item.status === "Cancelled" ||
                        item.status === "Rejected"
                ).length;

                const totalSpent = bookings
                    .filter((item) => item.status === "Completed")
                    .reduce((total, item) => {
                        const match = item.service.match(/₹\s?([\d,]+)/);
                        return total + (match ? Number(match[1].replace(/,/g, "")) : 0);
                    }, 0);

                return {
                    id: key,
                    name: latest.name || "Unknown Customer",
                    email: latest.email || "—",
                    phone: latest.phone || "—",
                    bookings: sorted,
                    totalBookings: bookings.length,
                    completed,
                    pending,
                    cancelled,
                    lastVisit: latest.date,
                    totalSpent,
                };
            })
            .sort((a, b) => b.totalBookings - a.totalBookings);
    }, [appointments]);

    const filteredCustomers = useMemo(() => {
        const query = search.trim().toLowerCase();

        return customers.filter((customer) => {
            const matchesSearch =
                !query ||
                customer.name.toLowerCase().includes(query) ||
                customer.email.toLowerCase().includes(query) ||
                customer.phone.toLowerCase().includes(query);

            const matchesFilter =
                filter === "All" ||
                (filter === "Returning" && customer.totalBookings > 1) ||
                (filter === "New" && customer.totalBookings === 1);

            return matchesSearch && matchesFilter;
        });
    }, [customers, search, filter]);

    const stats = [
        {
            label: "Total Customers",
            value: customers.length,
            icon: Users,
            color: "text-[#C6A56B]",
        },
        {
            label: "Returning Customers",
            value: customers.filter((item) => item.totalBookings > 1).length,
            icon: UserCheck,
            color: "text-emerald-500",
        },
        {
            label: "Total Appointments",
            value: appointments.length,
            icon: CalendarDays,
            color: "text-blue-500",
        },
        {
            label: "Completed Bookings",
            value: appointments.filter((item) => item.status === "Completed").length,
            icon: CheckCircle2,
            color: "text-purple-500",
        },
    ];

    return (
        <div className="min-h-screen space-y-7 bg-[var(--background)] p-4 text-[var(--foreground)] sm:p-6 lg:p-8">

            <div className="flex flex-col justify-between gap-4 sm:flex-row sm:items-center">
                <div>
                    <p className="mb-2 text-xs font-semibold uppercase tracking-[0.25em] text-[#C6A56B]">
                        Relationship Management
                    </p>
                    <h1 className="text-2xl font-semibold sm:text-3xl">
                        Customers
                    </h1>
                    <p className="mt-2 text-sm text-[var(--muted)]">
                        Manage customer information and appointment history.
                    </p>
                </div>

                <div className="flex items-center gap-2 rounded-xl border border-[var(--border)] bg-[var(--surface)] px-4 py-3 text-sm text-[var(--muted)]">
                    <Users size={17} />
                    {customers.length} Customers
                </div>
            </div>

            <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 xl:grid-cols-4">
                {stats.map((stat) => {
                    const Icon = stat.icon;

                    return (
                        <div
                            key={stat.label}
                            className="rounded-2xl border border-[var(--border)] bg-[var(--surface)] p-5"
                        >
                            <div className="flex items-center justify-between">
                                <span className="text-sm text-[var(--muted)]">
                                    {stat.label}
                                </span>
                                <Icon size={20} className={stat.color} />
                            </div>
                            <p className="mt-4 text-3xl font-semibold">
                                {stat.value}
                            </p>
                        </div>
                    );
                })}
            </div>

            <div className="rounded-2xl border border-[var(--border)] bg-[var(--surface)]">
                <div className="flex flex-col gap-4 border-b border-[var(--border)] p-5 lg:flex-row lg:items-center lg:justify-between">
                    <div>
                        <h2 className="text-lg font-semibold">Customer Directory</h2>
                        <p className="mt-1 text-sm text-[var(--muted)]">
                            Customers are automatically collected from appointments.
                        </p>
                    </div>

                    <div className="flex flex-col gap-3 sm:flex-row">
                        <div className="relative">
                            <Search
                                size={17}
                                className="absolute left-3 top-1/2 -translate-y-1/2 text-[var(--muted)]"
                            />
                            <input
                                value={search}
                                onChange={(e) => setSearch(e.target.value)}
                                placeholder="Search customers..."
                                className="w-full rounded-xl border border-[var(--border)] bg-[var(--background)] py-2.5 pl-10 pr-4 text-sm outline-none focus:border-[#C6A56B] sm:w-64"
                            />
                        </div>

                        <select
                            value={filter}
                            onChange={(e) => setFilter(e.target.value)}
                            className="rounded-xl border border-[var(--border)] bg-[var(--background)] px-4 py-2.5 text-sm outline-none focus:border-[#C6A56B]"
                        >
                            <option value="All">All Customers</option>
                            <option value="New">New Customers</option>
                            <option value="Returning">Returning Customers</option>
                        </select>
                    </div>
                </div>

                <div className="overflow-x-auto">
                    <table className="w-full min-w-[850px] text-left">
                        <thead>
                            <tr className="border-b border-[var(--border)] text-xs uppercase tracking-wider text-[var(--muted)]">
                                <th className="px-5 py-4 font-medium">Customer</th>
                                <th className="px-5 py-4 font-medium">Contact</th>
                                <th className="px-5 py-4 font-medium">Bookings</th>
                                <th className="px-5 py-4 font-medium">Completed</th>
                                <th className="px-5 py-4 font-medium">Last Appointment</th>
                                <th className="px-5 py-4 text-right font-medium">Action</th>
                            </tr>
                        </thead>

                        <tbody>
                            {filteredCustomers.map((customer) => (
                                <tr
                                    key={customer.id}
                                    className="border-b border-[var(--border)] last:border-0 hover:bg-[var(--background)]"
                                >
                                    <td className="px-5 py-4">
                                        <div className="flex items-center gap-3">
                                            <div className="flex h-10 w-10 shrink-0 items-center justify-center rounded-full bg-[#C6A56B]/15 font-semibold text-[#C6A56B]">
                                                {customer.name
                                                    .split(" ")
                                                    .map((part) => part[0])
                                                    .slice(0, 2)
                                                    .join("")
                                                    .toUpperCase()}
                                            </div>
                                            <div>
                                                <p className="font-medium">{customer.name}</p>
                                                <p className="mt-1 text-xs text-[var(--muted)]">
                                                    {customer.totalBookings > 1 ? "Returning customer" : "New customer"}
                                                </p>
                                            </div>
                                        </div>
                                    </td>

                                    <td className="px-5 py-4">
                                        <p className="flex items-center gap-2 text-sm">
                                            <Mail size={14} className="text-[var(--muted)]" />
                                            {customer.email}
                                        </p>
                                        <p className="mt-2 flex items-center gap-2 text-xs text-[var(--muted)]">
                                            <Phone size={13} />
                                            {customer.phone}
                                        </p>
                                    </td>

                                    <td className="px-5 py-4 font-medium">
                                        {customer.totalBookings}
                                    </td>

                                    <td className="px-5 py-4">
                                        <span className="text-emerald-500">
                                            {customer.completed}
                                        </span>
                                    </td>

                                    <td className="px-5 py-4 text-sm text-[var(--muted)]">
                                        {formatDate(customer.lastVisit)}
                                    </td>

                                    <td className="px-5 py-4 text-right">
                                        <button
                                            onClick={() => setSelectedCustomer(customer)}
                                            className="inline-flex items-center gap-2 rounded-lg border border-[var(--border)] px-3 py-2 text-sm transition hover:border-[#C6A56B] hover:text-[#C6A56B]"
                                        >
                                            <Eye size={15} />
                                            View
                                        </button>
                                    </td>
                                </tr>
                            ))}

                            {filteredCustomers.length === 0 && (
                                <tr>
                                    <td colSpan={6} className="px-5 py-16 text-center">
                                        <UserRound
                                            size={35}
                                            className="mx-auto mb-3 text-[var(--muted)]"
                                        />
                                        <p className="font-medium">No customers found</p>
                                        <p className="mt-1 text-sm text-[var(--muted)]">
                                            Customers will appear here when appointments are created.
                                        </p>
                                    </td>
                                </tr>
                            )}
                        </tbody>
                    </table>
                </div>

                <div className="border-t border-[var(--border)] px-5 py-4 text-xs text-[var(--muted)]">
                    Showing {filteredCustomers.length} of {customers.length} customers
                </div>
            </div>

            {selectedCustomer && (
                <div
                    className="fixed inset-0 z-[100] flex items-center justify-center bg-black/70 p-3 backdrop-blur-sm sm:p-6"
                    onClick={() => setSelectedCustomer(null)}
                >
                    <div
                        className="max-h-[90vh] w-full max-w-3xl overflow-y-auto rounded-2xl border border-[var(--border)] bg-[var(--surface)] shadow-2xl"
                        onClick={(e) => e.stopPropagation()}
                    >
                        <div className="sticky top-0 z-10 flex items-center justify-between border-b border-[var(--border)] bg-[var(--surface)] p-5">
                            <div>
                                <h2 className="text-lg font-semibold">Customer Details</h2>
                                <p className="mt-1 text-xs text-[var(--muted)]">
                                    Customer profile and booking history
                                </p>
                            </div>
                            <button
                                onClick={() => setSelectedCustomer(null)}
                                className="rounded-lg p-2 hover:bg-[var(--background)]"
                            >
                                <X size={20} />
                            </button>
                        </div>

                        <div className="space-y-6 p-5">
                            <div className="flex flex-col gap-4 sm:flex-row sm:items-center">
                                <div className="flex h-16 w-16 items-center justify-center rounded-2xl bg-[#C6A56B]/15 text-xl font-semibold text-[#C6A56B]">
                                    {selectedCustomer.name
                                        .split(" ")
                                        .map((part) => part[0])
                                        .slice(0, 2)
                                        .join("")
                                        .toUpperCase()}
                                </div>
                                <div>
                                    <h3 className="text-xl font-semibold">
                                        {selectedCustomer.name}
                                    </h3>
                                    <p className="mt-1 text-sm text-[var(--muted)]">
                                        {selectedCustomer.email}
                                    </p>
                                    <p className="mt-1 text-sm text-[var(--muted)]">
                                        {selectedCustomer.phone}
                                    </p>
                                </div>
                            </div>

                            <div className="grid grid-cols-2 gap-3 sm:grid-cols-4">
                                {[
                                    ["Total Bookings", selectedCustomer.totalBookings],
                                    ["Completed", selectedCustomer.completed],
                                    ["Upcoming / Active", selectedCustomer.pending],
                                    ["Cancelled", selectedCustomer.cancelled],
                                ].map(([label, value]) => (
                                    <div
                                        key={label}
                                        className="rounded-xl border border-[var(--border)] bg-[var(--background)] p-4"
                                    >
                                        <p className="text-xs text-[var(--muted)]">{label}</p>
                                        <p className="mt-2 text-2xl font-semibold">{value}</p>
                                    </div>
                                ))}
                            </div>

                            <div>
                                <div className="mb-4 flex items-center justify-between">
                                    <h3 className="font-semibold">Appointment History</h3>
                                    <span className="text-xs text-[var(--muted)]">
                                        {selectedCustomer.bookings.length} records
                                    </span>
                                </div>

                                <div className="space-y-3">
                                    {selectedCustomer.bookings.map((booking) => (
                                        <div
                                            key={booking.id}
                                            className="rounded-xl border border-[var(--border)] bg-[var(--background)] p-4"
                                        >
                                            <div className="flex flex-col justify-between gap-3 sm:flex-row sm:items-center">
                                                <div>
                                                    <p className="font-medium">{booking.service}</p>
                                                    <p className="mt-1 text-xs text-[var(--muted)]">
                                                        {booking.id}
                                                    </p>
                                                </div>

                                                <span
                                                    className={`w-fit rounded-full px-3 py-1 text-xs font-medium ${statusStyles[booking.status] || statusStyles.Pending}`}
                                                >
                                                    {booking.status}
                                                </span>
                                            </div>

                                            <div className="mt-4 flex flex-wrap gap-x-5 gap-y-2 text-xs text-[var(--muted)]">
                                                <span className="flex items-center gap-1.5">
                                                    <CalendarDays size={14} />
                                                    {formatDate(booking.date)}
                                                </span>
                                                <span className="flex items-center gap-1.5">
                                                    <Clock3 size={14} />
                                                    {booking.time}
                                                </span>
                                                {booking.assignedStaff && (
                                                    <span>
                                                        Staff: {booking.assignedStaff.name}
                                                    </span>
                                                )}
                                            </div>
                                        </div>
                                    ))}
                                </div>
                            </div>

                            <div className="flex justify-end">
                                <button
                                    onClick={() => setSelectedCustomer(null)}
                                    className="rounded-xl bg-[#C6A56B] px-5 py-2.5 text-sm font-semibold text-black transition hover:bg-[#d6b77d]"
                                >
                                    Close Details
                                </button>
                            </div>
                        </div>
                    </div>
                </div>
            )}
        </div>
    );
}
