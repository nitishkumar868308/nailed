
"use client";

import { useCallback, useEffect, useMemo, useState } from "react";
import {
    Clock3,
    CalendarDays,
    Coffee,
    Save,
    RotateCcw,
    CheckCircle2,
    CircleAlert,
    Sun,
    Moon,
    Sparkles,
} from "lucide-react";
import { motion } from "motion/react";
import toast from "react-hot-toast";
import {
    getPortalSession,
    type PortalSession,
} from "@/lib/portal-auth";
import {
    getStaffWorkingHours,
    saveStaffWorkingHours,
    WEEK_DAYS,
    type DayWorkingHours,
    type StaffWorkingHours,
} from "@/lib/staff-workspace";

const formatTime = (time: string) => {
    if (!time) return "";

    const [hours, minutes] = time.split(":").map(Number);
    const date = new Date();
    date.setHours(hours, minutes, 0, 0);

    return date.toLocaleTimeString("en-IN", {
        hour: "numeric",
        minute: "2-digit",
        hour12: true,
    });
};

export default function StaffWorkingHoursPage() {
    const [session, setSession] = useState<PortalSession | null>(null);
    const [workingHours, setWorkingHours] =
        useState<StaffWorkingHours | null>(null);
    const [saving, setSaving] = useState(false);
    const [loading, setLoading] = useState(true);

    const loadData = useCallback(() => {
        const currentSession = getPortalSession();
        setSession(currentSession);

        if (currentSession?.role === "Staff" && currentSession.staffId) {
            setWorkingHours(
                getStaffWorkingHours(currentSession.staffId)
            );
        } else {
            setWorkingHours(null);
        }

        setLoading(false);
    }, []);

    useEffect(() => {
        loadData();

        const authHandler = () => loadData();

        window.addEventListener(
            "nailed-it-portal-auth-change",
            authHandler
        );

        return () => {
            window.removeEventListener(
                "nailed-it-portal-auth-change",
                authHandler
            );
        };
    }, [loadData]);

    const updateDay = (
        day: DayWorkingHours["day"],
        changes: Partial<DayWorkingHours>
    ) => {
        setWorkingHours((previous) => {
            if (!previous) return previous;

            return {
                ...previous,
                days: previous.days.map((item) =>
                    item.day === day
                        ? { ...item, ...changes }
                        : item
                ),
            };
        });
    };

    const enabledDays = useMemo(
        () => workingHours?.days.filter((day) => day.enabled) || [],
        [workingHours]
    );

    const totalHours = useMemo(() => {
        return enabledDays.reduce((total, day) => {
            const [startHour, startMinute] = day.startTime.split(":").map(Number);
            const [endHour, endMinute] = day.endTime.split(":").map(Number);

            let duration =
                endHour * 60 + endMinute - (startHour * 60 + startMinute);

            if (day.breakEnabled) {
                const [breakStartHour, breakStartMinute] =
                    day.breakStart.split(":").map(Number);
                const [breakEndHour, breakEndMinute] =
                    day.breakEnd.split(":").map(Number);

                duration -=
                    breakEndHour * 60 +
                    breakEndMinute -
                    (breakStartHour * 60 + breakStartMinute);
            }

            return total + Math.max(0, duration);
        }, 0);
    }, [enabledDays]);

    const saveChanges = () => {
        if (!session?.staffId || !workingHours) return;

        for (const day of workingHours.days) {
            if (!day.enabled) continue;

            if (!day.startTime || !day.endTime) {
                toast.error(`${day.day}: working time select karein.`);
                return;
            }

            if (day.endTime <= day.startTime) {
                toast.error(`${day.day}: closing time opening time ke baad honi chahiye.`);
                return;
            }

            if (day.breakEnabled) {
                if (!day.breakStart || !day.breakEnd) {
                    toast.error(`${day.day}: break time complete karein.`);
                    return;
                }

                if (
                    day.breakStart < day.startTime ||
                    day.breakEnd > day.endTime ||
                    day.breakEnd <= day.breakStart
                ) {
                    toast.error(`${day.day}: break working hours ke andar honi chahiye.`);
                    return;
                }
            }
        }

        setSaving(true);

        try {
            const saved = saveStaffWorkingHours(
                session.staffId,
                workingHours.days
            );

            setWorkingHours(saved);
            toast.success("Working hours saved successfully!");
        } catch {
            toast.error("Working hours save nahi ho paye.");
        } finally {
            setSaving(false);
        }
    };

    const resetChanges = () => {
        if (!session?.staffId) return;

        const defaults = getStaffWorkingHours("__defaults__");

        const defaultWorkingHours = WEEK_DAYS.map((day) => ({
            day,
            enabled: day !== "Sunday",
            startTime: "10:00",
            endTime: "19:00",
            breakEnabled: true,
            breakStart: "14:00",
            breakEnd: "15:00",
        }));

        setWorkingHours({
            staffId: session.staffId,
            days: defaultWorkingHours,
            updatedAt: "",
        });

        void defaults;
        toast.success("Default schedule restored. Save to apply.");
    };

    if (loading) {
        return (
            <div className="flex min-h-[55vh] items-center justify-center">
                <div className="h-9 w-9 animate-spin rounded-full border-2 border-[#C6A56B]/20 border-t-[#C6A56B]" />
            </div>
        );
    }

    if (!session || session.role !== "Staff" || !workingHours) {
        return (
            <div className="rounded-2xl border border-[var(--border)] bg-[var(--surface)] p-10 text-center">
                <CircleAlert className="mx-auto text-[#C6A56B]" size={30} />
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
                        <Clock3 size={15} />
                        STAFF WORKSPACE
                    </div>
                    <h1 className="text-2xl font-semibold text-[var(--foreground)] sm:text-3xl">
                        Working Hours
                    </h1>
                    <p className="mt-2 text-sm text-[var(--muted)]">
                        Manage your weekly availability and break timings.
                    </p>
                </div>

                <button
                    onClick={resetChanges}
                    className="inline-flex items-center justify-center gap-2 rounded-xl border border-[var(--border)] px-4 py-2.5 text-xs font-semibold text-[var(--foreground)] transition hover:border-[#C6A56B] hover:text-[#C6A56B]"
                >
                    <RotateCcw size={14} />
                    Restore Defaults
                </button>
            </div>

            {/* Summary */}
            <div className="grid grid-cols-1 gap-4 sm:grid-cols-3">
                <div className="rounded-2xl border border-[var(--border)] bg-[var(--surface)] p-5">
                    <div className="flex items-center justify-between">
                        <p className="text-xs text-[var(--muted)]">Working Days</p>
                        <CalendarDays size={19} className="text-[#C6A56B]" />
                    </div>
                    <p className="mt-3 text-3xl font-semibold text-[var(--foreground)]">
                        {enabledDays.length}
                        <span className="ml-1 text-sm font-normal text-[var(--muted)]">
                            / 7 days
                        </span>
                    </p>
                </div>

                <div className="rounded-2xl border border-[var(--border)] bg-[var(--surface)] p-5">
                    <div className="flex items-center justify-between">
                        <p className="text-xs text-[var(--muted)]">Weekly Hours</p>
                        <Clock3 size={19} className="text-[#C6A56B]" />
                    </div>
                    <p className="mt-3 text-3xl font-semibold text-[var(--foreground)]">
                        {(totalHours / 60).toFixed(1)}
                        <span className="ml-1 text-sm font-normal text-[var(--muted)]">
                            hours
                        </span>
                    </p>
                </div>

                <div className="rounded-2xl border border-[var(--border)] bg-[var(--surface)] p-5">
                    <div className="flex items-center justify-between">
                        <p className="text-xs text-[var(--muted)]">Weekly Off</p>
                        <Sun size={19} className="text-[#C6A56B]" />
                    </div>
                    <p className="mt-3 text-3xl font-semibold text-[var(--foreground)]">
                        {7 - enabledDays.length}
                        <span className="ml-1 text-sm font-normal text-[var(--muted)]">
                            days
                        </span>
                    </p>
                </div>
            </div>

            {/* Schedule settings */}
            <section className="overflow-hidden rounded-2xl border border-[var(--border)] bg-[var(--surface)]">
                <div className="border-b border-[var(--border)] p-5">
                    <div className="flex items-center gap-2">
                        <Sparkles size={17} className="text-[#C6A56B]" />
                        <h2 className="text-base font-semibold text-[var(--foreground)]">
                            Weekly Availability
                        </h2>
                    </div>
                    <p className="mt-1 text-xs text-[var(--muted)]">
                        Enable the days you are available to work.
                    </p>
                </div>

                <div className="divide-y divide-[var(--border)]">
                    {workingHours.days.map((day, index) => (
                        <motion.div
                            key={day.day}
                            initial={{ opacity: 0, y: 8 }}
                            animate={{ opacity: 1, y: 0 }}
                            transition={{ delay: index * 0.035 }}
                            className={`p-5 transition ${day.enabled ? "" : "bg-[var(--background)]/60"
                                }`}
                        >
                            <div className="flex flex-col justify-between gap-4 lg:flex-row lg:items-center">
                                {/* Day and toggle */}
                                <div className="flex items-center justify-between gap-4 lg:w-44">
                                    <div>
                                        <p className="text-sm font-semibold text-[var(--foreground)]">
                                            {day.day}
                                        </p>
                                        <p className="mt-1 text-[10px] text-[var(--muted)]">
                                            {day.enabled ? "Available" : "Day off"}
                                        </p>
                                    </div>

                                    <button
                                        type="button"
                                        role="switch"
                                        aria-checked={day.enabled}
                                        onClick={() =>
                                            updateDay(day.day, {
                                                enabled: !day.enabled,
                                            })
                                        }
                                        className={`relative h-6 w-11 shrink-0 rounded-full transition ${day.enabled
                                                ? "bg-[#C6A56B]"
                                                : "bg-gray-500/30"
                                            }`}
                                    >
                                        <span
                                            className={`absolute top-1 h-4 w-4 rounded-full bg-white transition ${day.enabled
                                                    ? "left-6"
                                                    : "left-1"
                                                }`}
                                        />
                                    </button>
                                </div>

                                {/* Time inputs */}
                                {day.enabled ? (
                                    <div className="grid flex-1 grid-cols-2 gap-3 lg:grid-cols-4">
                                        <div>
                                            <label className="mb-1.5 block text-[10px] font-medium text-[var(--muted)]">
                                                Opening Time
                                            </label>
                                            <input
                                                type="time"
                                                value={day.startTime}
                                                onChange={(event) =>
                                                    updateDay(day.day, {
                                                        startTime: event.target.value,
                                                    })
                                                }
                                                className="h-11 w-full rounded-xl border border-[var(--border)] bg-[var(--background)] px-3 text-xs text-[var(--foreground)] outline-none focus:border-[#C6A56B]"
                                            />
                                        </div>

                                        <div>
                                            <label className="mb-1.5 block text-[10px] font-medium text-[var(--muted)]">
                                                Closing Time
                                            </label>
                                            <input
                                                type="time"
                                                value={day.endTime}
                                                onChange={(event) =>
                                                    updateDay(day.day, {
                                                        endTime: event.target.value,
                                                    })
                                                }
                                                className="h-11 w-full rounded-xl border border-[var(--border)] bg-[var(--background)] px-3 text-xs text-[var(--foreground)] outline-none focus:border-[#C6A56B]"
                                            />
                                        </div>

                                        <div>
                                            <label className="mb-1.5 block text-[10px] font-medium text-[var(--muted)]">
                                                Break Start
                                            </label>
                                            <input
                                                type="time"
                                                disabled={!day.breakEnabled}
                                                value={day.breakStart}
                                                onChange={(event) =>
                                                    updateDay(day.day, {
                                                        breakStart: event.target.value,
                                                    })
                                                }
                                                className="h-11 w-full rounded-xl border border-[var(--border)] bg-[var(--background)] px-3 text-xs text-[var(--foreground)] outline-none focus:border-[#C6A56B] disabled:opacity-40"
                                            />
                                        </div>

                                        <div>
                                            <label className="mb-1.5 block text-[10px] font-medium text-[var(--muted)]">
                                                Break End
                                            </label>
                                            <input
                                                type="time"
                                                disabled={!day.breakEnabled}
                                                value={day.breakEnd}
                                                onChange={(event) =>
                                                    updateDay(day.day, {
                                                        breakEnd: event.target.value,
                                                    })
                                                }
                                                className="h-11 w-full rounded-xl border border-[var(--border)] bg-[var(--background)] px-3 text-xs text-[var(--foreground)] outline-none focus:border-[#C6A56B] disabled:opacity-40"
                                            />
                                        </div>
                                    </div>
                                ) : (
                                    <div className="flex flex-1 items-center gap-2 rounded-xl border border-dashed border-[var(--border)] px-4 py-4 text-xs text-[var(--muted)]">
                                        <Moon size={16} />
                                        Not available on this day
                                    </div>
                                )}
                            </div>

                            {day.enabled && (
                                <div className="mt-4 flex flex-wrap items-center justify-between gap-3 border-t border-[var(--border)] pt-3">
                                    <label className="flex cursor-pointer items-center gap-2 text-xs text-[var(--muted)]">
                                        <input
                                            type="checkbox"
                                            checked={day.breakEnabled}
                                            onChange={(event) =>
                                                updateDay(day.day, {
                                                    breakEnabled: event.target.checked,
                                                })
                                            }
                                            className="h-4 w-4 accent-[#C6A56B]"
                                        />
                                        <Coffee size={14} />
                                        Enable break time
                                    </label>

                                    <span className="text-[10px] text-[var(--muted)]">
                                        {formatTime(day.startTime)} – {formatTime(day.endTime)}
                                        {day.breakEnabled
                                            ? ` · Break ${formatTime(day.breakStart)} – ${formatTime(day.breakEnd)}`
                                            : ""}
                                    </span>
                                </div>
                            )}
                        </motion.div>
                    ))}
                </div>
            </section>

            {/* Information */}
            <div className="flex gap-3 rounded-2xl border border-[#C6A56B]/20 bg-[#C6A56B]/[0.06] p-4">
                <CheckCircle2
                    size={18}
                    className="mt-0.5 shrink-0 text-[#C6A56B]"
                />
                <div>
                    <p className="text-xs font-semibold text-[var(--foreground)]">
                        Your availability settings
                    </p>
                    <p className="mt-1 text-xs leading-5 text-[var(--muted)]">
                        These are your personal demo availability preferences.
                        Saving them does not automatically change existing
                        appointments or block booking slots on the public website.
                    </p>
                </div>
            </div>

            {/* Save */}
            <div className="flex flex-col-reverse justify-end gap-3 sm:flex-row">
                <button
                    onClick={resetChanges}
                    className="inline-flex items-center justify-center gap-2 rounded-xl border border-[var(--border)] px-5 py-3 text-xs font-semibold text-[var(--foreground)] transition hover:border-[#C6A56B]"
                >
                    <RotateCcw size={15} />
                    Reset Changes
                </button>

                <button
                    onClick={saveChanges}
                    disabled={saving}
                    className="inline-flex items-center justify-center gap-2 rounded-xl bg-[#C6A56B] px-6 py-3 text-xs font-bold text-[#171411] transition hover:bg-[#D9B77C] disabled:opacity-60"
                >
                    {saving ? (
                        <span className="h-4 w-4 animate-spin rounded-full border-2 border-[#171411]/30 border-t-[#171411]" />
                    ) : (
                        <Save size={15} />
                    )}
                    {saving ? "Saving..." : "Save Working Hours"}
                </button>
            </div>

            {workingHours.updatedAt && (
                <p className="text-right text-[10px] text-[var(--muted)]">
                    Last saved:{" "}
                    {new Date(workingHours.updatedAt).toLocaleString("en-IN")}
                </p>
            )}
        </div>
    );
}
