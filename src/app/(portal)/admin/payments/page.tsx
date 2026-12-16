
"use client";

import { FormEvent, useEffect, useMemo, useState } from "react";
import {
    Search,
    Plus,
    X,
    IndianRupee,
    CreditCard,
    Wallet,
    CheckCircle2,
    Clock3,
    RefreshCcw,
    Eye,
    Trash2,
    Receipt,
} from "lucide-react";
import toast from "react-hot-toast";

import {
    addPayment,
    deletePayment,
    getPayments,
    subscribeToPayments,
    updatePayment,
    type SalonPayment,
    type PaymentMethod,
    type PaymentStatus,
} from "@/lib/payments";

import {
    getAppointments,
    subscribeToAppointments,
    type Appointment,
} from "@/lib/appointments";

const statusStyles: Record<PaymentStatus, string> = {
    Pending: "bg-amber-500/10 text-amber-500",
    Paid: "bg-emerald-500/10 text-emerald-500",
    Failed: "bg-red-500/10 text-red-500",
    Refunded: "bg-purple-500/10 text-purple-500",
};

const currency = (amount: number) =>
    `₹${amount.toLocaleString("en-IN")}`;

const formatDate = (date: string) =>
    new Date(date).toLocaleDateString("en-IN", {
        day: "2-digit",
        month: "short",
        year: "numeric",
    });

const EMPTY_FORM = {
    appointmentId: "",
    customerName: "",
    customerEmail: "",
    service: "",
    amount: "",
    method: "UPI" as PaymentMethod,
    status: "Pending" as PaymentStatus,
    reference: "",
    note: "",
};

