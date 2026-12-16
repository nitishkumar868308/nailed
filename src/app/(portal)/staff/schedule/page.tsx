
"use client";

import { useCallback, useEffect, useMemo, useState } from "react";
import Link from "next/link";
import {
    ChevronLeft,
    ChevronRight,
    CalendarDays,
    Clock3,
    User,
    ArrowUpRight,
    CalendarCheck,
    CircleAlert,
    ListFilter,
} from "lucide-react";
import { motion } from "motion/react";
import {
    getPortalSession,
    type PortalSession,
} from "@/lib/portal-auth";
import {
    getAppointments,
    subscribeToAppointments,
    type Appointment,
} from "@/lib/appointments";

const statusColors: Record<string, string> = {
    Pending: "bg-amber-500",
    Confirmed: "bg-blue-500",
    "In Progress": "bg-purple-500",
    Completed: "bg-emerald-500",
    Cancelled: "bg-red-500",
    Rejected: "bg-red-500",
};

const statusBadge: Record<string, string> = {
    Pending: "border-amber-500/20 bg-amber-500/10 text-amber-500",
    Confirmed: "border-blue-500/20 bg-blue-500/10 text-blue-500",
    "In Progress": "border-purple-500/20 bg-purple-500/10 text-purple-500",
    Completed: "border-emerald-500/20 bg-emerald-500/10 text-emerald-500",
    Cancelled: "border-red-500/20 bg-red-500/10 text-red-500",
    Rejected: "border-red-500/20 bg-red-500/10 text-red-500",
};

const weekDays = ["Sun", "Mon", "Tue", "Wed", "Thu", "Fri", "Sat"];

const getDateKey = (date: Date) => {
    const year = date.getFullYear();
    const month = String(date.getMonth() + 1).padStart(2, "0");
    const day = String(date.getDate()).padStart(2, "0");

    return `${year}-${month}-${day}`;
};

const formatDate = (date: string) => {
    if (!date) return "Date unavailable";

    return new Date(`${date}T00:00:00`).toLocaleDateString("en-IN", {
        weekday: "long",
        day: "numeric",
        month: "long",
        year: "numeric",
    });
};

