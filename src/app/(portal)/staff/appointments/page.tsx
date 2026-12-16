
"use client";

import { useCallback, useEffect, useMemo, useState } from "react";
import type { FormEvent } from "react";
import {
    Search,
    CalendarDays,
    Clock3,
    Phone,
    Mail,
    User,
    ArrowUpRight,
    CheckCircle2,
    PlayCircle,
    RefreshCw,
    SlidersHorizontal,
    X,
    ClipboardList,
    MessageSquare,
    Plus,
    UserPlus,
} from "lucide-react";
import { motion, AnimatePresence } from "motion/react";
import toast from "react-hot-toast";

import {
    getPortalSession,
    type PortalSession,
} from "@/lib/portal-auth";

import {
    getAppointments,
    createAppointment,
    updateAppointmentStatus,
    subscribeToAppointments,
    type Appointment,
    type AppointmentStatus,
} from "@/lib/appointments";

const statusStyles: Record<string, string> = {
    Pending: "border-amber-500/20 bg-amber-500/10 text-amber-500",
    Confirmed: "border-blue-500/20 bg-blue-500/10 text-blue-500",
    "In Progress": "border-purple-500/20 bg-purple-500/10 text-purple-500",
    Completed: "border-emerald-500/20 bg-emerald-500/10 text-emerald-500",
    Cancelled: "border-red-500/20 bg-red-500/10 text-red-500",
    Rejected: "border-red-500/20 bg-red-500/10 text-red-500",
};

const SERVICES = [
    "Signature Manicure",
    "Luxury Nail Extensions",
    "Creative Nail Art",
    "Luxury Pedicure",
    "Gel Polish",
    "Bridal Nail Experience",
];

const TIME_SLOTS = [
    "10:00 AM",
    "10:30 AM",
    "11:00 AM",
    "11:30 AM",
    "12:00 PM",
    "12:30 PM",
    "01:00 PM",
    "01:30 PM",
    "02:00 PM",
    "02:30 PM",
    "03:00 PM",
    "03:30 PM",
    "04:00 PM",
    "04:30 PM",
    "05:00 PM",
    "05:30 PM",
    "06:00 PM",
];

type BookingForm = {
    name: string;
    email: string;
    phone: string;
    service: string;
    date: string;
    time: string;
    notes: string;
};

const EMPTY_FORM: BookingForm = {
    name: "",
    email: "",
    phone: "",
    service: "",
    date: "",
    time: "",
    notes: "",
};

const formatDate = (date: string) => {
    if (!date) return "Date not available";

    return new Date(`${date}T00:00:00`).toLocaleDateString("en-IN", {
        day: "numeric",
        month: "short",
        year: "numeric",
    });
};

const formatTime = (time: string) => time || "Time not available";

function getTodayDate() {
    const date = new Date();
    const year = date.getFullYear();
    const month = String(date.getMonth() + 1).padStart(2, "0");
    const day = String(date.getDate()).padStart(2, "0");

    return `${year}-${month}-${day}`;
}

function getDemoDate(offset: number) {
    const date = new Date();
    date.setDate(date.getDate() + offset);

    const year = date.getFullYear();
    const month = String(date.getMonth() + 1).padStart(2, "0");
    const day = String(date.getDate()).padStart(2, "0");

    return `${year}-${month}-${day}`;
}

// Version 2: demo bookings are created by the logged-in staff.
const DEMO_SEED_PREFIX = "nailed-it-staff-demo-v2-seeded-";

function seedStaffDemoAppointments(session: PortalSession) {
    if (!session.staffId || session.role !== "Staff") return;

    const seedKey = `${DEMO_SEED_PREFIX}${session.staffId}`;

    if (localStorage.getItem(seedKey) === "true") return;

    const staff = {
        id: session.staffId,
        name: session.name,
        email: session.email,
    };

    const demoBookings = [
        {
            name: "Jessica Davis",
            email: "jessica.davis@example.com",
            phone: "9876543210",
            service: "Luxury Nail Extensions",
            date: getDemoDate(1),
            time: "10:00 AM",
            notes: "Looking for a premium nude pink nail extension design.",
            status: "Confirmed" as const,
        },
        {
            name: "Emma Wilson",
            email: "emma.wilson@example.com",
            phone: "9876543211",
            service: "Signature Manicure",
            date: getDemoDate(2),
            time: "11:30 AM",
            notes: "Please keep the finish natural and elegant.",
            status: "Pending" as const,
        },
        {
            name: "Olivia Brown",
            email: "olivia.brown@example.com",
            phone: "9876543212",
            service: "Creative Nail Art",
            date: getDemoDate(0),
            time: "01:00 PM",
            notes: "Customer requested floral nail art.",
            status: "In Progress" as const,
        },
        {
            name: "Sophia Miller",
            email: "sophia.miller@example.com",
            phone: "9876543213",
            service: "Luxury Pedicure",
            date: getDemoDate(-2),
            time: "03:00 PM",
            notes: "Relaxing pedicure session.",
            status: "Completed" as const,
        },
        {
            name: "Ava Johnson",
            email: "ava.johnson@example.com",
            phone: "9876543214",
            service: "Gel Polish",
            date: getDemoDate(4),
            time: "04:30 PM",
            notes: "Customer prefers a glossy red gel polish.",
            status: "Confirmed" as const,
        },
    ];

    try {
        demoBookings.forEach((booking) => {
            createAppointment(
                {
                    ...booking,
                    source: "Manual",
                    assignedStaff: staff,
                },
                {
                    id: session.staffId!,
                    name: session.name,
                    email: session.email,
                    role: "Staff",
                }
            );
        });

        localStorage.setItem(seedKey, "true");
    } catch (error) {
        console.error("Demo appointment seeding failed:", error);
    }
}

