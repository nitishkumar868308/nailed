
"use client";

import { useEffect, useMemo, useState, type FormEvent } from "react";
import {
    CalendarDays,
    Clock3,
    Search,
    Plus,
    Eye,
    CheckCircle2,
    XCircle,
    RefreshCw,
    UserRound,
    Phone,
    Mail,
    X,
    History,
    ClipboardList,
    CalendarCheck,
    AlertCircle,
    Scissors,
    UserPlus,
} from "lucide-react";
import toast from "react-hot-toast";
import {
    getStaffMembers,
    subscribeToStaff,
    type StaffMember,
} from "@/lib/staff";

import {
    getAppointments,
    createAppointment,
    updateAppointmentStatus,
    updateAppointmentDetails,
    subscribeToAppointments,
    type Appointment,
    type AppointmentStatus,
    type AppointmentActor,
} from "@/lib/appointments";

const ADMIN_ACTOR: AppointmentActor = {
    id: "admin-demo-001",
    name: "Studio Owner",
    email: "owner@nailedit.demo",
    role: "Admin",
};

// Demo staff accounts. Actual staff management will replace these.
const DEMO_STAFF = [
    {
        id: "staff-demo-001",
        name: "Olivia Martin",
        email: "olivia@nailedit.demo",
    },
    {
        id: "staff-demo-002",
        name: "Sophia Wilson",
        email: "sophia@nailedit.demo",
    },
    {
        id: "staff-demo-003",
        name: "Isabella Taylor",
        email: "isabella@nailedit.demo",
    },
];

const SERVICES = [
    "Signature Manicure",
    "Luxury Nail Extensions",
    "Creative Nail Art",
    "Luxury Pedicure",
    "Gel Polish",
    "Bridal Nail Experience",
];

const STATUSES: AppointmentStatus[] = [
    "Pending",
    "Confirmed",
    "Rejected",
    "In Progress",
    "Completed",
    "Cancelled",
];

type FilterStatus = "All" | AppointmentStatus;

const statusStyles: Record<AppointmentStatus, string> = {
    Pending: "bg-amber-500/10 text-amber-500 border-amber-500/20",
    Confirmed: "bg-emerald-500/10 text-emerald-500 border-emerald-500/20",
    Rejected: "bg-red-500/10 text-red-500 border-red-500/20",
    "In Progress": "bg-blue-500/10 text-blue-500 border-blue-500/20",
    Completed: "bg-violet-500/10 text-violet-500 border-violet-500/20",
    Cancelled: "bg-gray-500/10 text-gray-500 border-gray-500/20",
};

const inputClass =
    "mt-2 w-full rounded-sm border border-[var(--border)] bg-[var(--background)] px-4 py-3 text-sm text-[var(--foreground)] outline-none transition focus:border-[#C6A56B]";

function formatDate(date: string) {
    if (!date) return "—";

    const parsed = new Date(`${date}T00:00:00`);

    if (Number.isNaN(parsed.getTime())) return date;

    return parsed.toLocaleDateString("en-IN", {
        day: "2-digit",
        month: "short",
        year: "numeric",
    });
}

function formatDateTime(date: string) {
    const parsed = new Date(date);

    if (Number.isNaN(parsed.getTime())) return date;

    return parsed.toLocaleString("en-IN", {
        day: "2-digit",
        month: "short",
        year: "numeric",
        hour: "2-digit",
        minute: "2-digit",
    });
}

function getInitials(name: string) {
    return name
        .split(" ")
        .filter(Boolean)
        .slice(0, 2)
        .map((part) => part[0])
        .join("")
        .toUpperCase();
}

function StatCard({
    title,
    value,
    description,
    icon: Icon,
}: {
    title: string;
    value: number;
    description: string;
    icon: typeof CalendarDays;
}) {
    return (
        <div className="border border-[var(--border)] bg-[var(--surface)] p-5 sm:p-6">
            <div className="flex items-start justify-between gap-4">
                <div>
                    <p className="text-xs font-medium text-[var(--muted)]">
                        {title}
                    </p>
                    <p className="mt-3 text-3xl font-semibold tracking-tight">
                        {value.toString().padStart(2, "0")}
                    </p>
                    <p className="mt-2 text-xs text-[var(--muted)]">
                        {description}
                    </p>
                </div>

                <div className="flex h-11 w-11 items-center justify-center bg-[#C6A56B]/10 text-[#C6A56B]">
                    <Icon size={20} />
                </div>
            </div>
        </div>
    );
}

function StatusBadge({ status }: { status: AppointmentStatus }) {
    return (
        <span
            className={`inline-flex items-center rounded-full border px-3 py-1 text-[10px] font-semibold tracking-wide ${statusStyles[status]}`}
        >
            {status}
        </span>
    );
}

