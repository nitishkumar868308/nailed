
"use client";

import { useEffect, useMemo, useState } from "react";
import {
    CalendarDays,
    Clock3,
    Search,
    Eye,
    X,
    CalendarClock,
    Ban,
    CheckCircle2,
    AlertCircle,
    ChevronRight,
    Sparkles,
    UserRound,
    Phone,
    Mail,
    FileText,
} from "lucide-react";
import toast from "react-hot-toast";

type BookingStatus = "Pending" | "Confirmed" | "Completed" | "Cancelled";

type Booking = {
    id: string;
    name: string;
    email: string;
    phone: string;
    service: string;
    date: string;
    time: string;
    notes: string;
    status: BookingStatus;
    createdAt: string;
};

type FilterType = "All" | BookingStatus;

const timeSlots = [
    "10:00 AM",
    "11:00 AM",
    "12:00 PM",
    "01:00 PM",
    "02:00 PM",
    "03:00 PM",
    "04:00 PM",
    "05:00 PM",
    "06:00 PM",
];

const filters: FilterType[] = [
    "All",
    "Pending",
    "Confirmed",
    "Completed",
    "Cancelled",
];

const statusStyles: Record<BookingStatus, string> = {
    Pending: "bg-amber-500/10 text-amber-500 border-amber-500/20",
    Confirmed: "bg-emerald-500/10 text-emerald-500 border-emerald-500/20",
    Completed: "bg-blue-500/10 text-blue-400 border-blue-500/20",
    Cancelled: "bg-red-500/10 text-red-400 border-red-500/20",
};

function formatDate(date: string) {
    if (!date) return "Date unavailable";

    const parsed = new Date(`${date}T00:00:00`);

    if (Number.isNaN(parsed.getTime())) return date;

    return parsed.toLocaleDateString("en-IN", {
        day: "numeric",
        month: "long",
        year: "numeric",
    });
}

function formatShortDate(date: string) {
    if (!date) return "--";

    const parsed = new Date(`${date}T00:00:00`);

    if (Number.isNaN(parsed.getTime())) return "--";

    return parsed.toLocaleDateString("en-IN", {
        day: "numeric",
        month: "short",
    });
}

function getToday() {
    const date = new Date();
    date.setMinutes(date.getMinutes() - date.getTimezoneOffset());
    return date.toISOString().split("T")[0];
}

