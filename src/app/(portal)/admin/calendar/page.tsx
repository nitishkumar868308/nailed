
"use client";

import { useEffect, useMemo, useState } from "react";
import {
    CalendarDays,
    ChevronLeft,
    ChevronRight,
    Clock3,
    UserRound,
    Mail,
    Phone,
    X,
    CheckCircle2,
    CircleAlert,
    CalendarCheck,
    Plus,
} from "lucide-react";
import {
    getAppointments,
    subscribeToAppointments,
    type Appointment,
} from "@/lib/appointments";

const statusColors: Record<string, string> = {
    Pending: "bg-amber-500",
    Confirmed: "bg-blue-500",
    Rejected: "bg-red-500",
    "In Progress": "bg-purple-500",
    Completed: "bg-emerald-500",
    Cancelled: "bg-gray-500",
};

const statusText: Record<string, string> = {
    Pending: "text-amber-500 bg-amber-500/10",
    Confirmed: "text-blue-500 bg-blue-500/10",
    Rejected: "text-red-500 bg-red-500/10",
    "In Progress": "text-purple-500 bg-purple-500/10",
    Completed: "text-emerald-500 bg-emerald-500/10",
    Cancelled: "text-gray-500 bg-gray-500/10",
};

const monthNames = [
    "January", "February", "March", "April", "May", "June",
    "July", "August", "September", "October", "November", "December",
];

const formatDate = (date: string) =>
    date
        ? new Date(`${date}T00:00:00`).toLocaleDateString("en-IN", {
            day: "2-digit",
            month: "long",
            year: "numeric",
        })
        : "—";

const localDateKey = (date: Date) => {
    const year = date.getFullYear();
    const month = String(date.getMonth() + 1).padStart(2, "0");
    const day = String(date.getDate()).padStart(2, "0");
    return `${year}-${month}-${day}`;
};