export default function AdminAppointmentsPage() {
    const [appointments, setAppointments] = useState<Appointment[]>([]);
    const [search, setSearch] = useState("");
    const [activeFilter, setActiveFilter] = useState<FilterStatus>("All");
    const [dateFilter, setDateFilter] = useState("");
    const [selectedId, setSelectedId] = useState<string | null>(null);

    const [createOpen, setCreateOpen] = useState(false);
    const [detailsOpen, setDetailsOpen] = useState(false);

    const [staffSelection, setStaffSelection] = useState("");
    const [rescheduleDate, setRescheduleDate] = useState("");
    const [rescheduleTime, setRescheduleTime] = useState("");
    const [adminNote, setAdminNote] = useState("");

    const [staffMembers, setStaffMembers] = useState<StaffMember[]>([]);

    const [form, setForm] = useState({
        name: "",
        email: "",
        phone: "",
        service: "",
        date: "",
        time: "",
        notes: "",
        staffId: "",
    });

    useEffect(() => {
        const refresh = () => {
            setAppointments(getAppointments());
        };

        refresh();

        return subscribeToAppointments(refresh);
    }, []);

    const selectedAppointment = appointments.find(
        (item) => item.id === selectedId
    ) ?? null;

    useEffect(() => {
        const refresh = () => setStaffMembers(getStaffMembers());

        refresh();
        return subscribeToStaff(refresh);
    }, []);

    const activeStaff = staffMembers.filter(
        (member) => member.status === "Active"
    );

    const today = new Date();
    const todayString = [
        today.getFullYear(),
        String(today.getMonth() + 1).padStart(2, "0"),
        String(today.getDate()).padStart(2, "0"),
    ].join("-");

    const stats = useMemo(() => {
        return {
            total: appointments.length,
            pending: appointments.filter(
                (item) => item.status === "Pending"
            ).length,
            confirmed: appointments.filter(
                (item) => item.status === "Confirmed"
            ).length,
            today: appointments.filter(
                (item) => item.date === todayString
            ).length,
        };
    }, [appointments, todayString]);

    const filteredAppointments = useMemo(() => {
        const query = search.trim().toLowerCase();

        return appointments
            .filter((item) => {
                const matchesSearch =
                    !query ||
                    item.name.toLowerCase().includes(query) ||
                    item.email.toLowerCase().includes(query) ||
                    item.phone.toLowerCase().includes(query) ||
                    item.service.toLowerCase().includes(query) ||
                    item.id.toLowerCase().includes(query);

                const matchesStatus =
                    activeFilter === "All" ||
                    item.status === activeFilter;

                const matchesDate =
                    !dateFilter || item.date === dateFilter;

                return matchesSearch && matchesStatus && matchesDate;
            })
            .sort((a, b) => {
                const dateA = new Date(`${a.date}T${a.time || "00:00"}`).getTime();
                const dateB = new Date(`${b.date}T${b.time || "00:00"}`).getTime();

                return dateA - dateB;
            });
    }, [appointments, search, activeFilter, dateFilter]);

    function changeStatus(
        appointment: Appointment,
        status: AppointmentStatus
    ) {
        if (appointment.status === status) return;

        const updated = updateAppointmentStatus(
            appointment.id,
            status,
            ADMIN_ACTOR,
            adminNote.trim() || `Status changed to ${status} by Studio Owner.`
        );

        if (!updated) {
            toast.error("Unable to update appointment.");
            return;
        }

        setAdminNote("");
        toast.success(`Appointment marked as ${status}.`);
    }

    function assignStaff(appointment: Appointment) {
        const staff = activeStaff.find(
            (item) => item.id === staffSelection
        );

        if (!staffSelection) {
            toast.error("Please select a staff member.");
            return;
        }

        if (!staff) return;

        const updated = updateAppointmentDetails(
            appointment.id,
            {
                assignedStaff: staff,
            },
            ADMIN_ACTOR,
            `Assigned to ${staff.name} (${staff.email}).`
        );

        if (!updated) {
            toast.error("Unable to assign staff.");
            return;
        }

        toast.success(`${staff.name} assigned successfully.`);
    }

    function saveReschedule(appointment: Appointment) {
        if (!rescheduleDate || !rescheduleTime) {
            toast.error("Please select a date and time.");
            return;
        }

        const updated = updateAppointmentDetails(
            appointment.id,
            {
                date: rescheduleDate,
                time: rescheduleTime,
            },
            ADMIN_ACTOR,
            `Appointment rescheduled from ${appointment.date} ${appointment.time} to ${rescheduleDate} ${rescheduleTime}.`
        );

        if (!updated) {
            toast.error("Unable to reschedule appointment.");
            return;
        }

        setRescheduleDate("");
        setRescheduleTime("");
        toast.success("Appointment rescheduled successfully.");
    }

    function handleCreateAppointment(event: FormEvent<HTMLFormElement>) {
        event.preventDefault();

        if (
            !form.name.trim() ||
            !form.email.trim() ||
            !form.phone.trim() ||
            !form.service ||
            !form.date ||
            !form.time
        ) {
            toast.error("Please fill all required fields.");
            return;
        }

        if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(form.email.trim())) {
            toast.error("Please enter a valid email address.");
            return;
        }

        if (!/^[6-9]\d{9}$/.test(form.phone.trim())) {
            toast.error("Enter a valid 10-digit mobile number.");
            return;
        }

        if (form.date < todayString) {
            toast.error("Appointment date cannot be in the past.");
            return;
        }

        const assignedStaff = activeStaff.find(
            (item) => item.id === form.staffId
        );

        try {
            createAppointment(
                {
                    name: form.name.trim(),
                    email: form.email.trim().toLowerCase(),
                    phone: form.phone.trim(),
                    service: form.service,
                    date: form.date,
                    time: form.time,
                    notes: form.notes.trim(),
                    status: "Confirmed",
                    source: "Manual",
                    assignedStaff: assignedStaff
                        ? {
                            id: assignedStaff.id,
                            name: assignedStaff.name,
                            email: assignedStaff.email,
                        }
                        : undefined,
                },
                ADMIN_ACTOR
            );

            toast.success("Manual appointment created successfully.");

            setForm({
                name: "",
                email: "",
                phone: "",
                service: "",
                date: "",
                time: "",
                notes: "",
                staffId: "",
            });

            setCreateOpen(false);
        } catch (error) {
            console.error(error);
            toast.error("Unable to create appointment.");
        }
    }

    function openDetails(appointment: Appointment) {
        setSelectedId(appointment.id);
        setStaffSelection(appointment.assignedStaff?.id ?? "");
        setDetailsOpen(true);
    }

    const filterOptions: FilterStatus[] = [
        "All",
        "Pending",
        "Confirmed",
        "Rejected",
        "In Progress",
        "Completed",
        "Cancelled",
    ];

    return (
        <div className="space-y-8">
            {/* Page heading */}
            <div className="flex flex-col justify-between gap-5 sm:flex-row sm:items-end">
                <div>
                    <p className="text-[10px] font-semibold tracking-[0.3em] text-[#C6A56B]">
                        STUDIO MANAGEMENT
                    </p>

                    <h1 className="mt-3 font-serif text-3xl sm:text-4xl">
                        Appointments
                    </h1>

                    <p className="mt-3 max-w-xl text-sm leading-6 text-[var(--muted)]">
                        Manage bookings, update appointment status and keep track
                        of every customer visit.
                    </p>
                </div>

                <button
                    type="button"
                    onClick={() => setCreateOpen(true)}
                    className="inline-flex items-center justify-center gap-2 bg-[#C6A56B] px-5 py-3 text-sm font-semibold text-[#111] transition hover:bg-[#d8bb87]"
                >
                    <Plus size={17} />
                    Create Appointment
                </button>
            </div>

            {/* Stats */}
            <div className="grid gap-4 sm:grid-cols-2 xl:grid-cols-4">
                <StatCard
                    title="Total Appointments"
                    value={stats.total}
                    description="All saved bookings"
                    icon={CalendarDays}
                />

                <StatCard
                    title="Pending Requests"
                    value={stats.pending}
                    description="Waiting for a decision"
                    icon={AlertCircle}
                />

                <StatCard
                    title="Confirmed"
                    value={stats.confirmed}
                    description="Approved appointments"
                    icon={CalendarCheck}
                />

                <StatCard
                    title="Today's Appointments"
                    value={stats.today}
                    description="Scheduled for today"
                    icon={Clock3}
                />
            </div>

            {/* Filters */}
            <section className="border border-[var(--border)] bg-[var(--surface)] p-4 sm:p-5">
                <div className="flex flex-col gap-4 lg:flex-row">
                    <div className="relative flex-1">
                        <Search
                            size={17}
                            className="absolute left-4 top-1/2 -translate-y-1/2 text-[var(--muted)]"
                        />

                        <input
                            value={search}
                            onChange={(event) => setSearch(event.target.value)}
                            placeholder="Search customer, email, phone, service or ID..."
                            className="w-full border border-[var(--border)] bg-[var(--background)] py-3 pl-11 pr-4 text-sm outline-none focus:border-[#C6A56B]"
                        />
                    </div>

                    <div className="flex items-center gap-2 border border-[var(--border)] bg-[var(--background)] px-3">
                        <CalendarDays size={16} className="text-[var(--muted)]" />
                        <input
                            type="date"
                            value={dateFilter}
                            onChange={(event) => setDateFilter(event.target.value)}
                            className="min-w-0 bg-transparent py-3 text-xs text-[var(--foreground)] outline-none"
                        />
                    </div>

                    <button
                        type="button"
                        onClick={() => {
                            setSearch("");
                            setDateFilter("");
                            setActiveFilter("All");
                        }}
                        className="inline-flex items-center justify-center gap-2 border border-[var(--border)] px-4 py-3 text-xs text-[var(--muted)] transition hover:border-[#C6A56B] hover:text-[#C6A56B]"
                    >
                        <RefreshCw size={14} />
                        Reset
                    </button>
                </div>

                <div className="mt-5 flex gap-2 overflow-x-auto pb-1">
                    {filterOptions.map((status) => (
                        <button
                            key={status}
                            type="button"
                            onClick={() => setActiveFilter(status)}
                            className={`shrink-0 border px-4 py-2 text-xs transition ${activeFilter === status
                                ? "border-[#C6A56B] bg-[#C6A56B] text-[#111]"
                                : "border-[var(--border)] text-[var(--muted)] hover:border-[#C6A56B] hover:text-[#C6A56B]"
                                }`}
                        >
                            {status}
                            {status === "All" && ` (${appointments.length})`}
                        </button>
                    ))}
                </div>
            </section>

            {/* Appointment list */}
            <section className="overflow-hidden border border-[var(--border)] bg-[var(--surface)]">
                <div className="flex flex-col gap-2 border-b border-[var(--border)] px-5 py-5 sm:flex-row sm:items-center sm:justify-between">
                    <div>
                        <h2 className="font-serif text-xl">All Bookings</h2>
                        <p className="mt-1 text-xs text-[var(--muted)]">
                            {filteredAppointments.length} appointment(s) found
                        </p>
                    </div>

                    <span className="text-[10px] text-[var(--muted)]">
                        Sorted by appointment date
                    </span>
                </div>

                {filteredAppointments.length === 0 ? (
                    <div className="px-6 py-20 text-center">
                        <div className="mx-auto flex h-14 w-14 items-center justify-center rounded-full bg-[#C6A56B]/10 text-[#C6A56B]">
                            <ClipboardList size={25} />
                        </div>

                        <h3 className="mt-5 font-serif text-xl">
                            No appointments found
                        </h3>

                        <p className="mx-auto mt-2 max-w-sm text-sm text-[var(--muted)]">
                            Try changing your filters or create a new appointment
                            manually.
                        </p>

                        <button
                            type="button"
                            onClick={() => setCreateOpen(true)}
                            className="mt-6 inline-flex items-center gap-2 text-sm font-semibold text-[#C6A56B]"
                        >
                            <Plus size={16} />
                            Create Appointment
                        </button>
                    </div>
                ) : (
                    <div className="divide-y divide-[var(--border)]">
                        {filteredAppointments.map((appointment) => (
                            <div
                                key={appointment.id}
                                className="flex flex-col gap-4 p-5 transition hover:bg-[var(--background)]/50 xl:flex-row xl:items-center xl:justify-between"
                            >
                                <div className="flex min-w-0 items-start gap-4">
                                    <div className="flex h-11 w-11 shrink-0 items-center justify-center rounded-full bg-[#C6A56B]/10 text-xs font-semibold text-[#C6A56B]">
                                        {getInitials(appointment.name || "NA")}
                                    </div>

                                    <div className="min-w-0">
                                        <div className="flex flex-wrap items-center gap-2">
                                            <h3 className="text-sm font-semibold">
                                                {appointment.name || "Unknown Customer"}
                                            </h3>
                                            <StatusBadge status={appointment.status} />
                                        </div>

                                        <p className="mt-1 text-xs text-[var(--muted)]">
                                            {appointment.service}
                                        </p>

                                        <div className="mt-3 flex flex-wrap gap-x-4 gap-y-2 text-[11px] text-[var(--muted)]">
                                            <span className="inline-flex items-center gap-1.5">
                                                <CalendarDays size={13} />
                                                {formatDate(appointment.date)}
                                            </span>

                                            <span className="inline-flex items-center gap-1.5">
                                                <Clock3 size={13} />
                                                {appointment.time}
                                            </span>

                                            <span className="inline-flex items-center gap-1.5">
                                                <UserRound size={13} />
                                                {appointment.assignedStaff?.name || "Unassigned"}
                                            </span>
                                        </div>

                                        <div className="mt-2 flex flex-wrap items-center gap-2 text-[10px] text-[var(--muted)]">
                                            <span className="border border-[var(--border)] px-2 py-1">
                                                {appointment.source}
                                            </span>
                                            <span>{appointment.id}</span>
                                        </div>
                                    </div>
                                </div>

                                <div className="flex flex-wrap items-center gap-2 xl:justify-end">
                                    {appointment.status === "Pending" && (
                                        <>
                                            <button
                                                type="button"
                                                onClick={() => changeStatus(appointment, "Confirmed")}
                                                className="inline-flex items-center gap-1.5 border border-emerald-500/30 px-3 py-2 text-[11px] text-emerald-500 transition hover:bg-emerald-500/10"
                                            >
                                                <CheckCircle2 size={14} />
                                                Approve
                                            </button>

                                            <button
                                                type="button"
                                                onClick={() => changeStatus(appointment, "Rejected")}
                                                className="inline-flex items-center gap-1.5 border border-red-500/30 px-3 py-2 text-[11px] text-red-400 transition hover:bg-red-500/10"
                                            >
                                                <XCircle size={14} />
                                                Reject
                                            </button>
                                        </>
                                    )}

                                    {appointment.status === "Confirmed" && (
                                        <button
                                            type="button"
                                            onClick={() => changeStatus(appointment, "In Progress")}
                                            className="border border-blue-500/30 px-3 py-2 text-[11px] text-blue-500 hover:bg-blue-500/10"
                                        >
                                            Start Service
                                        </button>
                                    )}

                                    {appointment.status === "In Progress" && (
                                        <button
                                            type="button"
                                            onClick={() => changeStatus(appointment, "Completed")}
                                            className="border border-violet-500/30 px-3 py-2 text-[11px] text-violet-500 hover:bg-violet-500/10"
                                        >
                                            Complete
                                        </button>
                                    )}

                                    <button
                                        type="button"
                                        onClick={() => openDetails(appointment)}
                                        className="inline-flex items-center gap-2 border border-[var(--border)] px-3 py-2 text-[11px] text-[var(--foreground)] transition hover:border-[#C6A56B] hover:text-[#C6A56B]"
                                    >
                                        <Eye size={14} />
                                        View Details
                                    </button>
                                </div>
                            </div>
                        ))}
                    </div>
                )}
            </section>

            {/* Create appointment modal */}
            {createOpen && (
                <div className="fixed inset-0 z-[100] flex items-center justify-center overflow-y-auto bg-black/75 p-3 backdrop-blur-sm sm:p-6">
                    <div className="my-auto w-full max-w-2xl border border-[var(--border)] bg-[var(--surface)] shadow-2xl">
                        <div className="flex items-center justify-between border-b border-[var(--border)] px-5 py-5 sm:px-7">
                            <div>
                                <p className="text-[10px] font-semibold tracking-[0.25em] text-[#C6A56B]">
                                    ADMIN ACTION
                                </p>
                                <h2 className="mt-2 font-serif text-2xl">
                                    Create Appointment
                                </h2>
                            </div>

                            <button
                                type="button"
                                onClick={() => setCreateOpen(false)}
                                className="p-2 text-[var(--muted)] hover:text-[var(--foreground)]"
                                aria-label="Close"
                            >
                                <X size={20} />
                            </button>
                        </div>

                        <form
                            onSubmit={handleCreateAppointment}
                            className="space-y-5 p-5 sm:p-7"
                        >
                            <div className="grid gap-4 sm:grid-cols-2">
                                <label className="text-xs text-[var(--muted)]">
                                    Customer Name *
                                    <input
                                        required
                                        value={form.name}
                                        onChange={(event) => setForm({ ...form, name: event.target.value })}
                                        placeholder="Full name"
                                        className={inputClass}
                                    />
                                </label>

                                <label className="text-xs text-[var(--muted)]">
                                    Email Address *
                                    <input
                                        required
                                        type="email"
                                        value={form.email}
                                        onChange={(event) => setForm({ ...form, email: event.target.value })}
                                        placeholder="customer@example.com"
                                        className={inputClass}
                                    />
                                </label>

                                <label className="text-xs text-[var(--muted)]">
                                    Mobile Number *
                                    <input
                                        required
                                        maxLength={10}
                                        inputMode="numeric"
                                        value={form.phone}
                                        onChange={(event) => setForm({ ...form, phone: event.target.value.replace(/\D/g, "") })}
                                        placeholder="10-digit mobile number"
                                        className={inputClass}
                                    />
                                </label>

                                <label className="text-xs text-[var(--muted)]">
                                    Service *
                                    <select
                                        required
                                        value={form.service}
                                        onChange={(event) => setForm({ ...form, service: event.target.value })}
                                        className={inputClass}
                                    >
                                        <option value="">Select service</option>
                                        {SERVICES.map((service) => (
                                            <option key={service} value={service}>
                                                {service}
                                            </option>
                                        ))}
                                    </select>
                                </label>

                                <label className="text-xs text-[var(--muted)]">
                                    Appointment Date *
                                    <input
                                        required
                                        type="date"
                                        min={todayString}
                                        value={form.date}
                                        onChange={(event) => setForm({ ...form, date: event.target.value })}
                                        className={inputClass}
                                    />
                                </label>

                                <label className="text-xs text-[var(--muted)]">
                                    Appointment Time *
                                    <select
                                        required
                                        value={form.time}
                                        onChange={(event) => setForm({ ...form, time: event.target.value })}
                                        className={inputClass}
                                    >
                                        <option value="">Select time</option>
                                        {[
                                            "10:00 AM",
                                            "11:00 AM",
                                            "12:00 PM",
                                            "01:00 PM",
                                            "02:00 PM",
                                            "03:00 PM",
                                            "04:00 PM",
                                            "05:00 PM",
                                            "06:00 PM",
                                        ].map((time) => (
                                            <option key={time} value={time}>
                                                {time}
                                            </option>
                                        ))}
                                    </select>
                                </label>

                                <label className="text-xs text-[var(--muted)] sm:col-span-2">
                                    Assign Staff Member
                                    <select
                                        value={form.staffId}
                                        onChange={(event) => setForm({ ...form, staffId: event.target.value })}
                                        className={inputClass}
                                    >
                                        <option value="">Leave unassigned</option>
                                        {activeStaff.map((staff) => (
                                            <option key={staff.id} value={staff.id}>
                                                {staff.name} — {staff.email}
                                            </option>
                                        ))}
                                    </select>
                                </label>

                                <label className="text-xs text-[var(--muted)] sm:col-span-2">
                                    Notes
                                    <textarea
                                        rows={3}
                                        value={form.notes}
                                        onChange={(event) => setForm({ ...form, notes: event.target.value })}
                                        placeholder="Special requests or additional details..."
                                        className={inputClass}
                                    />
                                </label>
                            </div>

                            <div className="border-t border-[var(--border)] pt-5">
                                <p className="mb-4 text-[11px] leading-5 text-[var(--muted)]">
                                    This booking will be saved as a Manual appointment.
                                    Creator will be recorded as Studio Owner (Admin).
                                    Its initial status will be Confirmed.
                                </p>

                                <div className="flex flex-col-reverse gap-3 sm:flex-row sm:justify-end">
                                    <button
                                        type="button"
                                        onClick={() => setCreateOpen(false)}
                                        className="border border-[var(--border)] px-5 py-3 text-xs text-[var(--muted)]"
                                    >
                                        Cancel
                                    </button>

                                    <button
                                        type="submit"
                                        className="inline-flex items-center justify-center gap-2 bg-[#C6A56B] px-6 py-3 text-xs font-semibold text-[#111] hover:bg-[#d8bb87]"
                                    >
                                        <Plus size={15} />
                                        Save Appointment
                                    </button>
                                </div>
                            </div>
                        </form>
                    </div>
                </div>
            )}

            {/* Appointment details modal */}
            {detailsOpen && selectedAppointment && (
                <div className="fixed inset-0 z-[100] flex items-center justify-center overflow-y-auto bg-black/75 p-3 backdrop-blur-sm sm:p-6">
                    <div className="my-auto max-h-[92vh] w-full max-w-3xl overflow-y-auto border border-[var(--border)] bg-[var(--surface)] shadow-2xl">
                        <div className="sticky top-0 z-10 flex items-center justify-between border-b border-[var(--border)] bg-[var(--surface)] px-5 py-5 sm:px-7">
                            <div>
                                <p className="text-[10px] font-semibold tracking-[0.25em] text-[#C6A56B]">
                                    APPOINTMENT DETAILS
                                </p>
                                <h2 className="mt-2 font-serif text-2xl">
                                    {selectedAppointment.name}
                                </h2>
                                <p className="mt-1 text-[10px] text-[var(--muted)]">
                                    {selectedAppointment.id}
                                </p>
                            </div>

                            <button
                                type="button"
                                onClick={() => setDetailsOpen(false)}
                                className="p-2 text-[var(--muted)] hover:text-[var(--foreground)]"
                                aria-label="Close details"
                            >
                                <X size={20} />
                            </button>
                        </div>

                        <div className="space-y-7 p-5 sm:p-7">
                            {/* Customer and booking information */}
                            <div className="grid gap-4 sm:grid-cols-2">
                                <div className="border border-[var(--border)] p-4">
                                    <p className="text-[10px] font-semibold tracking-wider text-[var(--muted)]">
                                        CUSTOMER
                                    </p>

                                    <div className="mt-4 space-y-3 text-xs">
                                        <p className="flex items-center gap-2">
                                            <UserRound size={15} className="text-[#C6A56B]" />
                                            {selectedAppointment.name}
                                        </p>

                                        <p className="flex items-center gap-2 break-all">
                                            <Mail size={15} className="shrink-0 text-[#C6A56B]" />
                                            {selectedAppointment.email}
                                        </p>

                                        <p className="flex items-center gap-2">
                                            <Phone size={15} className="text-[#C6A56B]" />
                                            {selectedAppointment.phone}
                                        </p>
                                    </div>
                                </div>

                                <div className="border border-[var(--border)] p-4">
                                    <p className="text-[10px] font-semibold tracking-wider text-[var(--muted)]">
                                        BOOKING
                                    </p>

                                    <div className="mt-4 space-y-3 text-xs">
                                        <p className="flex items-center gap-2">
                                            <Scissors size={15} className="text-[#C6A56B]" />
                                            {selectedAppointment.service}
                                        </p>

                                        <p className="flex items-center gap-2">
                                            <CalendarDays size={15} className="text-[#C6A56B]" />
                                            {formatDate(selectedAppointment.date)}
                                        </p>

                                        <p className="flex items-center gap-2">
                                            <Clock3 size={15} className="text-[#C6A56B]" />
                                            {selectedAppointment.time}
                                        </p>

                                        <div className="flex items-center gap-2">
                                            <span className="text-[var(--muted)]">Status:</span>
                                            <StatusBadge status={selectedAppointment.status} />
                                        </div>
                                    </div>
                                </div>
                            </div>

                            {/* Creator information */}
                            <div className="border border-[var(--border)] p-4">
                                <p className="text-[10px] font-semibold tracking-wider text-[var(--muted)]">
                                    BOOKING CREATED BY
                                </p>

                                <div className="mt-3 flex flex-wrap items-center justify-between gap-3">
                                    <div>
                                        <p className="text-sm font-semibold">
                                            {selectedAppointment.createdBy.name}
                                        </p>
                                        <p className="mt-1 text-xs text-[var(--muted)]">
                                            {selectedAppointment.createdBy.email || "Email not available"}
                                        </p>
                                    </div>

                                    <span className="border border-[#C6A56B]/30 px-3 py-1 text-[10px] text-[#C6A56B]">
                                        {selectedAppointment.createdBy.role} · {selectedAppointment.source}
                                    </span>
                                </div>
                            </div>

                            {/* Staff assignment */}
                            <div className="border border-[var(--border)] p-4">
                                <div className="flex items-center gap-2">
                                    <UserPlus size={16} className="text-[#C6A56B]" />
                                    <p className="text-xs font-semibold">
                                        Staff Assignment
                                    </p>
                                </div>

                                <div className="mt-4 flex flex-col gap-3 sm:flex-row">
                                    <select
                                        value={staffSelection}
                                        onChange={(event) => setStaffSelection(event.target.value)}
                                        className="min-w-0 flex-1 border border-[var(--border)] bg-[var(--background)] px-3 py-3 text-xs text-[var(--foreground)] outline-none focus:border-[#C6A56B]"
                                    >
                                        <option value="">Select staff member</option>
                                        {activeStaff.map((staff) => (
                                            <option key={staff.id} value={staff.id}>
                                                {staff.name} — {staff.email}
                                            </option>
                                        ))}
                                    </select>

                                    <button
                                        type="button"
                                        onClick={() => assignStaff(selectedAppointment)}
                                        className="bg-[#C6A56B] px-5 py-3 text-xs font-semibold text-[#111] hover:bg-[#d8bb87]"
                                    >
                                        Assign Staff
                                    </button>
                                </div>

                                <p className="mt-3 text-[11px] text-[var(--muted)]">
                                    Currently assigned: {selectedAppointment.assignedStaff?.name || "No staff assigned"}
                                </p>
                            </div>

                            {/* Status controls */}
                            <div className="border border-[var(--border)] p-4">
                                <p className="text-xs font-semibold">
                                    Update Appointment Status
                                </p>

                                <textarea
                                    rows={2}
                                    value={adminNote}
                                    onChange={(event) => setAdminNote(event.target.value)}
                                    placeholder="Optional note for this activity..."
                                    className={inputClass}
                                />

                                <div className="mt-3 flex flex-wrap gap-2">
                                    {STATUSES.map((status) => (
                                        <button
                                            key={status}
                                            type="button"
                                            disabled={selectedAppointment.status === status}
                                            onClick={() => changeStatus(selectedAppointment, status)}
                                            className={`border px-3 py-2 text-[10px] transition disabled:cursor-not-allowed disabled:opacity-30 ${statusStyles[status]}`}
                                        >
                                            {status}
                                        </button>
                                    ))}
                                </div>
                            </div>

                            {/* Reschedule */}
                            <div className="border border-[var(--border)] p-4">
                                <div className="flex items-center gap-2">
                                    <CalendarDays size={16} className="text-[#C6A56B]" />
                                    <p className="text-xs font-semibold">
                                        Reschedule Appointment
                                    </p>
                                </div>

                                <div className="mt-4 grid gap-3 sm:grid-cols-2">
                                    <label className="text-[11px] text-[var(--muted)]">
                                        New Date
                                        <input
                                            type="date"
                                            min={todayString}
                                            value={rescheduleDate}
                                            onChange={(event) => setRescheduleDate(event.target.value)}
                                            className={inputClass}
                                        />
                                    </label>

                                    <label className="text-[11px] text-[var(--muted)]">
                                        New Time
                                        <select
                                            value={rescheduleTime}
                                            onChange={(event) => setRescheduleTime(event.target.value)}
                                            className={inputClass}
                                        >
                                            <option value="">Select time</option>
                                            {[
                                                "10:00 AM",
                                                "11:00 AM",
                                                "12:00 PM",
                                                "01:00 PM",
                                                "02:00 PM",
                                                "03:00 PM",
                                                "04:00 PM",
                                                "05:00 PM",
                                                "06:00 PM",
                                            ].map((time) => (
                                                <option key={time} value={time}>
                                                    {time}
                                                </option>
                                            ))}
                                        </select>
                                    </label>
                                </div>

                                <button
                                    type="button"
                                    onClick={() => saveReschedule(selectedAppointment)}
                                    className="mt-4 inline-flex items-center gap-2 border border-[#C6A56B] px-5 py-3 text-xs font-semibold text-[#C6A56B] transition hover:bg-[#C6A56B]/10"
                                >
                                    <RefreshCw size={14} />
                                    Save New Date & Time
                                </button>
                            </div>

                            {/* Notes */}
                            {selectedAppointment.notes && (
                                <div className="border border-[var(--border)] p-4">
                                    <p className="text-[10px] font-semibold tracking-wider text-[var(--muted)]">
                                        CUSTOMER NOTES
                                    </p>
                                    <p className="mt-3 whitespace-pre-wrap text-sm leading-6">
                                        {selectedAppointment.notes}
                                    </p>
                                </div>
                            )}

                            {/* Activity history */}
                            <div>
                                <div className="flex items-center gap-2">
                                    <History size={17} className="text-[#C6A56B]" />
                                    <h3 className="text-sm font-semibold">
                                        Activity History
                                    </h3>
                                </div>

                                <div className="mt-5 space-y-0">
                                    {[...selectedAppointment.statusHistory]
                                        .reverse()
                                        .map((entry, index) => (
                                            <div
                                                key={entry.id}
                                                className="relative flex gap-4 pb-6 last:pb-0"
                                            >
                                                <div className="relative flex w-5 shrink-0 justify-center">
                                                    <span className="z-10 mt-1 h-2.5 w-2.5 rounded-full bg-[#C6A56B]" />
                                                    {index !== selectedAppointment.statusHistory.length - 1 && (
                                                        <span className="absolute bottom-0 top-4 w-px bg-[var(--border)]" />
                                                    )}
                                                </div>

                                                <div className="min-w-0 flex-1">
                                                    <p className="text-xs font-semibold">
                                                        {entry.action}
                                                    </p>

                                                    <p className="mt-1 text-[11px] text-[var(--muted)]">
                                                        {entry.actorName} · {entry.actorRole}
                                                    </p>

                                                    {entry.actorEmail && (
                                                        <p className="mt-1 break-all text-[10px] text-[var(--muted)]">
                                                            {entry.actorEmail}
                                                        </p>
                                                    )}

                                                    {entry.oldStatus && (
                                                        <p className="mt-2 text-[10px] text-[var(--muted)]">
                                                            {entry.oldStatus} → {entry.newStatus}
                                                        </p>
                                                    )}

                                                    {entry.note && (
                                                        <p className="mt-2 text-xs leading-5 text-[var(--muted)]">
                                                            {entry.note}
                                                        </p>
                                                    )}

                                                    <p className="mt-2 text-[10px] text-[var(--muted)]">
                                                        {formatDateTime(entry.createdAt)}
                                                    </p>
                                                </div>
                                            </div>
                                        ))}
                                </div>
                            </div>

                            <div className="border-t border-[var(--border)] pt-4 text-[10px] text-[var(--muted)]">
                                Created: {formatDateTime(selectedAppointment.createdAt)}
                                <br />
                                Last updated: {formatDateTime(selectedAppointment.updatedAt)}
                            </div>
                        </div>
                    </div>
                </div>
            )}
        </div>
    );
}