export default function StaffAppointmentsPage() {
    const [session, setSession] = useState<PortalSession | null>(null);
    const [appointments, setAppointments] = useState<Appointment[]>([]);

    const [search, setSearch] = useState("");
    const [filter, setFilter] = useState("All");

    const [selected, setSelected] = useState<Appointment | null>(null);
    const [updatingId, setUpdatingId] = useState<string | null>(null);

    const [loading, setLoading] = useState(true);
    const [note, setNote] = useState("");

    const [showCreateModal, setShowCreateModal] = useState(false);
    const [savingBooking, setSavingBooking] = useState(false);
    const [bookingForm, setBookingForm] = useState<BookingForm>(EMPTY_FORM);

    const refresh = useCallback(() => {
        setSession(getPortalSession());
        setAppointments(getAppointments());
        setLoading(false);
    }, []);

    useEffect(() => {
        refresh();

        const unsubscribe = subscribeToAppointments(refresh);

        const authHandler = () => refresh();

        window.addEventListener(
            "nailed-it-portal-auth-change",
            authHandler
        );

        return () => {
            unsubscribe();

            window.removeEventListener(
                "nailed-it-portal-auth-change",
                authHandler
            );
        };
    }, [refresh]);

    useEffect(() => {
        if (!session || session.role !== "Staff") return;

        seedStaffDemoAppointments(session);
    }, [session]);

    // Staff can see only appointments created by their own account.
    const myAppointments = useMemo(() => {
        if (!session?.staffId || session.role !== "Staff") return [];

        return appointments
            .filter(
                (appointment) =>
                    appointment.createdBy?.role === "Staff" &&
                    appointment.createdBy?.id === session.staffId
            )
            .sort((a, b) => {
                const dateA = `${a.date} ${a.time}`;
                const dateB = `${b.date} ${b.time}`;

                return dateB.localeCompare(dateA);
            });
    }, [appointments, session]);

    const filteredAppointments = useMemo(() => {
        return myAppointments.filter((appointment) => {
            const searchValue = search.toLowerCase().trim();

            const matchesSearch = [
                appointment.name,
                appointment.email,
                appointment.phone,
                appointment.service,
                appointment.id,
            ].some((value) =>
                value?.toLowerCase().includes(searchValue)
            );

            const matchesFilter =
                filter === "All" || appointment.status === filter;

            return matchesSearch && matchesFilter;
        });
    }, [myAppointments, search, filter]);

    const counts = useMemo(() => ({
        all: myAppointments.length,
        pending: myAppointments.filter((a) => a.status === "Pending").length,
        confirmed: myAppointments.filter((a) => a.status === "Confirmed").length,
        progress: myAppointments.filter((a) => a.status === "In Progress").length,
        completed: myAppointments.filter((a) => a.status === "Completed").length,
    }), [myAppointments]);

    const filters = [
        { label: "All", count: counts.all },
        { label: "Pending", count: counts.pending },
        { label: "Confirmed", count: counts.confirmed },
        { label: "In Progress", count: counts.progress },
        { label: "Completed", count: counts.completed },
    ];

    const openCreateModal = () => {
        setBookingForm(EMPTY_FORM);
        setShowCreateModal(true);
    };

    const closeCreateModal = () => {
        if (savingBooking) return;

        setShowCreateModal(false);
        setBookingForm(EMPTY_FORM);
    };

    const handleCreateBooking = (event: FormEvent<HTMLFormElement>) => {
        event.preventDefault();

        if (!session || session.role !== "Staff" || !session.staffId) {
            toast.error("Staff session nahi mili. Please login again.");
            return;
        }

        const name = bookingForm.name.trim();
        const email = bookingForm.email.trim().toLowerCase();
        const phone = bookingForm.phone.replace(/\D/g, "");
        const service = bookingForm.service;
        const date = bookingForm.date;
        const time = bookingForm.time;

        if (!name || !email || !phone || !service || !date || !time) {
            toast.error("Please saari required details fill karein.");
            return;
        }

        const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;

        if (!emailRegex.test(email)) {
            toast.error("Valid email address enter karein.");
            return;
        }

        if (phone.length !== 10) {
            toast.error("10 digit mobile number enter karein.");
            return;
        }

        if (!SERVICES.includes(service)) {
            toast.error("Please valid service select karein.");
            return;
        }

        if (!TIME_SLOTS.includes(time)) {
            toast.error("Please valid appointment time select karein.");
            return;
        }

        const today = new Date();
        today.setHours(0, 0, 0, 0);

        const selectedDate = new Date(`${date}T00:00:00`);

        if (
            Number.isNaN(selectedDate.getTime()) ||
            selectedDate < today
        ) {
            toast.error("Past date ki booking create nahi kar sakte.");
            return;
        }

        const staffActor = {
            id: session.staffId,
            name: session.name,
            email: session.email,
            role: "Staff" as const,
        };

        const staffAssignment = {
            id: session.staffId,
            name: session.name,
            email: session.email,
        };

        setSavingBooking(true);

        try {
            createAppointment(
                {
                    name,
                    email,
                    phone,
                    service,
                    date,
                    time,
                    notes: bookingForm.notes.trim(),
                    status: "Confirmed",
                    source: "Manual",
                    assignedStaff: staffAssignment,
                },
                staffActor
            );

            toast.success("Manual appointment successfully created!");

            setBookingForm(EMPTY_FORM);
            setShowCreateModal(false);

            refresh();
        } catch (error) {
            console.error("Staff manual booking error:", error);
            toast.error("Booking create nahi ho payi. Please try again.");
        } finally {
            setSavingBooking(false);
        }
    };

    const changeStatus = (
        appointment: Appointment,
        status: AppointmentStatus
    ) => {
        if (!session || session.role !== "Staff" || !session.staffId) return;

        setUpdatingId(appointment.id);

        try {
            const updated = updateAppointmentStatus(
                appointment.id,
                status,
                {
                    id: session.staffId,
                    name: session.name,
                    email: session.email,
                    role: "Staff",
                },
                note.trim() || `Status updated to ${status} by staff.`
            );

            if (!updated) {
                toast.error("Appointment update nahi ho paya.");
                return;
            }

            setSelected(updated);
            setNote("");

            toast.success(`Appointment ${status.toLowerCase()}!`);

            refresh();
        } catch (error) {
            console.error("Appointment status update error:", error);
            toast.error("Something went wrong. Please try again.");
        } finally {
            setUpdatingId(null);
        }
    };

    const openDetails = (appointment: Appointment) => {
        setSelected(appointment);
        setNote("");
    };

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
                <User className="mx-auto text-[#C6A56B]" size={30} />

                <p className="mt-3 text-sm text-[var(--foreground)]">
                    Staff session nahi mili. Please login again.
                </p>
            </div>
        );
    }

    return (
        <div className="space-y-6 pb-8">

            {/* Header */}
            <div className="flex flex-col justify-between gap-4 sm:flex-row sm:items-end">
                <div>
                    <div className="mb-2 flex items-center gap-2 text-xs font-semibold tracking-wider text-[#C6A56B]">
                        <ClipboardList size={15} />
                        STAFF WORKSPACE
                    </div>

                    <h1 className="text-2xl font-semibold text-[var(--foreground)] sm:text-3xl">
                        My Appointments
                    </h1>

                    <p className="mt-2 text-sm text-[var(--muted)]">
                        Manage your own customer bookings and appointments.
                    </p>
                </div>

                <div className="flex flex-wrap items-center gap-2">
                    <div className="flex items-center gap-2 rounded-xl border border-[var(--border)] bg-[var(--surface)] px-4 py-3">
                        <CalendarDays size={17} className="text-[#C6A56B]" />

                        <span className="text-xs text-[var(--muted)]">
                            {myAppointments.length} my bookings
                        </span>
                    </div>

                    <button
                        type="button"
                        onClick={openCreateModal}
                        className="inline-flex items-center justify-center gap-2 rounded-xl bg-[#C6A56B] px-4 py-3 text-xs font-semibold text-[#171411] transition hover:bg-[#D9B77C]"
                    >
                        <Plus size={16} />
                        Create Appointment
                    </button>
                </div>
            </div>

            {/* Stats */}
            <div className="grid grid-cols-2 gap-3 sm:grid-cols-3 xl:grid-cols-5">
                {filters.map((item, index) => (
                    <motion.button
                        key={item.label}
                        type="button"
                        initial={{ opacity: 0, y: 10 }}
                        animate={{ opacity: 1, y: 0 }}
                        transition={{ delay: index * 0.05 }}
                        onClick={() => setFilter(item.label)}
                        className={`rounded-2xl border p-4 text-left transition ${filter === item.label
                                ? "border-[#C6A56B]/50 bg-[#C6A56B]/10"
                                : "border-[var(--border)] bg-[var(--surface)] hover:border-[#C6A56B]/30"
                            }`}
                    >
                        <p className="text-xs text-[var(--muted)]">
                            {item.label}
                        </p>

                        <p className="mt-2 text-2xl font-semibold text-[var(--foreground)]">
                            {item.count}
                        </p>
                    </motion.button>
                ))}
            </div>

            {/* Search and filter */}
            <div className="flex flex-col gap-3 sm:flex-row">
                <div className="relative flex-1">
                    <Search
                        size={17}
                        className="absolute left-4 top-1/2 -translate-y-1/2 text-[var(--muted)]"
                    />

                    <input
                        value={search}
                        onChange={(event) => setSearch(event.target.value)}
                        placeholder="Search customer, service, email or booking ID..."
                        className="h-12 w-full rounded-xl border border-[var(--border)] bg-[var(--surface)] pl-11 pr-4 text-sm text-[var(--foreground)] outline-none placeholder:text-[var(--muted)] focus:border-[#C6A56B]"
                    />
                </div>

                <div className="flex h-12 items-center gap-2 rounded-xl border border-[var(--border)] bg-[var(--surface)] px-4">
                    <SlidersHorizontal size={16} className="text-[#C6A56B]" />

                    <select
                        value={filter}
                        onChange={(event) => setFilter(event.target.value)}
                        className="min-w-28 bg-transparent text-sm text-[var(--foreground)] outline-none"
                    >
                        {filters.map((item) => (
                            <option
                                key={item.label}
                                value={item.label}
                                className="bg-[var(--surface)]"
                            >
                                {item.label}
                            </option>
                        ))}

                        <option value="Cancelled">Cancelled</option>
                        <option value="Rejected">Rejected</option>
                    </select>
                </div>
            </div>

            {/* Appointment List */}
            <section className="overflow-hidden rounded-2xl border border-[var(--border)] bg-[var(--surface)]">
                <div className="flex items-center justify-between border-b border-[var(--border)] px-5 py-4">
                    <div>
                        <h2 className="text-sm font-semibold text-[var(--foreground)]">
                            My Bookings
                        </h2>

                        <p className="mt-1 text-xs text-[var(--muted)]">
                            Showing {filteredAppointments.length} of {myAppointments.length}
                        </p>
                    </div>

                    <button
                        type="button"
                        onClick={refresh}
                        className="rounded-lg border border-[var(--border)] p-2 text-[var(--muted)] transition hover:border-[#C6A56B] hover:text-[#C6A56B]"
                        title="Refresh appointments"
                    >
                        <RefreshCw size={15} />
                    </button>
                </div>

                {filteredAppointments.length === 0 ? (
                    <div className="px-5 py-16 text-center">
                        <div className="mx-auto flex h-14 w-14 items-center justify-center rounded-2xl bg-[#C6A56B]/10 text-[#C6A56B]">
                            <CalendarDays size={25} />
                        </div>

                        <h3 className="mt-4 text-sm font-semibold text-[var(--foreground)]">
                            {myAppointments.length === 0
                                ? "No appointments found"
                                : "No matching appointments"}
                        </h3>

                        <p className="mx-auto mt-2 max-w-sm text-xs leading-5 text-[var(--muted)]">
                            {myAppointments.length === 0
                                ? "Customer se direct booking call aaye toh Create Appointment par click karke booking add karein."
                                : "Try another search term or status filter."}
                        </p>

                        {myAppointments.length === 0 && (
                            <button
                                type="button"
                                onClick={openCreateModal}
                                className="mt-5 inline-flex items-center gap-2 rounded-xl bg-[#C6A56B] px-5 py-3 text-xs font-semibold text-[#171411] hover:bg-[#D9B77C]"
                            >
                                <Plus size={15} />
                                Create First Appointment
                            </button>
                        )}

                        {(search || filter !== "All") && (
                            <button
                                type="button"
                                onClick={() => {
                                    setSearch("");
                                    setFilter("All");
                                }}
                                className="mt-4 block w-full text-xs font-semibold text-[#C6A56B]"
                            >
                                Clear filters
                            </button>
                        )}
                    </div>
                ) : (
                    <div className="divide-y divide-[var(--border)]">
                        {filteredAppointments.map((appointment, index) => (
                            <motion.div
                                key={appointment.id}
                                initial={{ opacity: 0, y: 8 }}
                                animate={{ opacity: 1, y: 0 }}
                                transition={{ delay: index * 0.035 }}
                                className="flex flex-col gap-4 p-5 transition hover:bg-[var(--background)] lg:flex-row lg:items-center lg:justify-between"
                            >
                                <div className="flex min-w-0 items-start gap-3">
                                    <div className="flex h-12 w-12 shrink-0 items-center justify-center rounded-xl bg-[#C6A56B]/10 font-semibold text-[#C6A56B]">
                                        {appointment.name
                                            .split(" ")
                                            .map((part) => part[0])
                                            .slice(0, 2)
                                            .join("")
                                            .toUpperCase()}
                                    </div>

                                    <div className="min-w-0">
                                        <div className="flex flex-wrap items-center gap-2">
                                            <h3 className="truncate text-sm font-semibold text-[var(--foreground)]">
                                                {appointment.name}
                                            </h3>

                                            <span
                                                className={`rounded-full border px-2.5 py-1 text-[9px] font-semibold ${statusStyles[appointment.status] || ""
                                                    }`}
                                            >
                                                {appointment.status}
                                            </span>

                                            {appointment.source === "Manual" && (
                                                <span className="rounded-full border border-[#C6A56B]/20 bg-[#C6A56B]/10 px-2 py-1 text-[9px] font-semibold text-[#C6A56B]">
                                                    Manual
                                                </span>
                                            )}
                                        </div>

                                        <p className="mt-1 text-xs text-[var(--muted)]">
                                            {appointment.service}
                                        </p>

                                        <div className="mt-2 flex flex-wrap gap-x-4 gap-y-1 text-[11px] text-[var(--muted)]">
                                            <span className="inline-flex items-center gap-1">
                                                <CalendarDays size={12} />
                                                {formatDate(appointment.date)}
                                            </span>

                                            <span className="inline-flex items-center gap-1">
                                                <Clock3 size={12} />
                                                {formatTime(appointment.time)}
                                            </span>

                                            <span className="inline-flex items-center gap-1">
                                                <Phone size={12} />
                                                {appointment.phone || "No phone"}
                                            </span>
                                        </div>
                                    </div>
                                </div>

                                <div className="flex flex-wrap items-center gap-2 lg:justify-end">
                                    <button
                                        type="button"
                                        onClick={() => openDetails(appointment)}
                                        className="inline-flex items-center gap-1.5 rounded-xl border border-[var(--border)] px-3 py-2.5 text-xs font-semibold text-[var(--foreground)] transition hover:border-[#C6A56B] hover:text-[#C6A56B]"
                                    >
                                        View Details
                                        <ArrowUpRight size={14} />
                                    </button>

                                    {appointment.status === "Pending" && (
                                        <button
                                            type="button"
                                            disabled={updatingId === appointment.id}
                                            onClick={() =>
                                                changeStatus(appointment, "Confirmed")
                                            }
                                            className="inline-flex items-center gap-1.5 rounded-xl bg-[#C6A56B] px-3 py-2.5 text-xs font-semibold text-[#171411] transition hover:bg-[#D9B77C] disabled:opacity-50"
                                        >
                                            <CheckCircle2 size={14} />
                                            Confirm
                                        </button>
                                    )}

                                    {appointment.status === "Confirmed" && (
                                        <button
                                            type="button"
                                            disabled={updatingId === appointment.id}
                                            onClick={() =>
                                                changeStatus(appointment, "In Progress")
                                            }
                                            className="inline-flex items-center gap-1.5 rounded-xl bg-purple-500/10 px-3 py-2.5 text-xs font-semibold text-purple-500 transition hover:bg-purple-500/20 disabled:opacity-50"
                                        >
                                            <PlayCircle size={14} />
                                            Start
                                        </button>
                                    )}

                                    {appointment.status === "In Progress" && (
                                        <button
                                            type="button"
                                            disabled={updatingId === appointment.id}
                                            onClick={() =>
                                                changeStatus(appointment, "Completed")
                                            }
                                            className="inline-flex items-center gap-1.5 rounded-xl bg-emerald-500/10 px-3 py-2.5 text-xs font-semibold text-emerald-500 transition hover:bg-emerald-500/20 disabled:opacity-50"
                                        >
                                            <CheckCircle2 size={14} />
                                            Complete
                                        </button>
                                    )}
                                </div>
                            </motion.div>
                        ))}
                    </div>
                )}
            </section>

            {/* Create Manual Appointment Modal */}
            <AnimatePresence>
                {showCreateModal && (
                    <div className="fixed inset-0 z-[110] flex items-center justify-center overflow-y-auto bg-black/70 p-4 backdrop-blur-sm">
                        <motion.div
                            initial={{ opacity: 0, scale: 0.96, y: 15 }}
                            animate={{ opacity: 1, scale: 1, y: 0 }}
                            exit={{ opacity: 0, scale: 0.96, y: 15 }}
                            className="my-auto max-h-[92vh] w-full max-w-2xl overflow-y-auto rounded-2xl border border-[var(--border)] bg-[var(--surface)] shadow-2xl"
                        >
                            <div className="sticky top-0 z-10 flex items-center justify-between border-b border-[var(--border)] bg-[var(--surface)] p-5">
                                <div>
                                    <p className="text-[10px] font-semibold tracking-widest text-[#C6A56B]">
                                        STAFF WORKSPACE
                                    </p>

                                    <h2 className="mt-1 text-lg font-semibold text-[var(--foreground)]">
                                        Create Manual Appointment
                                    </h2>

                                    <p className="mt-1 text-xs text-[var(--muted)]">
                                        Add a booking received directly from a customer.
                                    </p>
                                </div>

                                <button
                                    type="button"
                                    onClick={closeCreateModal}
                                    disabled={savingBooking}
                                    className="rounded-lg border border-[var(--border)] p-2 text-[var(--muted)] hover:text-[var(--foreground)] disabled:opacity-50"
                                >
                                    <X size={18} />
                                </button>
                            </div>

                            <form
                                onSubmit={handleCreateBooking}
                                className="space-y-5 p-5"
                            >
                                <div className="rounded-xl border border-[#C6A56B]/20 bg-[#C6A56B]/5 p-3">
                                    <p className="flex items-center gap-2 text-xs font-semibold text-[#C6A56B]">
                                        <UserPlus size={15} />
                                        Booking assigned to you
                                    </p>

                                    <p className="mt-1 text-xs text-[var(--muted)]">
                                        {session.name} · {session.email}
                                    </p>
                                </div>

                                {/* Customer information */}
                                <div>
                                    <h3 className="mb-3 text-xs font-semibold text-[var(--foreground)]">
                                        Customer Information
                                    </h3>

                                    <div className="grid gap-4 sm:grid-cols-2">
                                        <div>
                                            <label className="mb-2 block text-xs text-[var(--muted)]">
                                                Customer Name *
                                            </label>

                                            <input
                                                required
                                                value={bookingForm.name}
                                                onChange={(event) =>
                                                    setBookingForm((prev) => ({
                                                        ...prev,
                                                        name: event.target.value,
                                                    }))
                                                }
                                                placeholder="Enter customer name"
                                                className="h-11 w-full rounded-xl border border-[var(--border)] bg-[var(--background)] px-3 text-sm text-[var(--foreground)] outline-none focus:border-[#C6A56B]"
                                            />
                                        </div>

                                        <div>
                                            <label className="mb-2 block text-xs text-[var(--muted)]">
                                                Email Address *
                                            </label>

                                            <input
                                                required
                                                type="email"
                                                value={bookingForm.email}
                                                onChange={(event) =>
                                                    setBookingForm((prev) => ({
                                                        ...prev,
                                                        email: event.target.value,
                                                    }))
                                                }
                                                placeholder="customer@example.com"
                                                className="h-11 w-full rounded-xl border border-[var(--border)] bg-[var(--background)] px-3 text-sm text-[var(--foreground)] outline-none focus:border-[#C6A56B]"
                                            />
                                        </div>

                                        <div className="sm:col-span-2">
                                            <label className="mb-2 block text-xs text-[var(--muted)]">
                                                Phone Number *
                                            </label>

                                            <input
                                                required
                                                type="tel"
                                                inputMode="numeric"
                                                maxLength={10}
                                                value={bookingForm.phone}
                                                onChange={(event) =>
                                                    setBookingForm((prev) => ({
                                                        ...prev,
                                                        phone: event.target.value
                                                            .replace(/\D/g, "")
                                                            .slice(0, 10),
                                                    }))
                                                }
                                                placeholder="10 digit mobile number"
                                                className="h-11 w-full rounded-xl border border-[var(--border)] bg-[var(--background)] px-3 text-sm text-[var(--foreground)] outline-none focus:border-[#C6A56B]"
                                            />
                                        </div>
                                    </div>
                                </div>

                                {/* Appointment information */}
                                <div className="border-t border-[var(--border)] pt-5">
                                    <h3 className="mb-3 text-xs font-semibold text-[var(--foreground)]">
                                        Appointment Details
                                    </h3>

                                    <div className="grid gap-4 sm:grid-cols-2">
                                        <div className="sm:col-span-2">
                                            <label className="mb-2 block text-xs text-[var(--muted)]">
                                                Select Service *
                                            </label>

                                            <select
                                                required
                                                value={bookingForm.service}
                                                onChange={(event) =>
                                                    setBookingForm((prev) => ({
                                                        ...prev,
                                                        service: event.target.value,
                                                    }))
                                                }
                                                className="h-11 w-full rounded-xl border border-[var(--border)] bg-[var(--background)] px-3 text-sm text-[var(--foreground)] outline-none focus:border-[#C6A56B]"
                                            >
                                                <option value="">
                                                    Choose a service
                                                </option>

                                                {SERVICES.map((service) => (
                                                    <option
                                                        key={service}
                                                        value={service}
                                                    >
                                                        {service}
                                                    </option>
                                                ))}
                                            </select>
                                        </div>

                                        <div>
                                            <label className="mb-2 block text-xs text-[var(--muted)]">
                                                Appointment Date *
                                            </label>

                                            <input
                                                required
                                                type="date"
                                                min={getTodayDate()}
                                                value={bookingForm.date}
                                                onChange={(event) =>
                                                    setBookingForm((prev) => ({
                                                        ...prev,
                                                        date: event.target.value,
                                                    }))
                                                }
                                                className="h-11 w-full rounded-xl border border-[var(--border)] bg-[var(--background)] px-3 text-sm text-[var(--foreground)] outline-none focus:border-[#C6A56B]"
                                            />
                                        </div>

                                        <div>
                                            <label className="mb-2 block text-xs text-[var(--muted)]">
                                                Appointment Time *
                                            </label>

                                            <select
                                                required
                                                value={bookingForm.time}
                                                onChange={(event) =>
                                                    setBookingForm((prev) => ({
                                                        ...prev,
                                                        time: event.target.value,
                                                    }))
                                                }
                                                className="h-11 w-full rounded-xl border border-[var(--border)] bg-[var(--background)] px-3 text-sm text-[var(--foreground)] outline-none focus:border-[#C6A56B]"
                                            >
                                                <option value="">
                                                    Select time
                                                </option>

                                                {TIME_SLOTS.map((time) => (
                                                    <option
                                                        key={time}
                                                        value={time}
                                                    >
                                                        {time}
                                                    </option>
                                                ))}
                                            </select>
                                        </div>

                                        <div className="sm:col-span-2">
                                            <label className="mb-2 block text-xs text-[var(--muted)]">
                                                Notes (Optional)
                                            </label>

                                            <textarea
                                                rows={3}
                                                value={bookingForm.notes}
                                                onChange={(event) =>
                                                    setBookingForm((prev) => ({
                                                        ...prev,
                                                        notes: event.target.value,
                                                    }))
                                                }
                                                placeholder="Customer requirements or special instructions..."
                                                className="w-full resize-none rounded-xl border border-[var(--border)] bg-[var(--background)] p-3 text-sm text-[var(--foreground)] outline-none placeholder:text-[var(--muted)] focus:border-[#C6A56B]"
                                            />
                                        </div>
                                    </div>
                                </div>

                                {/* Form actions */}
                                <div className="flex flex-col-reverse gap-3 border-t border-[var(--border)] pt-5 sm:flex-row sm:justify-end">
                                    <button
                                        type="button"
                                        onClick={closeCreateModal}
                                        disabled={savingBooking}
                                        className="rounded-xl border border-[var(--border)] px-5 py-3 text-xs font-semibold text-[var(--foreground)] hover:border-[#C6A56B] disabled:opacity-50"
                                    >
                                        Cancel
                                    </button>

                                    <button
                                        type="submit"
                                        disabled={savingBooking}
                                        className="inline-flex items-center justify-center gap-2 rounded-xl bg-[#C6A56B] px-5 py-3 text-xs font-semibold text-[#171411] transition hover:bg-[#D9B77C] disabled:cursor-not-allowed disabled:opacity-50"
                                    >
                                        {savingBooking ? (
                                            <>
                                                <RefreshCw
                                                    size={14}
                                                    className="animate-spin"
                                                />
                                                Saving...
                                            </>
                                        ) : (
                                            <>
                                                <Plus size={15} />
                                                Create Appointment
                                            </>
                                        )}
                                    </button>
                                </div>
                            </form>
                        </motion.div>
                    </div>
                )}
            </AnimatePresence>

            {/* Appointment Details Modal */}
            <AnimatePresence>
                {selected && (
                    <div className="fixed inset-0 z-[100] flex items-center justify-center overflow-y-auto bg-black/70 p-4 backdrop-blur-sm">
                        <motion.div
                            initial={{ opacity: 0, scale: 0.96, y: 15 }}
                            animate={{ opacity: 1, scale: 1, y: 0 }}
                            exit={{ opacity: 0, scale: 0.96, y: 15 }}
                            className="my-auto max-h-[90vh] w-full max-w-xl overflow-y-auto rounded-2xl border border-[var(--border)] bg-[var(--surface)] shadow-2xl"
                        >
                            <div className="sticky top-0 flex items-center justify-between border-b border-[var(--border)] bg-[var(--surface)] p-5">
                                <div>
                                    <p className="text-[10px] font-semibold tracking-widest text-[#C6A56B]">
                                        APPOINTMENT DETAILS
                                    </p>

                                    <h2 className="mt-1 text-lg font-semibold text-[var(--foreground)]">
                                        {selected.name}
                                    </h2>
                                </div>

                                <button
                                    type="button"
                                    onClick={() => setSelected(null)}
                                    className="rounded-lg border border-[var(--border)] p-2 text-[var(--muted)] hover:text-[var(--foreground)]"
                                >
                                    <X size={18} />
                                </button>
                            </div>

                            <div className="space-y-5 p-5">
                                <div className="flex flex-wrap items-center justify-between gap-3">
                                    <span className="text-xs text-[var(--muted)]">
                                        Booking ID: {selected.id}
                                    </span>

                                    <span
                                        className={`rounded-full border px-3 py-1 text-[10px] font-semibold ${statusStyles[selected.status] || ""
                                            }`}
                                    >
                                        {selected.status}
                                    </span>
                                </div>

                                <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
                                    {[
                                        {
                                            label: "Service",
                                            value: selected.service,
                                        },
                                        {
                                            label: "Date",
                                            value: formatDate(selected.date),
                                        },
                                        {
                                            label: "Time",
                                            value: formatTime(selected.time),
                                        },
                                        {
                                            label: "Phone",
                                            value: selected.phone || "Not provided",
                                        },
                                        {
                                            label: "Email",
                                            value: selected.email || "Not provided",
                                        },
                                        {
                                            label: "Booking Source",
                                            value: selected.source,
                                        },
                                        {
                                            label: "Created By",
                                            value: selected.createdBy?.name || "Unknown",
                                        },
                                    ].map((item) => (
                                        <div
                                            key={item.label}
                                            className="rounded-xl border border-[var(--border)] bg-[var(--background)] p-3"
                                        >
                                            <p className="text-[10px] text-[var(--muted)]">
                                                {item.label}
                                            </p>

                                            <p className="mt-1 break-words text-xs font-semibold text-[var(--foreground)]">
                                                {item.value}
                                            </p>
                                        </div>
                                    ))}
                                </div>

                                {selected.notes && (
                                    <div className="rounded-xl border border-[var(--border)] p-4">
                                        <p className="flex items-center gap-2 text-xs font-semibold text-[var(--foreground)]">
                                            <MessageSquare
                                                size={14}
                                                className="text-[#C6A56B]"
                                            />
                                            Customer Notes
                                        </p>

                                        <p className="mt-2 text-xs leading-6 text-[var(--muted)]">
                                            {selected.notes}
                                        </p>
                                    </div>
                                )}

                                <div>
                                    <label className="mb-2 block text-xs font-semibold text-[var(--foreground)]">
                                        Update Note (Optional)
                                    </label>

                                    <textarea
                                        rows={2}
                                        value={note}
                                        onChange={(event) =>
                                            setNote(event.target.value)
                                        }
                                        placeholder="Add a note about this status update..."
                                        className="w-full resize-none rounded-xl border border-[var(--border)] bg-[var(--background)] p-3 text-xs text-[var(--foreground)] outline-none placeholder:text-[var(--muted)] focus:border-[#C6A56B]"
                                    />
                                </div>

                                <div>
                                    <p className="mb-3 text-xs font-semibold text-[var(--foreground)]">
                                        Update Appointment Status
                                    </p>

                                    <div className="grid grid-cols-2 gap-2">
                                        {(
                                            [
                                                ["Pending", "Pending"],
                                                ["Confirmed", "Confirmed"],
                                                ["In Progress", "In Progress"],
                                                ["Completed", "Completed"],
                                                ["Cancelled", "Cancelled"],
                                                ["Rejected", "Rejected"],
                                            ] as [AppointmentStatus, string][]
                                        ).map(([status, label]) => (
                                            <button
                                                key={status}
                                                type="button"
                                                disabled={
                                                    selected.status === status ||
                                                    updatingId === selected.id
                                                }
                                                onClick={() =>
                                                    changeStatus(selected, status)
                                                }
                                                className={`rounded-xl border px-3 py-3 text-xs font-semibold transition disabled:cursor-not-allowed disabled:opacity-40 ${selected.status === status
                                                        ? "border-[#C6A56B]/50 bg-[#C6A56B]/10 text-[#C6A56B]"
                                                        : "border-[var(--border)] text-[var(--foreground)] hover:border-[#C6A56B]/50"
                                                    }`}
                                            >
                                                {label}
                                            </button>
                                        ))}
                                    </div>
                                </div>

                                <div className="border-t border-[var(--border)] pt-4">
                                    <p className="mb-3 text-xs font-semibold text-[var(--foreground)]">
                                        Activity History
                                    </p>

                                    <div className="space-y-3">
                                        {selected.statusHistory
                                            .slice()
                                            .reverse()
                                            .map((history) => (
                                                <div
                                                    key={history.id}
                                                    className="flex gap-3"
                                                >
                                                    <div className="mt-1 h-2 w-2 shrink-0 rounded-full bg-[#C6A56B]" />

                                                    <div className="min-w-0">
                                                        <p className="text-xs font-medium text-[var(--foreground)]">
                                                            {history.action}
                                                        </p>

                                                        <p className="mt-1 text-[10px] text-[var(--muted)]">
                                                            {history.actorName} · {history.actorRole}
                                                        </p>

                                                        {history.note && (
                                                            <p className="mt-1 text-[11px] text-[var(--muted)]">
                                                                {history.note}
                                                            </p>
                                                        )}

                                                        <p className="mt-1 text-[10px] text-[var(--muted)]">
                                                            {new Date(history.createdAt).toLocaleString("en-IN")}
                                                        </p>
                                                    </div>
                                                </div>
                                            ))}
                                    </div>
                                </div>

                                <div className="flex flex-wrap gap-2">
                                    {selected.phone && (
                                        <a
                                            href={`tel:${selected.phone}`}
                                            className="inline-flex flex-1 items-center justify-center gap-2 rounded-xl border border-[var(--border)] px-4 py-3 text-xs font-semibold text-[var(--foreground)] hover:border-[#C6A56B]"
                                        >
                                            <Phone size={14} />
                                            Call Customer
                                        </a>
                                    )}

                                    {selected.email && (
                                        <a
                                            href={`mailto:${selected.email}`}
                                            className="inline-flex flex-1 items-center justify-center gap-2 rounded-xl border border-[var(--border)] px-4 py-3 text-xs font-semibold text-[var(--foreground)] hover:border-[#C6A56B]"
                                        >
                                            <Mail size={14} />
                                            Email Customer
                                        </a>
                                    )}
                                </div>
                            </div>
                        </motion.div>
                    </div>
                )}
            </AnimatePresence>
        </div>
    );
}