export default function CustomerAppointmentsPage() {
    const [bookings, setBookings] = useState<Booking[]>([]);
    const [activeFilter, setActiveFilter] = useState<FilterType>("All");
    const [search, setSearch] = useState("");
    const [selectedBooking, setSelectedBooking] = useState<Booking | null>(null);
    const [cancelBooking, setCancelBooking] = useState<Booking | null>(null);
    const [rescheduleBooking, setRescheduleBooking] = useState<Booking | null>(null);
    const [newDate, setNewDate] = useState("");
    const [newTime, setNewTime] = useState("");
    const [today, setToday] = useState("");



    useEffect(() => {
        setToday(getToday());

        const makeDate = (daysFromToday: number) => {
            const date = new Date();
            date.setDate(date.getDate() + daysFromToday);
            date.setMinutes(date.getMinutes() - date.getTimezoneOffset());
            return date.toISOString().split("T")[0];
        };

        const demoBookings: Booking[] = [
            {
                id: "NIB-DEMO-1001",
                name: "Jessica Davis",
                email: "jessica@example.com",
                phone: "9876543210",
                service: "Signature Manicure",
                date: makeDate(3),
                time: "11:00 AM",
                notes: "Classic nude pink nail finish.",
                status: "Confirmed",
                createdAt: new Date().toISOString(),
            },
            {
                id: "NIB-DEMO-1002",
                name: "Jessica Davis",
                email: "jessica@example.com",
                phone: "9876543210",
                service: "Luxury Nail Extensions",
                date: makeDate(7),
                time: "02:00 PM",
                notes: "Almond shape with elegant French tips.",
                status: "Pending",
                createdAt: new Date().toISOString(),
            },
            {
                id: "NIB-DEMO-1003",
                name: "Jessica Davis",
                email: "jessica@example.com",
                phone: "9876543210",
                service: "Creative Nail Art",
                date: makeDate(-5),
                time: "04:00 PM",
                notes: "Minimal floral nail art.",
                status: "Completed",
                createdAt: new Date().toISOString(),
            },
            {
                id: "NIB-DEMO-1004",
                name: "Jessica Davis",
                email: "jessica@example.com",
                phone: "9876543210",
                service: "Luxury Pedicure",
                date: makeDate(-10),
                time: "12:00 PM",
                notes: "Relaxing pedicure session.",
                status: "Cancelled",
                createdAt: new Date().toISOString(),
            },
        ];

        try {
            const saved = JSON.parse(
                localStorage.getItem("nailed-it-bookings") || "[]"
            );

            const existingBookings: Booking[] = Array.isArray(saved) ? saved : [];

            const existingIds = new Set(
                existingBookings.map((booking) => booking.id)
            );

            const missingDemoBookings = demoBookings.filter(
                (booking) => !existingIds.has(booking.id)
            );

            const finalBookings = [
                ...missingDemoBookings,
                ...existingBookings,
            ];

            localStorage.setItem(
                "nailed-it-bookings",
                JSON.stringify(finalBookings)
            );

            setBookings(finalBookings);
        } catch (error) {
            console.error("Appointment loading error:", error);
            toast.error("Unable to load appointments.");
        }
    }, []);



    const updateStorage = (updated: Booking[]) => {
        try {
            localStorage.setItem(
                "nailed-it-bookings",
                JSON.stringify(updated)
            );
            setBookings(updated);
        } catch {
            toast.error("Unable to update appointment.");
        }
    };

    const counts = useMemo(() => {
        return {
            All: bookings.length,
            Pending: bookings.filter((b) => b.status === "Pending").length,
            Confirmed: bookings.filter((b) => b.status === "Confirmed").length,
            Completed: bookings.filter((b) => b.status === "Completed").length,
            Cancelled: bookings.filter((b) => b.status === "Cancelled").length,
        };
    }, [bookings]);

    const filteredBookings = useMemo(() => {
        return bookings
            .filter((booking) => {
                const matchesFilter =
                    activeFilter === "All" || booking.status === activeFilter;

                const query = search.toLowerCase();

                const matchesSearch =
                    booking.id?.toLowerCase().includes(query) ||
                    booking.service?.toLowerCase().includes(query) ||
                    booking.name?.toLowerCase().includes(query);

                return matchesFilter && matchesSearch;
            })
            .sort((a, b) => {
                return new Date(`${b.date}T00:00:00`).getTime() -
                    new Date(`${a.date}T00:00:00`).getTime();
            });
    }, [bookings, activeFilter, search]);

    const handleCancel = () => {
        if (!cancelBooking) return;

        const updated = bookings.map((booking) =>
            booking.id === cancelBooking.id
                ? { ...booking, status: "Cancelled" as BookingStatus }
                : booking
        );

        updateStorage(updated);
        setCancelBooking(null);
        setSelectedBooking(null);
        toast.success("Appointment cancelled successfully.");
    };

    const openReschedule = (booking: Booking) => {
        setSelectedBooking(null);
        setNewDate(booking.date);
        setNewTime(booking.time);
        setRescheduleBooking(booking);
    };

    const handleReschedule = () => {
        if (!rescheduleBooking || !newDate || !newTime) {
            toast.error("Please select a date and time.");
            return;
        }

        if (newDate < today) {
            toast.error("Please select a future date.");
            return;
        }

        const updated = bookings.map((booking) =>
            booking.id === rescheduleBooking.id
                ? {
                    ...booking,
                    date: newDate,
                    time: newTime,
                    status: "Pending" as BookingStatus,
                }
                : booking
        );

        updateStorage(updated);
        setRescheduleBooking(null);
        toast.success("Reschedule request saved successfully.");
    };

    const upcomingCount = bookings.filter(
        (b) =>
            (b.status === "Pending" || b.status === "Confirmed") &&
            b.date >= today
    ).length;

    const nextAppointment = bookings
        .filter(
            (b) =>
                (b.status === "Pending" || b.status === "Confirmed") &&
                b.date >= today
        )
        .sort((a, b) => a.date.localeCompare(b.date))[0];

    return (
        <div className="min-h-screen space-y-8 p-5 sm:p-8 lg:p-10">
            {/* Page heading */}
            <div className="flex flex-col justify-between gap-5 sm:flex-row sm:items-end">
                <div>
                    <div className="mb-3 flex items-center gap-2 text-xs font-semibold tracking-[0.25em] text-[#C6A56B]">
                        <Sparkles size={15} />
                        YOUR BEAUTY JOURNEY
                    </div>

                    <h1 className="font-serif text-3xl sm:text-4xl">
                        My Appointments
                    </h1>

                    <p className="mt-3 max-w-xl text-sm leading-6 text-[var(--muted)]">
                        Manage your salon visits, view booking details and
                        keep your beauty appointments organised.
                    </p>
                </div>

                <a
                    href="/book-appointment"
                    className="inline-flex w-fit items-center gap-2 bg-[#C6A56B] px-5 py-3 text-sm font-semibold text-black transition hover:bg-[#d8bb87]"
                >
                    <CalendarDays size={17} />
                    Book New Appointment
                </a>
            </div>

            {/* Summary cards */}
            <div className="grid gap-4 sm:grid-cols-2 xl:grid-cols-4">
                <SummaryCard
                    label="Total Bookings"
                    value={bookings.length}
                    icon={<CalendarDays size={20} />}
                />
                <SummaryCard
                    label="Upcoming Visits"
                    value={upcomingCount}
                    icon={<Clock3 size={20} />}
                />
                <SummaryCard
                    label="Pending Requests"
                    value={counts.Pending}
                    icon={<AlertCircle size={20} />}
                />
                <SummaryCard
                    label="Completed Visits"
                    value={counts.Completed}
                    icon={<CheckCircle2 size={20} />}
                />
            </div>

            {/* Next appointment */}
            {nextAppointment && (
                <div className="relative overflow-hidden border border-[#C6A56B]/30 bg-[#C6A56B]/10 p-6 sm:p-7">
                    <div className="absolute -right-10 -top-10 h-44 w-44 rounded-full bg-[#C6A56B]/10 blur-3xl" />

                    <div className="relative flex flex-col justify-between gap-5 sm:flex-row sm:items-center">
                        <div>
                            <p className="text-xs font-semibold tracking-[0.2em] text-[#C6A56B]">
                                YOUR NEXT VISIT
                            </p>

                            <h2 className="mt-3 font-serif text-2xl">
                                {nextAppointment.service}
                            </h2>

                            <div className="mt-4 flex flex-wrap gap-5 text-sm text-[var(--muted)]">
                                <span className="flex items-center gap-2">
                                    <CalendarDays size={16} className="text-[#C6A56B]" />
                                    {formatDate(nextAppointment.date)}
                                </span>

                                <span className="flex items-center gap-2">
                                    <Clock3 size={16} className="text-[#C6A56B]" />
                                    {nextAppointment.time}
                                </span>
                            </div>
                        </div>

                        <button
                            onClick={() => setSelectedBooking(nextAppointment)}
                            className="flex w-fit items-center gap-2 border border-[#C6A56B]/40 px-5 py-3 text-sm transition hover:bg-[#C6A56B]/10"
                        >
                            View Details
                            <ChevronRight size={17} />
                        </button>
                    </div>
                </div>
            )}

            {/* Appointment list */}
            <section className="border border-[var(--border)] bg-[var(--surface)]">
                <div className="flex flex-col gap-5 border-b border-[var(--border)] p-5 sm:p-6">
                    <div className="flex flex-col justify-between gap-4 lg:flex-row lg:items-center">
                        <div>
                            <h2 className="font-serif text-2xl">Booking History</h2>
                            <p className="mt-1 text-xs text-[var(--muted)]">
                                All your appointment requests in one place.
                            </p>
                        </div>

                        <div className="relative w-full lg:max-w-xs">
                            <Search
                                size={17}
                                className="absolute left-4 top-1/2 -translate-y-1/2 text-[var(--muted)]"
                            />
                            <input
                                value={search}
                                onChange={(e) => setSearch(e.target.value)}
                                placeholder="Search appointments..."
                                className="w-full border border-[var(--border)] bg-[var(--background)] py-3 pl-11 pr-4 text-sm outline-none focus:border-[#C6A56B]"
                            />
                        </div>
                    </div>

                    <div className="flex gap-2 overflow-x-auto pb-1">
                        {filters.map((filter) => (
                            <button
                                key={filter}
                                onClick={() => setActiveFilter(filter)}
                                className={`flex shrink-0 items-center gap-2 px-4 py-2.5 text-xs font-medium transition ${activeFilter === filter
                                    ? "bg-[#C6A56B] text-black"
                                    : "border border-[var(--border)] text-[var(--muted)] hover:border-[#C6A56B]"
                                    }`}
                            >
                                {filter}
                                <span className="opacity-70">{counts[filter]}</span>
                            </button>
                        ))}
                    </div>
                </div>

                {filteredBookings.length === 0 ? (
                    <div className="px-6 py-20 text-center">
                        <div className="mx-auto flex h-16 w-16 items-center justify-center rounded-full bg-[#C6A56B]/10 text-[#C6A56B]">
                            <CalendarDays size={28} />
                        </div>

                        <h3 className="mt-5 font-serif text-2xl">
                            {bookings.length === 0
                                ? "No appointments yet"
                                : "No matching appointments"}
                        </h3>

                        <p className="mx-auto mt-2 max-w-sm text-sm leading-6 text-[var(--muted)]">
                            {bookings.length === 0
                                ? "Your beauty journey starts here. Book your first appointment with us."
                                : "Try changing your search or selecting another booking status."}
                        </p>

                        {bookings.length === 0 && (
                            <a
                                href="/book-appointment"
                                className="mt-6 inline-flex items-center gap-2 bg-[#C6A56B] px-6 py-3 text-sm font-semibold text-black"
                            >
                                Book Appointment
                                <ChevronRight size={17} />
                            </a>
                        )}
                    </div>
                ) : (
                    <div className="divide-y divide-[var(--border)]">
                        {filteredBookings.map((booking) => (
                            <div
                                key={booking.id}
                                className="flex flex-col justify-between gap-5 p-5 transition hover:bg-[var(--background)]/50 sm:flex-row sm:items-center sm:p-6"
                            >
                                <div className="flex min-w-0 gap-4">
                                    <div className="flex h-14 w-14 shrink-0 flex-col items-center justify-center border border-[#C6A56B]/30 bg-[#C6A56B]/10">
                                        <span className="text-[10px] uppercase text-[#C6A56B]">
                                            {formatShortDate(booking.date).split(" ")[1] || ""}
                                        </span>
                                        <span className="text-xl font-semibold">
                                            {formatShortDate(booking.date).split(" ")[0] || "--"}
                                        </span>
                                    </div>

                                    <div className="min-w-0">
                                        <h3 className="truncate font-medium">
                                            {booking.service}
                                        </h3>

                                        <p className="mt-1 text-xs text-[var(--muted)]">
                                            Booking ID: {booking.id}
                                        </p>

                                        <div className="mt-3 flex flex-wrap gap-4 text-xs text-[var(--muted)]">
                                            <span className="flex items-center gap-1.5">
                                                <CalendarDays size={14} />
                                                {formatDate(booking.date)}
                                            </span>

                                            <span className="flex items-center gap-1.5">
                                                <Clock3 size={14} />
                                                {booking.time}
                                            </span>
                                        </div>
                                    </div>
                                </div>

                                <div className="flex flex-wrap items-center justify-between gap-3 sm:justify-end">
                                    <span
                                        className={`border px-3 py-1.5 text-[10px] font-semibold uppercase tracking-wider ${statusStyles[booking.status] || statusStyles.Pending
                                            }`}
                                    >
                                        {booking.status || "Pending"}
                                    </span>

                                    <button
                                        onClick={() => setSelectedBooking(booking)}
                                        className="flex items-center gap-2 border border-[var(--border)] px-4 py-2.5 text-xs transition hover:border-[#C6A56B] hover:text-[#C6A56B]"
                                    >
                                        <Eye size={15} />
                                        Details
                                    </button>
                                </div>
                            </div>
                        ))}
                    </div>
                )}
            </section>

            {/* Details modal */}
            {selectedBooking && (
                <Modal onClose={() => setSelectedBooking(null)}>
                    <div className="flex items-start justify-between gap-4">
                        <div>
                            <p className="text-xs font-semibold tracking-[0.2em] text-[#C6A56B]">
                                APPOINTMENT DETAILS
                            </p>
                            <h2 className="mt-2 font-serif text-2xl">
                                Your Booking
                            </h2>
                            <p className="mt-1 text-xs text-[var(--muted)]">
                                {selectedBooking.id}
                            </p>
                        </div>

                        <button
                            onClick={() => setSelectedBooking(null)}
                            className="p-2 text-[var(--muted)] hover:text-[var(--foreground)]"
                        >
                            <X size={20} />
                        </button>
                    </div>

                    <div className="mt-6 border border-[#C6A56B]/30 bg-[#C6A56B]/5 p-5">
                        <div className="flex items-center justify-between gap-3">
                            <div>
                                <p className="text-xs text-[var(--muted)]">Selected Service</p>
                                <h3 className="mt-1 font-serif text-xl">
                                    {selectedBooking.service}
                                </h3>
                            </div>

                            <span
                                className={`border px-3 py-1.5 text-[10px] font-semibold ${statusStyles[selectedBooking.status] || statusStyles.Pending
                                    }`}
                            >
                                {selectedBooking.status || "Pending"}
                            </span>
                        </div>
                    </div>

                    <div className="mt-6 grid gap-5 sm:grid-cols-2">
                        <DetailItem
                            icon={<CalendarDays size={17} />}
                            label="Appointment Date"
                            value={formatDate(selectedBooking.date)}
                        />
                        <DetailItem
                            icon={<Clock3 size={17} />}
                            label="Appointment Time"
                            value={selectedBooking.time}
                        />
                        <DetailItem
                            icon={<UserRound size={17} />}
                            label="Customer Name"
                            value={selectedBooking.name}
                        />
                        <DetailItem
                            icon={<Phone size={17} />}
                            label="Phone Number"
                            value={selectedBooking.phone}
                        />
                        <DetailItem
                            icon={<Mail size={17} />}
                            label="Email Address"
                            value={selectedBooking.email}
                        />
                        <DetailItem
                            icon={<FileText size={17} />}
                            label="Booking ID"
                            value={selectedBooking.id}
                        />
                    </div>

                    {selectedBooking.notes && (
                        <div className="mt-6 border-t border-[var(--border)] pt-5">
                            <p className="text-xs text-[var(--muted)]">
                                Special Requests
                            </p>
                            <p className="mt-2 text-sm leading-6">
                                {selectedBooking.notes}
                            </p>
                        </div>
                    )}

                    {(selectedBooking.status === "Pending" ||
                        selectedBooking.status === "Confirmed") && (
                            <div className="mt-7 flex flex-col gap-3 border-t border-[var(--border)] pt-6 sm:flex-row">
                                <button
                                    onClick={() => openReschedule(selectedBooking)}
                                    className="flex flex-1 items-center justify-center gap-2 bg-[#C6A56B] px-4 py-3 text-sm font-semibold text-black hover:bg-[#d8bb87]"
                                >
                                    <CalendarClock size={17} />
                                    Request Reschedule
                                </button>

                                <button
                                    onClick={() => setCancelBooking(selectedBooking)}
                                    className="flex items-center justify-center gap-2 border border-red-500/30 px-4 py-3 text-sm text-red-400 hover:bg-red-500/10"
                                >
                                    <Ban size={17} />
                                    Cancel
                                </button>
                            </div>
                        )}
                </Modal>
            )}

            {/* Cancel confirmation modal */}
            {cancelBooking && (
                <Modal onClose={() => setCancelBooking(null)}>
                    <div className="text-center">
                        <div className="mx-auto flex h-14 w-14 items-center justify-center rounded-full bg-red-500/10 text-red-400">
                            <AlertCircle size={26} />
                        </div>

                        <h2 className="mt-5 font-serif text-2xl">
                            Cancel Appointment?
                        </h2>

                        <p className="mt-3 text-sm leading-6 text-[var(--muted)]">
                            Are you sure you want to cancel your appointment for{" "}
                            <strong className="text-[var(--foreground)]">
                                {cancelBooking.service}
                            </strong>
                            ? This action will update the booking status.
                        </p>

                        <div className="mt-7 flex gap-3">
                            <button
                                onClick={() => setCancelBooking(null)}
                                className="flex-1 border border-[var(--border)] px-4 py-3 text-sm"
                            >
                                Keep Appointment
                            </button>

                            <button
                                onClick={handleCancel}
                                className="flex-1 bg-red-500 px-4 py-3 text-sm font-semibold text-white hover:bg-red-600"
                            >
                                Yes, Cancel
                            </button>
                        </div>
                    </div>
                </Modal>
            )}

            {/* Reschedule modal */}
            {rescheduleBooking && (
                <Modal onClose={() => setRescheduleBooking(null)}>
                    <div className="flex items-center justify-between">
                        <div>
                            <p className="text-xs font-semibold tracking-[0.2em] text-[#C6A56B]">
                                CHANGE YOUR VISIT
                            </p>
                            <h2 className="mt-2 font-serif text-2xl">
                                Reschedule Appointment
                            </h2>
                        </div>

                        <button
                            onClick={() => setRescheduleBooking(null)}
                            className="p-2 text-[var(--muted)]"
                        >
                            <X size={20} />
                        </button>
                    </div>

                    <p className="mt-3 text-sm text-[var(--muted)]">
                        {rescheduleBooking.service}
                    </p>

                    <div className="mt-7 space-y-5">
                        <label className="block text-xs text-[var(--muted)]">
                            New Appointment Date
                            <input
                                type="date"
                                min={today}
                                value={newDate}
                                onChange={(e) => setNewDate(e.target.value)}
                                className="mt-2 w-full border border-[var(--border)] bg-[var(--background)] px-4 py-3 text-sm text-[var(--foreground)] outline-none focus:border-[#C6A56B]"
                            />
                        </label>

                        <label className="block text-xs text-[var(--muted)]">
                            New Preferred Time
                            <select
                                value={newTime}
                                onChange={(e) => setNewTime(e.target.value)}
                                className="mt-2 w-full border border-[var(--border)] bg-[var(--background)] px-4 py-3 text-sm text-[var(--foreground)] outline-none focus:border-[#C6A56B]"
                            >
                                <option value="">Select time</option>
                                {timeSlots.map((slot) => (
                                    <option key={slot} value={slot}>
                                        {slot}
                                    </option>
                                ))}
                            </select>
                        </label>
                    </div>

                    <div className="mt-7 flex gap-3">
                        <button
                            onClick={() => setRescheduleBooking(null)}
                            className="flex-1 border border-[var(--border)] px-4 py-3 text-sm"
                        >
                            Go Back
                        </button>

                        <button
                            onClick={handleReschedule}
                            className="flex-1 bg-[#C6A56B] px-4 py-3 text-sm font-semibold text-black hover:bg-[#d8bb87]"
                        >
                            Save Changes
                        </button>
                    </div>

                    <p className="mt-4 text-xs leading-5 text-[var(--muted)]">
                        Demo mode: rescheduling saves a new Pending request locally.
                        It does not check live salon availability.
                    </p>
                </Modal>
            )}
        </div>
    );
}