export default function AdminPaymentsPage() {
    const [payments, setPayments] = useState<SalonPayment[]>([]);
    const [appointments, setAppointments] = useState<Appointment[]>([]);
    const [search, setSearch] = useState("");
    const [filter, setFilter] = useState("All");
    const [modalOpen, setModalOpen] = useState(false);
    const [selectedPayment, setSelectedPayment] = useState<SalonPayment | null>(null);
    const [deletingPayment, setDeletingPayment] = useState<SalonPayment | null>(null);
    const [form, setForm] = useState(EMPTY_FORM);

    useEffect(() => {
        const refreshPayments = () => setPayments(getPayments());
        const refreshAppointments = () => setAppointments(getAppointments());

        refreshPayments();
        refreshAppointments();

        const unsubscribePayments = subscribeToPayments(refreshPayments);
        const unsubscribeAppointments = subscribeToAppointments(refreshAppointments);

        return () => {
            unsubscribePayments();
            unsubscribeAppointments();
        };
    }, []);

    const filteredPayments = useMemo(() => {
        const query = search.trim().toLowerCase();

        return payments.filter((payment) => {
            const matchesSearch =
                !query ||
                payment.id.toLowerCase().includes(query) ||
                payment.customerName.toLowerCase().includes(query) ||
                payment.customerEmail.toLowerCase().includes(query) ||
                payment.service.toLowerCase().includes(query) ||
                payment.appointmentId.toLowerCase().includes(query) ||
                payment.reference.toLowerCase().includes(query);

            const matchesFilter =
                filter === "All" || payment.status === filter;

            return matchesSearch && matchesFilter;
        });
    }, [payments, search, filter]);

    const totalCollected = payments
        .filter((item) => item.status === "Paid")
        .reduce((sum, item) => sum + item.amount, 0);

    const pendingAmount = payments
        .filter((item) => item.status === "Pending")
        .reduce((sum, item) => sum + item.amount, 0);

    const refundedAmount = payments
        .filter((item) => item.status === "Refunded")
        .reduce((sum, item) => sum + item.amount, 0);

    const stats = [
        {
            label: "Total Collected",
            value: currency(totalCollected),
            icon: IndianRupee,
            color: "text-emerald-500",
        },
        {
            label: "Pending Payments",
            value: currency(pendingAmount),
            icon: Clock3,
            color: "text-amber-500",
        },
        {
            label: "Refunded Amount",
            value: currency(refundedAmount),
            icon: RefreshCcw,
            color: "text-purple-500",
        },
        {
            label: "Total Transactions",
            value: payments.length,
            icon: Receipt,
            color: "text-[#C6A56B]",
        },
    ];

    const openAddModal = () => {
        setForm(EMPTY_FORM);
        setModalOpen(true);
    };

    const handleAppointmentSelect = (appointmentId: string) => {
        const appointment = appointments.find(
            (item) => item.id === appointmentId
        );

        if (!appointment) {
            setForm((previous) => ({
                ...previous,
                appointmentId: "",
            }));
            return;
        }

        setForm((previous) => ({
            ...previous,
            appointmentId,
            customerName: appointment.name,
            customerEmail: appointment.email,
            service: appointment.service,
        }));
    };

    const handleSubmit = (event: FormEvent<HTMLFormElement>) => {
        event.preventDefault();

        const amount = Number(form.amount);

        if (!form.customerName.trim()) {
            toast.error("Please enter customer name.");
            return;
        }

        if (!form.service.trim()) {
            toast.error("Please enter service details.");
            return;
        }

        if (!Number.isFinite(amount) || amount <= 0) {
            toast.error("Enter a valid payment amount.");
            return;
        }

        addPayment({
            appointmentId: form.appointmentId || "MANUAL",
            customerName: form.customerName.trim(),
            customerEmail: form.customerEmail.trim(),
            service: form.service.trim(),
            amount,
            method: form.method,
            status: form.status,
            reference: form.reference.trim(),
            note: form.note.trim(),
        });

        toast.success("Payment record created.");
        setModalOpen(false);
        setForm(EMPTY_FORM);
    };

    const changeStatus = (
        payment: SalonPayment,
        status: PaymentStatus
    ) => {
        if (payment.status === "Refunded") {
            toast.error("A refunded record cannot be changed.");
            return;
        }

        updatePayment(payment.id, { status });
        setSelectedPayment(null);
        toast.success(`Payment marked as ${status.toLowerCase()}.`);
    };

    const confirmDelete = () => {
        if (!deletingPayment) return;

        deletePayment(deletingPayment.id);
        setDeletingPayment(null);
        setSelectedPayment(null);
        toast.success("Payment record deleted.");
    };

    return (
        <div className="min-h-screen space-y-7 bg-[var(--background)] p-4 text-[var(--foreground)] sm:p-6 lg:p-8">
            <div className="flex flex-col justify-between gap-4 sm:flex-row sm:items-center">
                <div>
                    <p className="mb-2 text-xs font-semibold uppercase tracking-[0.25em] text-[#C6A56B]">
                        Financial Management
                    </p>
                    <h1 className="text-2xl font-semibold sm:text-3xl">
                        Payments
                    </h1>
                    <p className="mt-2 text-sm text-[var(--muted)]">
                        Track and manage your salon payment records.
                    </p>
                </div>

                <button
                    onClick={openAddModal}
                    className="inline-flex items-center justify-center gap-2 rounded-xl bg-[#C6A56B] px-5 py-3 text-sm font-semibold text-black transition hover:bg-[#d6b77d]"
                >
                    <Plus size={18} />
                    Add Payment Record
                </button>
            </div>

            <div className="rounded-xl border border-amber-500/20 bg-amber-500/5 px-4 py-3 text-xs leading-5 text-[var(--muted)]">
                Demo mode: These are local payment records only. No real payment,
                gateway settlement or refund is processed.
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
                            <p className="mt-4 text-2xl font-semibold">{stat.value}</p>
                        </div>
                    );
                })}
            </div>

            <div className="rounded-2xl border border-[var(--border)] bg-[var(--surface)]">
                <div className="flex flex-col gap-4 border-b border-[var(--border)] p-5 lg:flex-row lg:items-center lg:justify-between">
                    <div>
                        <h2 className="text-lg font-semibold">Transaction Records</h2>
                        <p className="mt-1 text-sm text-[var(--muted)]">
                            {filteredPayments.length} records found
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
                                placeholder="Search transactions..."
                                className="w-full rounded-xl border border-[var(--border)] bg-[var(--background)] py-2.5 pl-10 pr-4 text-sm outline-none focus:border-[#C6A56B] sm:w-64"
                            />
                        </div>

                        <select
                            value={filter}
                            onChange={(e) => setFilter(e.target.value)}
                            className="rounded-xl border border-[var(--border)] bg-[var(--background)] px-4 py-2.5 text-sm outline-none focus:border-[#C6A56B]"
                        >
                            <option value="All">All Payments</option>
                            <option value="Paid">Paid</option>
                            <option value="Pending">Pending</option>
                            <option value="Failed">Failed</option>
                            <option value="Refunded">Refunded</option>
                        </select>
                    </div>
                </div>

                <div className="overflow-x-auto">
                    <table className="w-full min-w-[850px] text-left">
                        <thead>
                            <tr className="border-b border-[var(--border)] text-xs uppercase tracking-wider text-[var(--muted)]">
                                <th className="px-5 py-4 font-medium">Transaction</th>
                                <th className="px-5 py-4 font-medium">Customer</th>
                                <th className="px-5 py-4 font-medium">Method</th>
                                <th className="px-5 py-4 font-medium">Date</th>
                                <th className="px-5 py-4 font-medium">Amount</th>
                                <th className="px-5 py-4 font-medium">Status</th>
                                <th className="px-5 py-4 text-right font-medium">Action</th>
                            </tr>
                        </thead>

                        <tbody>
                            {filteredPayments.map((payment) => (
                                <tr
                                    key={payment.id}
                                    className="border-b border-[var(--border)] last:border-0 hover:bg-[var(--background)]"
                                >
                                    <td className="px-5 py-4">
                                        <p className="text-sm font-semibold">{payment.id}</p>
                                        <p className="mt-1 text-xs text-[var(--muted)]">
                                            {payment.appointmentId === "MANUAL"
                                                ? "Manual record"
                                                : payment.appointmentId}
                                        </p>
                                    </td>

                                    <td className="px-5 py-4">
                                        <p className="text-sm font-medium">
                                            {payment.customerName}
                                        </p>
                                        <p className="mt-1 text-xs text-[var(--muted)]">
                                            {payment.service}
                                        </p>
                                    </td>

                                    <td className="px-5 py-4 text-sm">
                                        {payment.method}
                                    </td>

                                    <td className="px-5 py-4 text-sm text-[var(--muted)]">
                                        {formatDate(payment.createdAt)}
                                    </td>

                                    <td className="px-5 py-4 text-sm font-semibold">
                                        {currency(payment.amount)}
                                    </td>

                                    <td className="px-5 py-4">
                                        <span
                                            className={`rounded-full px-3 py-1.5 text-xs font-semibold ${statusStyles[payment.status]}`}
                                        >
                                            {payment.status}
                                        </span>
                                    </td>

                                    <td className="px-5 py-4 text-right">
                                        <button
                                            onClick={() => setSelectedPayment(payment)}
                                            className="inline-flex items-center gap-2 rounded-lg border border-[var(--border)] px-3 py-2 text-xs hover:border-[#C6A56B] hover:text-[#C6A56B]"
                                        >
                                            <Eye size={14} />
                                            View
                                        </button>
                                    </td>
                                </tr>
                            ))}

                            {filteredPayments.length === 0 && (
                                <tr>
                                    <td colSpan={7} className="px-5 py-16 text-center">
                                        <Wallet
                                            size={36}
                                            className="mx-auto mb-3 text-[var(--muted)]"
                                        />
                                        <p className="font-medium">No payment records found</p>
                                        <p className="mt-1 text-sm text-[var(--muted)]">
                                            Add a payment record to get started.
                                        </p>
                                    </td>
                                </tr>
                            )}
                        </tbody>
                    </table>
                </div>
            </div>

            {modalOpen && (
                <div
                    className="fixed inset-0 z-[100] flex items-center justify-center bg-black/70 p-3 backdrop-blur-sm sm:p-6"
                    onMouseDown={(e) => {
                        if (e.target === e.currentTarget) setModalOpen(false);
                    }}
                >
                    <div className="max-h-[92vh] w-full max-w-xl overflow-y-auto rounded-2xl border border-[var(--border)] bg-[var(--surface)] shadow-2xl">
                        <div className="flex items-center justify-between border-b border-[var(--border)] p-5">
                            <div>
                                <h2 className="text-lg font-semibold">Add Payment Record</h2>
                                <p className="mt-1 text-xs text-[var(--muted)]">
                                    Create a local payment entry.
                                </p>
                            </div>
                            <button
                                onClick={() => setModalOpen(false)}
                                className="rounded-lg p-2 hover:bg-[var(--background)]"
                            >
                                <X size={19} />
                            </button>
                        </div>

                        <form onSubmit={handleSubmit} className="space-y-4 p-5">
                            <div>
                                <label className="mb-2 block text-sm font-medium">
                                    Link Appointment
                                </label>
                                <select
                                    value={form.appointmentId}
                                    onChange={(e) => handleAppointmentSelect(e.target.value)}
                                    className="w-full rounded-xl border border-[var(--border)] bg-[var(--background)] px-4 py-3 text-sm outline-none focus:border-[#C6A56B]"
                                >
                                    <option value="">Manual / No appointment</option>
                                    {appointments.map((appointment) => (
                                        <option key={appointment.id} value={appointment.id}>
                                            {appointment.id} · {appointment.name} · {appointment.service}
                                        </option>
                                    ))}
                                </select>
                            </div>

                            <div>
                                <label className="mb-2 block text-sm font-medium">
                                    Customer Name *
                                </label>
                                <input
                                    required
                                    value={form.customerName}
                                    onChange={(e) => setForm({ ...form, customerName: e.target.value })}
                                    placeholder="Customer name"
                                    className="w-full rounded-xl border border-[var(--border)] bg-[var(--background)] px-4 py-3 text-sm outline-none focus:border-[#C6A56B]"
                                />
                            </div>

                            <div>
                                <label className="mb-2 block text-sm font-medium">
                                    Customer Email
                                </label>
                                <input
                                    type="email"
                                    value={form.customerEmail}
                                    onChange={(e) => setForm({ ...form, customerEmail: e.target.value })}
                                    placeholder="customer@example.com"
                                    className="w-full rounded-xl border border-[var(--border)] bg-[var(--background)] px-4 py-3 text-sm outline-none focus:border-[#C6A56B]"
                                />
                            </div>

                            <div>
                                <label className="mb-2 block text-sm font-medium">
                                    Service *
                                </label>
                                <input
                                    required
                                    value={form.service}
                                    onChange={(e) => setForm({ ...form, service: e.target.value })}
                                    placeholder="Service name"
                                    className="w-full rounded-xl border border-[var(--border)] bg-[var(--background)] px-4 py-3 text-sm outline-none focus:border-[#C6A56B]"
                                />
                            </div>

                            <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
                                <div>
                                    <label className="mb-2 block text-sm font-medium">
                                        Amount (₹) *
                                    </label>
                                    <input
                                        required
                                        type="number"
                                        min="1"
                                        value={form.amount}
                                        onChange={(e) => setForm({ ...form, amount: e.target.value })}
                                        placeholder="799"
                                        className="w-full rounded-xl border border-[var(--border)] bg-[var(--background)] px-4 py-3 text-sm outline-none focus:border-[#C6A56B]"
                                    />
                                </div>

                                <div>
                                    <label className="mb-2 block text-sm font-medium">
                                        Payment Method
                                    </label>
                                    <select
                                        value={form.method}
                                        onChange={(e) => setForm({ ...form, method: e.target.value as PaymentMethod })}
                                        className="w-full rounded-xl border border-[var(--border)] bg-[var(--background)] px-4 py-3 text-sm outline-none focus:border-[#C6A56B]"
                                    >
                                        <option value="UPI">UPI</option>
                                        <option value="Cash">Cash</option>
                                        <option value="Card">Card</option>
                                        <option value="Online">Online</option>
                                    </select>
                                </div>

                                <div>
                                    <label className="mb-2 block text-sm font-medium">
                                        Payment Status
                                    </label>
                                    <select
                                        value={form.status}
                                        onChange={(e) => setForm({ ...form, status: e.target.value as PaymentStatus })}
                                        className="w-full rounded-xl border border-[var(--border)] bg-[var(--background)] px-4 py-3 text-sm outline-none focus:border-[#C6A56B]"
                                    >
                                        <option value="Pending">Pending</option>
                                        <option value="Paid">Paid</option>
                                        <option value="Failed">Failed</option>
                                    </select>
                                </div>

                                <div>
                                    <label className="mb-2 block text-sm font-medium">
                                        Reference ID
                                    </label>
                                    <input
                                        value={form.reference}
                                        onChange={(e) => setForm({ ...form, reference: e.target.value })}
                                        placeholder="Optional reference"
                                        className="w-full rounded-xl border border-[var(--border)] bg-[var(--background)] px-4 py-3 text-sm outline-none focus:border-[#C6A56B]"
                                    />
                                </div>
                            </div>

                            <div>
                                <label className="mb-2 block text-sm font-medium">
                                    Internal Note
                                </label>
                                <textarea
                                    rows={2}
                                    value={form.note}
                                    onChange={(e) => setForm({ ...form, note: e.target.value })}
                                    placeholder="Optional payment note..."
                                    className="w-full resize-none rounded-xl border border-[var(--border)] bg-[var(--background)] px-4 py-3 text-sm outline-none focus:border-[#C6A56B]"
                                />
                            </div>

                            <div className="flex flex-col-reverse justify-end gap-3 border-t border-[var(--border)] pt-5 sm:flex-row">
                                <button
                                    type="button"
                                    onClick={() => setModalOpen(false)}
                                    className="rounded-xl border border-[var(--border)] px-5 py-3 text-sm"
                                >
                                    Cancel
                                </button>
                                <button
                                    type="submit"
                                    className="rounded-xl bg-[#C6A56B] px-6 py-3 text-sm font-semibold text-black hover:bg-[#d6b77d]"
                                >
                                    Save Payment Record
                                </button>
                            </div>
                        </form>
                    </div>
                </div>
            )}

            {selectedPayment && (
                <div
                    className="fixed inset-0 z-[100] flex items-center justify-center bg-black/70 p-4 backdrop-blur-sm"
                    onClick={() => setSelectedPayment(null)}
                >
                    <div
                        className="w-full max-w-lg rounded-2xl border border-[var(--border)] bg-[var(--surface)] p-6 shadow-2xl"
                        onClick={(e) => e.stopPropagation()}
                    >
                        <div className="mb-6 flex items-start justify-between">
                            <div>
                                <p className="text-xs font-semibold uppercase tracking-wider text-[#C6A56B]">
                                    Payment Details
                                </p>
                                <h2 className="mt-2 text-xl font-semibold">
                                    {selectedPayment.id}
                                </h2>
                            </div>
                            <button
                                onClick={() => setSelectedPayment(null)}
                                className="rounded-lg p-2 hover:bg-[var(--background)]"
                            >
                                <X size={19} />
                            </button>
                        </div>

                        <div className="rounded-xl bg-[var(--background)] p-5 text-center">
                            <p className="text-xs text-[var(--muted)]">Recorded Amount</p>
                            <p className="mt-2 text-3xl font-semibold">
                                {currency(selectedPayment.amount)}
                            </p>
                            <span
                                className={`mt-3 inline-flex rounded-full px-3 py-1.5 text-xs font-semibold ${statusStyles[selectedPayment.status]}`}
                            >
                                {selectedPayment.status}
                            </span>
                        </div>

                        <div className="my-5 space-y-3 text-sm">
                            <div className="flex justify-between gap-3">
                                <span className="text-[var(--muted)]">Customer</span>
                                <span className="text-right font-medium">
                                    {selectedPayment.customerName}
                                </span>
                            </div>
                            <div className="flex justify-between gap-3">
                                <span className="text-[var(--muted)]">Service</span>
                                <span className="text-right">{selectedPayment.service}</span>
                            </div>
                            <div className="flex justify-between gap-3">
                                <span className="text-[var(--muted)]">Appointment</span>
                                <span className="text-right">{selectedPayment.appointmentId}</span>
                            </div>
                            <div className="flex justify-between gap-3">
                                <span className="text-[var(--muted)]">Method</span>
                                <span>{selectedPayment.method}</span>
                            </div>
                            <div className="flex justify-between gap-3">
                                <span className="text-[var(--muted)]">Reference</span>
                                <span>{selectedPayment.reference || "—"}</span>
                            </div>
                            <div className="flex justify-between gap-3">
                                <span className="text-[var(--muted)]">Created</span>
                                <span>{formatDate(selectedPayment.createdAt)}</span>
                            </div>
                            {selectedPayment.note && (
                                <div className="rounded-xl border border-[var(--border)] p-3">
                                    <p className="mb-1 text-xs text-[var(--muted)]">Internal Note</p>
                                    {selectedPayment.note}
                                </div>
                            )}
                        </div>

                        {selectedPayment.status !== "Refunded" && (
                            <div className="grid grid-cols-1 gap-2 border-t border-[var(--border)] pt-5 sm:grid-cols-2">
                                {selectedPayment.status !== "Paid" && (
                                    <button
                                        onClick={() => changeStatus(selectedPayment, "Paid")}
                                        className="rounded-xl bg-emerald-600 px-3 py-3 text-sm font-semibold text-white hover:bg-emerald-700"
                                    >
                                        Mark as Paid
                                    </button>
                                )}

                                {selectedPayment.status !== "Failed" && (
                                    <button
                                        onClick={() => changeStatus(selectedPayment, "Failed")}
                                        className="rounded-xl border border-red-500/30 px-3 py-3 text-sm font-medium text-red-500 hover:bg-red-500/10"
                                    >
                                        Mark as Failed
                                    </button>
                                )}

                                {selectedPayment.status === "Paid" && (
                                    <button
                                        onClick={() => changeStatus(selectedPayment, "Refunded")}
                                        className="rounded-xl border border-purple-500/30 px-3 py-3 text-sm font-medium text-purple-500 hover:bg-purple-500/10 sm:col-span-2"
                                    >
                                        Mark as Refunded (Demo)
                                    </button>
                                )}
                            </div>
                        )}

                        <div className="mt-4 flex justify-between gap-3">
                            <button
                                onClick={() => setDeletingPayment(selectedPayment)}
                                className="inline-flex items-center gap-2 rounded-xl border border-red-500/30 px-4 py-2.5 text-sm text-red-500 hover:bg-red-500/10"
                            >
                                <Trash2 size={15} />
                                Delete Record
                            </button>
                            <button
                                onClick={() => setSelectedPayment(null)}
                                className="rounded-xl border border-[var(--border)] px-5 py-2.5 text-sm"
                            >
                                Close
                            </button>
                        </div>
                    </div>
                </div>
            )}

            {deletingPayment && (
                <div className="fixed inset-0 z-[120] flex items-center justify-center bg-black/70 p-4">
                    <div className="w-full max-w-sm rounded-2xl border border-[var(--border)] bg-[var(--surface)] p-6">
                        <h2 className="text-lg font-semibold">Delete Payment Record?</h2>
                        <p className="mt-2 text-sm text-[var(--muted)]">
                            This removes the local record from the demo payment list.
                            It does not reverse an actual transaction.
                        </p>
                        <div className="mt-6 flex justify-end gap-3">
                            <button
                                onClick={() => setDeletingPayment(null)}
                                className="rounded-xl border border-[var(--border)] px-4 py-2.5 text-sm"
                            >
                                Cancel
                            </button>
                            <button
                                onClick={confirmDelete}
                                className="rounded-xl bg-red-500 px-4 py-2.5 text-sm font-semibold text-white"
                            >
                                Delete
                            </button>
                        </div>
                    </div>
                </div>
            )}
        </div>
    );
}