export default function StaffSchedulePage() {
    const [session, setSession] = useState<PortalSession | null>(null);
    const [appointments, setAppointments] = useState<Appointment[]>([]);
    const [currentMonth, setCurrentMonth] = useState(() => {
        const today = new Date();
        return new Date(today.getFullYear(), today.getMonth(), 1);
    });
    const [selectedDate, setSelectedDate] = useState(getDateKey(new Date()));
    const [loading, setLoading] = useState(true);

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

    const assignedAppointments = useMemo(() => {
        if (!session?.staffId) return [];

        return appointments
            .filter(
                (appointment) =>
                    appointment.assignedStaff?.id === session.staffId
            )
            .sort((a, b) =>
                `${a.time}`.localeCompare(`${b.time}`)
            );
    }, [appointments, session]);

    const calendarDays = useMemo(() => {
        const year = currentMonth.getFullYear();
        const month = currentMonth.getMonth();

        const firstDay = new Date(year, month, 1).getDay();
        const daysInMonth = new Date(year, month + 1, 0).getDate();

        const cells: (Date | null)[] = [];

        for (let i = 0; i < firstDay; i++) {
            cells.push(null);
        }

        for (let day = 1; day <= daysInMonth; day++) {
            cells.push(new Date(year, month, day));
        }

        while (cells.length % 7 !== 0) {
            cells.push(null);
        }

        return cells;
    }, [currentMonth]);

    const appointmentsByDate = useMemo(() => {
        const map: Record<string, Appointment[]> = {};

        assignedAppointments.forEach((appointment) => {
            if (!appointment.date) return;

            if (!map[appointment.date]) {
                map[appointment.date] = [];
            }

            map[appointment.date].push(appointment);
        });

        return map;
    }, [assignedAppointments]);

    const selectedAppointments = appointmentsByDate[selectedDate] || [];

    const todayKey = getDateKey(new Date());

    const monthAppointments = useMemo(() => {
        const monthKey = `${currentMonth.getFullYear()}-${String(
            currentMonth.getMonth() + 1
        ).padStart(2, "0")}`;

        return assignedAppointments.filter(
            (appointment) => appointment.date.startsWith(monthKey)
        );
    }, [assignedAppointments, currentMonth]);

    const monthLabel = currentMonth.toLocaleDateString("en-IN", {
        month: "long",
        year: "numeric",
    });

    const changeMonth = (direction: number) => {
        setCurrentMonth(
            (previous) =>
                new Date(
                    previous.getFullYear(),
                    previous.getMonth() + direction,
                    1
                )
        );
    };

    const goToToday = () => {
        const today = new Date();
        setCurrentMonth(new Date(today.getFullYear(), today.getMonth(), 1));
        setSelectedDate(getDateKey(today));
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
                <CircleAlert className="mx-auto text-[#C6A56B]" size={30} />
                <p className="mt-3 text-sm text-[var(--foreground)]">
                    Staff session nahi mili. Please login again.
                </p>
                <Link
                    href="/portal-login"
                    className="mt-4 inline-flex rounded-xl bg-[#C6A56B] px-5 py-2.5 text-sm font-semibold text-[#111]"
                >
                    Login
                </Link>
            </div>
        );
    }

    return (
        <div className="space-y-6 pb-8">
            {/* Page Header */}
            <div className="flex flex-col justify-between gap-4 sm:flex-row sm:items-end">
                <div>
                    <div className="mb-2 flex items-center gap-2 text-xs font-semibold tracking-wider text-[#C6A56B]">
                        <CalendarDays size={15} />
                        STAFF WORKSPACE
                    </div>
                    <h1 className="text-2xl font-semibold text-[var(--foreground)] sm:text-3xl">
                        My Schedule
                    </h1>
                    <p className="mt-2 text-sm text-[var(--muted)]">
                        View your appointments and plan your studio days.
                    </p>
                </div>

                <button
                    onClick={goToToday}
                    className="inline-flex items-center justify-center gap-2 rounded-xl border border-[#C6A56B]/40 px-4 py-2.5 text-xs font-semibold text-[#C6A56B] transition hover:bg-[#C6A56B]/10"
                >
                    <CalendarCheck size={15} />
                    Go to Today
                </button>
            </div>

            {/* Summary Cards */}
            <div className="grid grid-cols-2 gap-3 sm:grid-cols-3">
                <div className="rounded-2xl border border-[var(--border)] bg-[var(--surface)] p-4">
                    <p className="text-xs text-[var(--muted)]">This Month</p>
                    <p className="mt-2 text-2xl font-semibold text-[var(--foreground)]">
                        {monthAppointments.length}
                    </p>
                    <p className="mt-1 text-[10px] text-[var(--muted)]">
                        Assigned appointments
                    </p>
                </div>

                <div className="rounded-2xl border border-[var(--border)] bg-[var(--surface)] p-4">
                    <p className="text-xs text-[var(--muted)]">Today</p>
                    <p className="mt-2 text-2xl font-semibold text-[var(--foreground)]">
                        {(appointmentsByDate[todayKey] || []).length}
                    </p>
                    <p className="mt-1 text-[10px] text-[var(--muted)]">
                        Scheduled appointments
                    </p>
                </div>

                <div className="col-span-2 rounded-2xl border border-[var(--border)] bg-[var(--surface)] p-4 sm:col-span-1">
                    <p className="text-xs text-[var(--muted)]">
                        Selected Day
                    </p>
                    <p className="mt-2 text-2xl font-semibold text-[var(--foreground)]">
                        {selectedAppointments.length}
                    </p>
                    <p className="mt-1 text-[10px] text-[var(--muted)]">
                        Appointments on selected date
                    </p>
                </div>
            </div>

            {/* Calendar and Schedule */}
            <div className="grid grid-cols-1 gap-5 xl:grid-cols-[1.45fr_0.85fr]">
                {/* Calendar */}
                <section className="overflow-hidden rounded-2xl border border-[var(--border)] bg-[var(--surface)]">
                    <div className="flex flex-wrap items-center justify-between gap-3 border-b border-[var(--border)] p-5">
                        <div>
                            <h2 className="text-lg font-semibold text-[var(--foreground)]">
                                {monthLabel}
                            </h2>
                            <p className="mt-1 text-xs text-[var(--muted)]">
                                Select a date to see your bookings
                            </p>
                        </div>

                        <div className="flex items-center gap-2">
                            <button
                                onClick={() => changeMonth(-1)}
                                className="rounded-lg border border-[var(--border)] p-2 text-[var(--muted)] transition hover:border-[#C6A56B] hover:text-[#C6A56B]"
                                aria-label="Previous month"
                            >
                                <ChevronLeft size={17} />
                            </button>
                            <button
                                onClick={() => changeMonth(1)}
                                className="rounded-lg border border-[var(--border)] p-2 text-[var(--muted)] transition hover:border-[#C6A56B] hover:text-[#C6A56B]"
                                aria-label="Next month"
                            >
                                <ChevronRight size={17} />
                            </button>
                        </div>
                    </div>

                    <div className="p-3 sm:p-5">
                        <div className="mb-2 grid grid-cols-7">
                            {weekDays.map((day) => (
                                <div
                                    key={day}
                                    className="py-3 text-center text-[10px] font-semibold uppercase tracking-wide text-[var(--muted)] sm:text-xs"
                                >
                                    {day}
                                </div>
                            ))}
                        </div>

                        <div className="grid grid-cols-7 gap-1.5 sm:gap-2">
                            {calendarDays.map((date, index) => {
                                if (!date) {
                                    return (
                                        <div
                                            key={`empty-${index}`}
                                            className="min-h-[62px] sm:min-h-[85px]"
                                        />
                                    );
                                }

                                const dateKey = getDateKey(date);
                                const dayAppointments =
                                    appointmentsByDate[dateKey] || [];

                                const isSelected = selectedDate === dateKey;
                                const isToday = todayKey === dateKey;

                                const activeAppointments =
                                    dayAppointments.filter(
                                        (item) =>
                                            !["Cancelled", "Rejected"].includes(
                                                item.status
                                            )
                                    );

                                const uniqueStatuses = [
                                    ...new Set(
                                        dayAppointments.map(
                                            (item) => item.status
                                        )
                                    ),
                                ];

                                return (
                                    <motion.button
                                        key={dateKey}
                                        whileTap={{ scale: 0.96 }}
                                        onClick={() => setSelectedDate(dateKey)}
                                        className={`relative flex min-h-[62px] flex-col items-center rounded-xl border p-1.5 transition sm:min-h-[85px] sm:p-2 ${isSelected
                                                ? "border-[#C6A56B] bg-[#C6A56B]/10"
                                                : isToday
                                                    ? "border-[#C6A56B]/40 bg-[#C6A56B]/5"
                                                    : "border-transparent hover:border-[var(--border)] hover:bg-[var(--background)]"
                                            }`}
                                    >
                                        <span
                                            className={`flex h-7 w-7 items-center justify-center rounded-full text-xs font-semibold sm:h-8 sm:w-8 ${isSelected
                                                    ? "bg-[#C6A56B] text-[#171411]"
                                                    : isToday
                                                        ? "text-[#C6A56B]"
                                                        : "text-[var(--foreground)]"
                                                }`}
                                        >
                                            {date.getDate()}
                                        </span>

                                        {dayAppointments.length > 0 && (
                                            <>
                                                <span className="mt-1 text-[9px] font-semibold text-[var(--muted)]">
                                                    {dayAppointments.length} booking{dayAppointments.length > 1 ? "s" : ""}
                                                </span>

                                                <div className="mt-1 flex items-center justify-center gap-1">
                                                    {uniqueStatuses.slice(0, 4).map((status) => (
                                                        <span
                                                            key={status}
                                                            className={`h-1.5 w-1.5 rounded-full ${statusColors[status] || "bg-gray-400"}`}
                                                        />
                                                    ))}
                                                </div>
                                            </>
                                        )}

                                        {isToday && !dayAppointments.length && (
                                            <span className="mt-1 text-[9px] text-[#C6A56B]">
                                                Today
                                            </span>
                                        )}

                                        {activeAppointments.length > 0 && (
                                            <span className="sr-only">
                                                {activeAppointments.length} active appointments
                                            </span>
                                        )}
                                    </motion.button>
                                );
                            })}
                        </div>

                        <div className="mt-5 flex flex-wrap gap-x-4 gap-y-2 border-t border-[var(--border)] pt-4">
                            {Object.entries(statusColors)
                                .filter(([status]) =>
                                    ["Pending", "Confirmed", "In Progress", "Completed"].includes(status)
                                )
                                .map(([status, color]) => (
                                    <span
                                        key={status}
                                        className="inline-flex items-center gap-1.5 text-[10px] text-[var(--muted)]"
                                    >
                                        <span className={`h-2 w-2 rounded-full ${color}`} />
                                        {status}
                                    </span>
                                ))}
                        </div>
                    </div>
                </section>

                {/* Selected Day Details */}
                <section className="overflow-hidden rounded-2xl border border-[var(--border)] bg-[var(--surface)]">
                    <div className="border-b border-[var(--border)] p-5">
                        <div className="flex items-center justify-between gap-2">
                            <div>
                                <p className="text-[10px] font-semibold tracking-wider text-[#C6A56B]">
                                    DAILY SCHEDULE
                                </p>
                                <h2 className="mt-1 text-base font-semibold text-[var(--foreground)]">
                                    {formatDate(selectedDate)}
                                </h2>
                            </div>
                            <ListFilter size={18} className="text-[#C6A56B]" />
                        </div>
                    </div>

                    <div className="max-h-[590px] space-y-3 overflow-y-auto p-4">
                        {selectedAppointments.length === 0 ? (
                            <div className="py-14 text-center">
                                <div className="mx-auto flex h-12 w-12 items-center justify-center rounded-xl bg-[#C6A56B]/10 text-[#C6A56B]">
                                    <CalendarDays size={22} />
                                </div>
                                <h3 className="mt-4 text-sm font-semibold text-[var(--foreground)]">
                                    No appointments
                                </h3>
                                <p className="mt-2 text-xs text-[var(--muted)]">
                                    No bookings assigned to you for this date.
                                </p>
                            </div>
                        ) : (
                            selectedAppointments.map((appointment, index) => (
                                <motion.div
                                    key={appointment.id}
                                    initial={{ opacity: 0, x: 10 }}
                                    animate={{ opacity: 1, x: 0 }}
                                    transition={{ delay: index * 0.05 }}
                                    className="rounded-xl border border-[var(--border)] bg-[var(--background)] p-4"
                                >
                                    <div className="flex items-start justify-between gap-2">
                                        <div className="flex items-center gap-2">
                                            <div className="flex h-9 w-9 items-center justify-center rounded-lg bg-[#C6A56B]/10 text-xs font-semibold text-[#C6A56B]">
                                                {appointment.name
                                                    .split(" ")
                                                    .map((part) => part[0])
                                                    .slice(0, 2)
                                                    .join("")
                                                    .toUpperCase()}
                                            </div>
                                            <div className="min-w-0">
                                                <p className="truncate text-xs font-semibold text-[var(--foreground)]">
                                                    {appointment.name}
                                                </p>
                                                <p className="mt-0.5 truncate text-[10px] text-[var(--muted)]">
                                                    {appointment.service}
                                                </p>
                                            </div>
                                        </div>

                                        <span
                                            className={`shrink-0 rounded-full border px-2 py-1 text-[9px] font-semibold ${statusBadge[appointment.status] || ""}`}
                                        >
                                            {appointment.status}
                                        </span>
                                    </div>

                                    <div className="mt-4 flex items-center gap-2 border-t border-[var(--border)] pt-3 text-[11px] text-[var(--muted)]">
                                        <Clock3 size={13} className="text-[#C6A56B]" />
                                        {appointment.time || "Time not set"}
                                    </div>

                                    <Link
                                        href="/staff/appointments"
                                        className="mt-3 flex items-center justify-between rounded-lg border border-[var(--border)] px-3 py-2 text-[10px] font-semibold text-[var(--foreground)] transition hover:border-[#C6A56B] hover:text-[#C6A56B]"
                                    >
                                        View appointment details
                                        <ArrowUpRight size={13} />
                                    </Link>
                                </motion.div>
                            ))
                        )}
                    </div>
                </section>
            </div>

            {/* Upcoming appointments */}
            <section className="rounded-2xl border border-[var(--border)] bg-[var(--surface)] p-5">
                <div className="mb-4 flex items-center justify-between">
                    <div>
                        <h2 className="text-base font-semibold text-[var(--foreground)]">
                            Upcoming Appointments
                        </h2>
                        <p className="mt-1 text-xs text-[var(--muted)]">
                            Your next assigned bookings
                        </p>
                    </div>
                    <Link
                        href="/staff/appointments"
                        className="text-xs font-semibold text-[#C6A56B] hover:underline"
                    >
                        View all
                    </Link>
                </div>

                {assignedAppointments.filter(
                    (item) =>
                        item.date >= todayKey &&
                        !["Cancelled", "Rejected", "Completed"].includes(item.status)
                ).length === 0 ? (
                    <p className="py-8 text-center text-xs text-[var(--muted)]">
                        No upcoming appointments assigned.
                    </p>
                ) : (
                    <div className="grid grid-cols-1 gap-3 sm:grid-cols-2 xl:grid-cols-3">
                        {assignedAppointments
                            .filter(
                                (item) =>
                                    item.date >= todayKey &&
                                    !["Cancelled", "Rejected", "Completed"].includes(item.status)
                            )
                            .slice(0, 6)
                            .map((appointment) => (
                                <div
                                    key={appointment.id}
                                    className="flex items-center gap-3 rounded-xl border border-[var(--border)] bg-[var(--background)] p-3"
                                >
                                    <div className="flex h-10 w-10 shrink-0 flex-col items-center justify-center rounded-lg bg-[#C6A56B]/10 text-[#C6A56B]">
                                        <span className="text-sm font-bold">
                                            {new Date(`${appointment.date}T00:00:00`).getDate()}
                                        </span>
                                        <span className="text-[8px] uppercase">
                                            {new Date(`${appointment.date}T00:00:00`).toLocaleDateString("en-IN", { month: "short" })}
                                        </span>
                                    </div>
                                    <div className="min-w-0 flex-1">
                                        <p className="truncate text-xs font-semibold text-[var(--foreground)]">
                                            {appointment.name}
                                        </p>
                                        <p className="mt-1 truncate text-[10px] text-[var(--muted)]">
                                            {appointment.service}
                                        </p>
                                        <p className="mt-1 text-[10px] text-[var(--muted)]">
                                            {appointment.time}
                                        </p>
                                    </div>
                                </div>
                            ))}
                    </div>
                )}
            </section>
        </div>
    );
}