function SummaryCard({
    label,
    value,
    icon,
}: {
    label: string;
    value: number;
    icon: React.ReactNode;
}) {
    return (
        <div className="border border-[var(--border)] bg-[var(--surface)] p-5">
            <div className="flex items-center justify-between">
                <div className="flex h-10 w-10 items-center justify-center bg-[#C6A56B]/10 text-[#C6A56B]">
                    {icon}
                </div>
                <span className="text-2xl font-semibold tabular-nums">{value}</span>
            </div>
            <p className="mt-4 text-xs text-[var(--muted)]">{label}</p>
        </div>
    );
}

function DetailItem({
    icon,
    label,
    value,
}: {
    icon: React.ReactNode;
    label: string;
    value: string;
}) {
    return (
        <div className="flex min-w-0 gap-3">
            <div className="mt-0.5 text-[#C6A56B]">{icon}</div>
            <div className="min-w-0">
                <p className="text-[11px] text-[var(--muted)]">{label}</p>
                <p className="mt-1 break-words text-sm">{value || "Not provided"}</p>
            </div>
        </div>
    );
}

function Modal({
    children,
    onClose,
}: {
    children: React.ReactNode;
    onClose: () => void;
}) {
    return (
        <div
            className="fixed inset-0 z-[100] flex items-center justify-center overflow-y-auto bg-black/75 p-4 backdrop-blur-sm"
            onMouseDown={(e) => {
                if (e.target === e.currentTarget) onClose();
            }}
        >
            <div className="my-auto w-full max-w-xl border border-[var(--border)] bg-[var(--surface)] p-6 shadow-2xl sm:p-8">
                {children}
            </div>
        </div>
    );
}