export default function AdminCalendarPage() {
    const today = new Date();

    const [appointments, setAppointments] = useState<Appointment[]>([]);
    const [currentMonth, setCurrentMonth] = useState(
        new Date(today.getFullYear(), today.getMonth(), 1)
    );
    const [selectedDate, setSelectedDate] = useState(localDateKey(today));
    const [selectedAppointment, setSelectedAppointment] =
        useState<Appointment | null>(null);
    const [statusFilter, setStatusFilter] = useState("All");

    useEffect(() => {
        const refresh = () => setAppointments(getAppointments());
        refresh();
        return subscribeToAppointments(refresh);
    }, []);

    const year = currentMonth.getFullYear();
    const month = currentMonth.getMonth();

    const calendarDays = useMemo(() => {
        const firstDay = new Date(year, month, 1).getDay();
        const totalDays = new Date(year, month + 1, 0).getDate();
        const previousMonthDays = new Date(year, month, 0).getDate();

        const totalCells = Math.ceil((firstDay + totalDays) / 7) * 7;

        return Array.from({ length: totalCells }, (_, index) => {
            const dayNumber = index - firstDay + 1;

            if (dayNumber <= 0) {
                return {
                    date: new Date(year, month - 1, previousMonthDays + dayNumber),
                    current: false,
                };
            }

            if (dayNumber > totalDays) {
                return {
                    date: new Date(year, month + 1, dayNumber - totalDays),
                    current: false,
                };
            }

            return {
                date: new Date(year, month, dayNumber),
                current: true,
            };
        });
    }, [year, month]);

    const appointmentsByDate = useMemo(() => {
        const grouped: Record<string, Appointment[]> = {};

        appointments.forEach((appointment) => {
            if (!appointment.date) return;
            grouped[appointment.date] ||= [];
            grouped[appointment.date].push(appointment);
        });

        Object.values(grouped).forEach((items) => {
            items.sort((a, b) => a.time.localeCompare(b.time));
        });

        return grouped;
    }, [appointments]);

    const selectedAppointments = useMemo(() => {
        return (appointmentsByDate[selectedDate] || []).filter(
            (appointment) =>
                statusFilter === "All" || appointment.status === statusFilter
        );
    }, [appointmentsByDate, selectedDate, statusFilter]);

    const monthAppointments = appointments.filter((appointment) => {
        if (!appointment.date) return false;
        const date = new Date(`${appointment.date}T00:00:00`);
        return date.getFullYear() === year && date.getMonth() === month;
    });

    const confirmedCount = monthAppointments.filter(
        (item) => item.status === "Confirmed"
    ).length;

    const pendingCount = monthAppointments.filter(
        (item) => item.status === "Pending"
    ).length;

    const completedCount = monthAppointments.filter(
        (item) => item.status === "Completed"
    ).length;

    const changeMonth = (amount: number) => {
        setCurrentMonth(new Date(year, month + amount, 1));
    };

    const goToday = () => {
        setCurrentMonth(new Date(today.getFullYear(), today.getMonth(), 1));
        setSelectedDate(localDateKey(today));
    };

    const isToday = (date: Date) =>
        localDateKey(date) === localDateKey(today);

    return (
        <div className="min-h-screen space-y-7 bg-[var(--background)] p-4 text-[var(--foreground)] sm:p-6 lg:p-8">
            <div className="flex flex-col justify-between gap-4 sm:flex-row sm:items-center">
                <div>
                    <p className="mb-2 text-xs font-semibold uppercase tracking-[0.25em] text-[#C6A56B]">
                        Studio Schedule
                    </p>
                    <h1 className="text-2xl font-semibold sm:text-3xl">
                        Appointment Calendar
                    </h1>
                    <p className="mt-2 text-sm text-[var(--muted)]">
                        View and track all studio appointments by date.
                    </p>
                </div>

                <button
                    onClick={() => {
                        window.location.href = "/admin/appointments";
                    }}
                    className="inline-flex items-center justify-center gap-2 rounded-xl bg-[#C6A56B] px-4 py-3 text-sm font-semibold text-black transition hover:bg-[#d6b77d]"
                >
                    <Plus size={17} />
                    Manage Appointments
                </button>
            </div>

            <div className="grid grid-cols-1 gap-4 sm:grid-cols-3">
                {[
                    {
                        label: "This Month",
                        value: monthAppointments.length,
                        icon: CalendarDays,
                        color: "text-[#C6A56B]",
                    },
                    {
                        label: "Confirmed",
                        value: confirmedCount,
                        icon: CalendarCheck,
                        color: "text-blue-500",
                    },
                    {
                        label: "Pending",
                        value: pendingCount,
                        icon: CircleAlert,
                        color: "text-amber-500",
                    },
                ].map((stat) => {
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
                            <p className="mt-4 text-3xl font-semibold">{stat.value}</p>
                        </div>
                    );
                })}
            </div>

            <div className="grid grid-cols-1 gap-6 xl:grid-cols-[1.5fr_1fr]">
                <section className="overflow-hidden rounded-2xl border border-[var(--border)] bg-[var(--surface)]">
                    <div className="flex flex-col justify-between gap-4 border-b border-[var(--border)] p-5 sm:flex-row sm:items-center">
                        <div>
                            <h2 className="text-xl font-semibold">
                                {monthNames[month]} {year}
                            </h2>
                            <p className="mt-1 text-xs text-[var(--muted)]">
                                {monthAppointments.length} appointments scheduled
                            </p>
                        </div>

                        <div className="flex items-center gap-2">
                            <button
                                onClick={goToday}
                                className="rounded-lg border border-[var(--border)] px-3 py-2 text-xs font-medium hover:border-[#C6A56B]"
                            >
                                Today
                            </button>
                            <button
                                onClick={() => changeMonth(-1)}
                                className="rounded-lg border border-[var(--border)] p-2 hover:border-[#C6A56B]"
                                aria-label="Previous month"
                            >
                                <ChevronLeft size={18} />
                            </button>
                            <button
                                onClick={() => changeMonth(1)}
                                className="rounded-lg border border-[var(--border)] p-2 hover:border-[#C6A56B]"
                                aria-label="Next month"
                            >
                                <ChevronRight size={18} />
                            </button>
                        </div>
                    </div>

                    <div className="grid grid-cols-7 border-b border-[var(--border)]">
                        {["Sun", "Mon", "Tue", "Wed", "Thu", "Fri", "Sat"].map(
                            (day) => (
                                <div
                                    key={day}
                                    className="py-3 text-center text-[10px] font-semibold uppercase tracking-wider text-[var(--muted)] sm:text-xs"
                                >
                                    {day}
                                </div>
                            )
                        )}
                    </div>

                    <div className="grid grid-cols-7">
                        {calendarDays.map(({ date, current }, index) => {
                            const key = localDateKey(date);
                            const dayAppointments = appointmentsByDate[key] || [];
                            const selected = selectedDate === key;

                            const uniqueStatuses = Array.from(
                                new Set(dayAppointments.map((item) => item.status))
                            );

                            return (
                                <button
                                    key={`${key}-${index}`}
                                    onClick={() => setSelectedDate(key)}
                                    className={`relative min-h-[76px] border-b border-r border-[var(--border)] p-2 text-left transition sm:min-h-[105px] ${selected
                                            ? "bg-[#C6A56B]/15 ring-1 ring-inset ring-[#C6A56B]"
                                            : "hover:bg-[var(--background)]"
                                        } ${!current ? "opacity-35" : ""}`}
                                >
                                    <span
                                        className={`flex h-7 w-7 items-center justify-center rounded-full text-xs font-medium ${isToday(date)
                                                ? "bg-[#C6A56B] text-black"
                                                : "text-[var(--foreground)]"
                                            }`}
                                    >
                                        {date.getDate()}
                                    </span>

                                    {dayAppointments.length > 0 && (
                                        <>
                                            <div className="mt-2 hidden space-y-1 sm:block">
                                                {dayAppointments.slice(0, 2).map((item) => (
                                                    <div
                                                        key={item.id}
                                                        className="truncate rounded px-1.5 py-1 text-[10px] text-[var(--foreground)]"
                                                    >
                                                        <span
                                                            className={`mr-1 inline-block h-1.5 w-1.5 rounded-full ${statusColors[item.status] || "bg-gray-500"}`}
                                                        />
                                                        {item.time} {item.name}
                                                    </div>
                                                ))}
                                                {dayAppointments.length > 2 && (
                                                    <p className="px-1 text-[10px] text-[var(--muted)]">
                                                        +{dayAppointments.length - 2} more
                                                    </p>
                                                )}
                                            </div>

                                            <div className="mt-2 flex gap-1 sm:hidden">
                                                {uniqueStatuses.slice(0, 4).map((status) => (
                                                    <span
                                                        key={status}
                                                        className={`h-1.5 w-1.5 rounded-full ${statusColors[status]}`}
                                                    />
                                                ))}
                                            </div>
                                        </>
                                    )}
                                </button>
                            );
                        })}
                    </div>

                    <div className="flex flex-wrap gap-x-4 gap-y-2 p-4">
                        {Object.entries(statusColors).map(([status, color]) => (
                            <div
                                key={status}
                                className="flex items-center gap-1.5 text-[10px] text-[var(--muted)]"
                            >
                                <span className={`h-2 w-2 rounded-full ${color}`} />
                                {status}
                            </div>
                        ))}
                    </div>
                </section>

                <section className="rounded-2xl border border-[var(--border)] bg-[var(--surface)]">
                    <div className="border-b border-[var(--border)] p-5">
                        <p className="text-xs font-semibold uppercase tracking-wider text-[#C6A56B]">
                            Selected Date
                        </p>
                        <h2 className="mt-2 text-xl font-semibold">
                            {formatDate(selectedDate)}
                        </h2>
                        <p className="mt-1 text-sm text-[var(--muted)]">
                            {selectedAppointments.length} matching appointments
                        </p>
                    </div>

                    <div className="border-b border-[var(--border)] p-4">
                        <select
                            value={statusFilter}
                            onChange={(e) => setStatusFilter(e.target.value)}
                            className="w-full rounded-xl border border-[var(--border)] bg-[var(--background)] px-3 py-2.5 text-sm outline-none focus:border-[#C6A56B]"
                        >
                            <option value="All">All Statuses</option>
                            {Object.keys(statusText).map((status) => (
                                <option key={status} value={status}>
                                    {status}
                                </option>
                            ))}
                        </select>
                    </div>

                    <div className="max-h-[620px] space-y-3 overflow-y-auto p-4">
                        {selectedAppointments.map((appointment) => (
                            <button
                                key={appointment.id}
                                onClick={() => setSelectedAppointment(appointment)}
                                className="w-full rounded-xl border border-[var(--border)] bg-[var(--background)] p-4 text-left transition hover:border-[#C6A56B]"
                            >
                                <div className="flex items-start justify-between gap-3">
                                    <div>
                                        <p className="font-semibold">
                                            {appointment.name}
                                        </p>
                                        <p className="mt-1 text-xs text-[var(--muted)]">
                                            {appointment.service}
                                        </p>
                                    </div>
                                    <span
                                        className={`rounded-full px-2.5 py-1 text-[10px] font-semibold ${statusText[appointment.status] || statusText.Pending}`}
                                    >
                                        {appointment.status}
                                    </span>
                                </div>

                                <div className="mt-4 flex flex-wrap gap-x-4 gap-y-2 text-xs text-[var(--muted)]">
                                    <span className="flex items-center gap-1.5">
                                        <Clock3 size={13} />
                                        {appointment.time}
                                    </span>
                                    {appointment.assignedStaff && (
                                        <span className="flex items-center gap-1.5">
                                            <UserRound size={13} />
                                            {appointment.assignedStaff.name}
                                        </span>
                                    )}
                                </div>
                            </button>
                        ))}

                        {selectedAppointments.length === 0 && (
                            <div className="py-14 text-center">
                                <CalendarDays
                                    size={34}
                                    className="mx-auto mb-3 text-[var(--muted)]"
                                />
                                <p className="font-medium">No appointments</p>
                                <p className="mt-1 text-xs text-[var(--muted)]">
                                    No bookings match this date and status.
                                </p>
                            </div>
                        )}
                    </div>
                </section>
            </div>

            {selectedAppointment && (
                <div
                    className="fixed inset-0 z-[100] flex items-center justify-center bg-black/70 p-4 backdrop-blur-sm"
                    onClick={() => setSelectedAppointment(null)}
                >
                    <div
                        className="w-full max-w-lg rounded-2xl border border-[var(--border)] bg-[var(--surface)] p-6 shadow-2xl"
                        onClick={(e) => e.stopPropagation()}
                    >
                        <div className="mb-6 flex items-start justify-between">
                            <div>
                                <p className="text-xs font-semibold uppercase tracking-wider text-[#C6A56B]">
                                    Appointment Details
                                </p>
                                <h2 className="mt-2 text-xl font-semibold">
                                    {selectedAppointment.name}
                                </h2>
                                <p className="mt-1 text-xs text-[var(--muted)]">
                                    {selectedAppointment.id}
                                </p>
                            </div>
                            <button
                                onClick={() => setSelectedAppointment(null)}
                                className="rounded-lg p-2 hover:bg-[var(--background)]"
                            >
                                <X size={19} />
                            </button>
                        </div>

                        <div className="space-y-4">
                            <div className="rounded-xl bg-[var(--background)] p-4">
                                <p className="font-semibold">
                                    {selectedAppointment.service}
                                </p>
                                <p className="mt-2 text-sm text-[var(--muted)]">
                                    {formatDate(selectedAppointment.date)} · {selectedAppointment.time}
                                </p>
                            </div>

                            <div className="space-y-3 text-sm">
                                <p className="flex items-center gap-3">
                                    <Mail size={16} className="text-[#C6A56B]" />
                                    {selectedAppointment.email || "No email provided"}
                                </p>
                                <p className="flex items-center gap-3">
                                    <Phone size={16} className="text-[#C6A56B]" />
                                    {selectedAppointment.phone || "No phone provided"}
                                </p>
                                <p className="flex items-center gap-3">
                                    <UserRound size={16} className="text-[#C6A56B]" />
                                    {selectedAppointment.assignedStaff?.name || "Staff not assigned"}
                                </p>
                            </div>

                            <div>
                                <p className="mb-2 text-xs text-[var(--muted)]">
                                    Appointment Status
                                </p>
                                <span
                                    className={`inline-flex rounded-full px-3 py-1.5 text-xs font-semibold ${statusText[selectedAppointment.status] || statusText.Pending}`}
                                >
                                    {selectedAppointment.status}
                                </span>
                            </div>

                            {selectedAppointment.notes && (
                                <div className="rounded-xl border border-[var(--border)] p-4">
                                    <p className="mb-1 text-xs text-[var(--muted)]">
                                        Customer Notes
                                    </p>
                                    <p className="text-sm">{selectedAppointment.notes}</p>
                                </div>
                            )}

                            <a
                                href="/admin/appointments"
                                className="flex w-full items-center justify-center gap-2 rounded-xl bg-[#C6A56B] py-3 text-sm font-semibold text-black hover:bg-[#d6b77d]"
                            >
                                Manage Appointment
                                <ChevronRight size={16} />
                            </a>
                        </div>
                    </div>
                </div>
            )}
        </div>
    );
}
