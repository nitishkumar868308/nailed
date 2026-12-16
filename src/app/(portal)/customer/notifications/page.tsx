
"use client";

import { useEffect, useMemo, useState } from "react";
import Link from "next/link";
import {
    Bell,
    CalendarDays,
    Check,
    CheckCheck,
    Clock3,
    Gift,
    Info,
    Sparkles,
    Trash2,
    X,
    ArrowUpRight,
    BellOff,
    Filter,
} from "lucide-react";
import toast from "react-hot-toast";

type NotificationType = "appointment" | "offer" | "reminder" | "general";

type NotificationItem = {
    id: string;
    title: string;
    message: string;
    type: NotificationType;
    date: string;
    read: boolean;
};

const STORAGE_KEY = "nailed-it-notifications";

const demoNotifications: NotificationItem[] = [
    {
        id: "NOT-1001",
        title: "Appointment Confirmed!",
        message:
            "Your Signature Manicure appointment has been confirmed for December 22, 2026 at 11:00 AM.",
        type: "appointment",
        date: "2026-12-15T09:30:00",
        read: false,
    },
    {
        id: "NOT-1002",
        title: "A Special Treat for You",
        message:
            "Enjoy 15% off your next nail art experience. Explore our services and plan your next visit.",
        type: "offer",
        date: "2026-12-14T14:00:00",
        read: false,
    },
    {
        id: "NOT-1003",
        title: "Upcoming Appointment Reminder",
        message:
            "Your Luxury Nail Extensions appointment is coming up on December 28, 2026 at 2:00 PM.",
        type: "reminder",
        date: "2026-12-14T10:00:00",
        read: false,
    },
    {
        id: "NOT-1004",
        title: "Welcome to NAILED IT!",
        message:
            "Thank you for joining us. Discover your favourite beauty experiences and save them to your wishlist.",
        type: "general",
        date: "2026-12-12T11:00:00",
        read: true,
    },
    {
        id: "NOT-1005",
        title: "Booking Request Received",
        message:
            "We have received your booking request for Luxury Pedicure. Your appointment is awaiting confirmation.",
        type: "appointment",
        date: "2026-12-11T16:30:00",
        read: true,
    },
    {
        id: "NOT-1006",
        title: "Your Beauty Inspiration",
        message:
            "Explore our latest nail art designs and find a look that matches your personality.",
        type: "general",
        date: "2026-12-10T12:00:00",
        read: true,
    },
];

const filters = ["All", "Unread", "Read"] as const;
type FilterType = (typeof filters)[number];

const cardClass =
    "rounded-2xl border border-[var(--border)] bg-[var(--surface)]";

const primaryText = "text-[var(--foreground)]";
const mutedText = "text-[var(--muted)]";

function getNotificationIcon(type: NotificationType) {
    switch (type) {
        case "appointment":
            return CalendarDays;
        case "offer":
            return Gift;
        case "reminder":
            return Clock3;
        default:
            return Sparkles;
    }
}

function getNotificationColor(type: NotificationType) {
    switch (type) {
        case "appointment":
            return "bg-[#C6A56B]/10 text-[#C6A56B]";
        case "offer":
            return "bg-[#D9A7A7]/10 text-[#D9A7A7]";
        case "reminder":
            return "bg-blue-400/10 text-blue-500 dark:text-blue-300";
        default:
            return "bg-purple-400/10 text-purple-600 dark:text-purple-300";
    }
}

function formatNotificationDate(date: string) {
    const notificationDate = new Date(date);

    if (Number.isNaN(notificationDate.getTime())) return "Recently";

    return notificationDate.toLocaleString("en-IN", {
        day: "numeric",
        month: "short",
        year: "numeric",
        hour: "numeric",
        minute: "2-digit",
    });
}

export default function CustomerNotificationsPage() {
    const [notifications, setNotifications] = useState<NotificationItem[]>([]);
    const [activeFilter, setActiveFilter] = useState<FilterType>("All");
    const [ready, setReady] = useState(false);

    useEffect(() => {
        try {
            const saved = localStorage.getItem(STORAGE_KEY);

            if (saved !== null) {
                const parsed = JSON.parse(saved);
                setNotifications(Array.isArray(parsed) ? parsed : []);
            } else {
                setNotifications(demoNotifications);
                localStorage.setItem(
                    STORAGE_KEY,
                    JSON.stringify(demoNotifications)
                );
            }
        } catch (error) {
            console.error("Notification loading error:", error);
            toast.error("Unable to load notifications.");
            setNotifications([]);
        } finally {
            setReady(true);
        }
    }, []);

    const saveNotifications = (updated: NotificationItem[]) => {
        try {
            localStorage.setItem(STORAGE_KEY, JSON.stringify(updated));
            setNotifications(updated);
        } catch (error) {
            console.error("Notification saving error:", error);
            toast.error("Unable to save changes.");
        }
    };

    const unreadCount = notifications.filter((item) => !item.read).length;
    const readCount = notifications.filter((item) => item.read).length;

    const filteredNotifications = useMemo(() => {
        if (activeFilter === "Unread") {
            return notifications.filter((item) => !item.read);
        }

        if (activeFilter === "Read") {
            return notifications.filter((item) => item.read);
        }

        return notifications;
    }, [notifications, activeFilter]);

    const markAsRead = (id: string) => {
        const updated = notifications.map((item) =>
            item.id === id ? { ...item, read: true } : item
        );

        saveNotifications(updated);
    };

    const markAllAsRead = () => {
        if (unreadCount === 0) {
            toast("You're all caught up!");
            return;
        }

        saveNotifications(
            notifications.map((item) => ({ ...item, read: true }))
        );

        toast.success("All notifications marked as read.");
    };

    const deleteNotification = (id: string) => {
        saveNotifications(
            notifications.filter((item) => item.id !== id)
        );

        toast.success("Notification deleted.");
    };

    const clearAllNotifications = () => {
        if (notifications.length === 0) return;

        saveNotifications([]);
        toast.success("All notifications cleared.");
    };

    if (!ready) {
        return (
            <div className="flex min-h-[60vh] items-center justify-center bg-[var(--background)]">
                <div className="h-10 w-10 animate-spin rounded-full border-2 border-[#C6A56B] border-t-transparent" />
            </div>
        );
    }

    return (
        <div className="mx-auto w-full max-w-[1200px] space-y-7 bg-[var(--background)] pb-10">

            {/* Heading */}
            <div className="flex flex-col justify-between gap-5 sm:flex-row sm:items-end">
                <div>
                    <div className="mb-3 flex items-center gap-2 text-xs font-semibold uppercase tracking-[0.22em] text-[#C6A56B]">
                        <Bell size={15} />
                        Stay updated
                    </div>

                    <h1 className={`text-3xl font-semibold tracking-tight sm:text-4xl ${primaryText}`}>
                        Notifications<span className="text-[#C6A56B]">.</span>
                    </h1>

                    <p className={`mt-2 text-sm ${mutedText}`}>
                        Important updates, appointment alerts and special offers.
                    </p>
                </div>

                {unreadCount > 0 && (
                    <button
                        onClick={markAllAsRead}
                        className="inline-flex w-fit items-center gap-2 rounded-xl border border-[#C6A56B]/30 px-4 py-3 text-sm font-semibold text-[#C6A56B] transition hover:bg-[#C6A56B] hover:text-[#111111]"
                    >
                        <CheckCheck size={17} />
                        Mark All as Read
                    </button>
                )}
            </div>

            {/* Summary */}
            <div className="grid grid-cols-1 gap-4 sm:grid-cols-3">
                <div className={`${cardClass} p-5`}>
                    <div className="flex items-center justify-between">
                        <span className={`text-sm ${mutedText}`}>Total Notifications</span>
                        <Bell size={19} className="text-[#C6A56B]" />
                    </div>
                    <p className={`mt-4 text-3xl font-semibold ${primaryText}`}>
                        {notifications.length.toString().padStart(2, "0")}
                    </p>
                    <p className={`mt-1 text-xs ${mutedText}`}>All your updates</p>
                </div>

                <div className={`${cardClass} p-5`}>
                    <div className="flex items-center justify-between">
                        <span className={`text-sm ${mutedText}`}>Unread</span>
                        <div className="h-2.5 w-2.5 rounded-full bg-[#C6A56B]" />
                    </div>
                    <p className="mt-4 text-3xl font-semibold text-[#C6A56B]">
                        {unreadCount.toString().padStart(2, "0")}
                    </p>
                    <p className={`mt-1 text-xs ${mutedText}`}>Needs your attention</p>
                </div>

                <div className={`${cardClass} p-5`}>
                    <div className="flex items-center justify-between">
                        <span className={`text-sm ${mutedText}`}>Read</span>
                        <CheckCheck size={19} className="text-emerald-500" />
                    </div>
                    <p className={`mt-4 text-3xl font-semibold ${primaryText}`}>
                        {readCount.toString().padStart(2, "0")}
                    </p>
                    <p className={`mt-1 text-xs ${mutedText}`}>Already viewed</p>
                </div>
            </div>

            {/* Notification list */}
            <section className={`overflow-hidden ${cardClass}`}>
                <div className="flex flex-col justify-between gap-4 border-b border-[var(--border)] p-5 sm:flex-row sm:items-center sm:p-6">
                    <div>
                        <h2 className={`font-semibold ${primaryText}`}>
                            Your Updates
                        </h2>
                        <p className={`mt-1 text-xs ${mutedText}`}>
                            {unreadCount > 0
                                ? `You have ${unreadCount} unread notifications`
                                : "You're all caught up"}
                        </p>
                    </div>

                    <div className="flex flex-wrap items-center gap-2">
                        {filters.map((filter) => (
                            <button
                                key={filter}
                                onClick={() => setActiveFilter(filter)}
                                className={`rounded-full px-4 py-2 text-xs font-semibold transition ${activeFilter === filter
                                        ? "bg-[#C6A56B] text-[#111111]"
                                        : "border border-[var(--border)] text-[var(--muted)] hover:border-[#C6A56B]/40 hover:text-[var(--foreground)]"
                                    }`}
                            >
                                {filter}
                                {filter === "Unread" && unreadCount > 0 && (
                                    <span className="ml-1.5">
                                        ({unreadCount})
                                    </span>
                                )}
                            </button>
                        ))}

                        {notifications.length > 0 && (
                            <button
                                onClick={clearAllNotifications}
                                title="Clear all notifications"
                                aria-label="Clear all notifications"
                                className="ml-1 rounded-xl p-2.5 text-[#D9A7A7] transition hover:bg-[#D9A7A7]/10"
                            >
                                <Trash2 size={17} />
                            </button>
                        )}
                    </div>
                </div>

                {filteredNotifications.length > 0 ? (
                    <div className="divide-y divide-[var(--border)]">
                        {filteredNotifications.map((item) => {
                            const Icon = getNotificationIcon(item.type);

                            return (
                                <article
                                    key={item.id}
                                    className={`group flex gap-4 p-5 transition hover:bg-[var(--background)] sm:p-6 ${!item.read ? "bg-[#C6A56B]/[0.035]" : ""
                                        }`}
                                >
                                    <div
                                        className={`flex h-12 w-12 shrink-0 items-center justify-center rounded-xl ${getNotificationColor(
                                            item.type
                                        )}`}
                                    >
                                        <Icon size={21} />
                                    </div>

                                    <div className="min-w-0 flex-1">
                                        <div className="flex flex-wrap items-center gap-2">
                                            <h3 className={`text-sm font-semibold ${primaryText}`}>
                                                {item.title}
                                            </h3>

                                            {!item.read && (
                                                <span className="h-2 w-2 rounded-full bg-[#C6A56B]" />
                                            )}

                                            <span className="rounded-full border border-[var(--border)] px-2 py-0.5 text-[9px] uppercase tracking-wider text-[var(--muted)]">
                                                {item.type}
                                            </span>
                                        </div>

                                        <p className={`mt-2 text-sm leading-6 ${mutedText}`}>
                                            {item.message}
                                        </p>

                                        <div className="mt-3 flex flex-wrap items-center gap-3">
                                            <span className={`text-[11px] ${mutedText}`}>
                                                {formatNotificationDate(item.date)}
                                            </span>

                                            {!item.read && (
                                                <button
                                                    onClick={() => markAsRead(item.id)}
                                                    className="inline-flex items-center gap-1 text-[11px] font-semibold text-[#C6A56B] hover:underline"
                                                >
                                                    <Check size={13} />
                                                    Mark as read
                                                </button>
                                            )}
                                        </div>
                                    </div>

                                    <button
                                        onClick={() => deleteNotification(item.id)}
                                        aria-label={`Delete ${item.title}`}
                                        className="self-start rounded-lg p-2 text-[var(--muted)] opacity-100 transition hover:bg-[#D9A7A7]/10 hover:text-[#D9A7A7] sm:opacity-0 sm:group-hover:opacity-100"
                                    >
                                        <X size={17} />
                                    </button>
                                </article>
                            );
                        })}
                    </div>
                ) : (
                    <div className="px-5 py-16 text-center">
                        <div className="mx-auto flex h-20 w-20 items-center justify-center rounded-full bg-[#C6A56B]/10 text-[#C6A56B]">
                            {notifications.length === 0 ? (
                                <BellOff size={30} />
                            ) : (
                                <Filter size={30} />
                            )}
                        </div>

                        <h3 className={`mt-5 text-lg font-semibold ${primaryText}`}>
                            {notifications.length === 0
                                ? "No notifications yet"
                                : `No ${activeFilter.toLowerCase()} notifications`}
                        </h3>

                        <p className={`mx-auto mt-2 max-w-sm text-sm leading-6 ${mutedText}`}>
                            {notifications.length === 0
                                ? "When you receive updates about appointments and offers, they will appear here."
                                : "Try another filter to see your notifications."}
                        </p>

                        {activeFilter !== "All" && notifications.length > 0 && (
                            <button
                                onClick={() => setActiveFilter("All")}
                                className="mt-5 rounded-xl border border-[#C6A56B]/40 px-5 py-3 text-sm font-semibold text-[#C6A56B] hover:bg-[#C6A56B] hover:text-[#111111]"
                            >
                                View All Notifications
                            </button>
                        )}
                    </div>
                )}
            </section>

            {/* Footer note */}
            <div className="flex flex-col gap-3 rounded-2xl border border-[#C6A56B]/15 bg-[#C6A56B]/[0.05] p-5 sm:flex-row sm:items-center">
                <div className="flex h-11 w-11 shrink-0 items-center justify-center rounded-xl bg-[#C6A56B]/10 text-[#C6A56B]">
                    <Info size={21} />
                </div>

                <div>
                    <p className={`text-sm font-semibold ${primaryText}`}>
                        Never miss an important update.
                    </p>
                    <p className={`mt-1 text-xs leading-5 ${mutedText}`}>
                        These are sample notifications saved locally in your browser.
                        Real push notifications and email alerts are not connected in this demo.
                    </p>
                </div>

                <Link
                    href="/customer/appointments"
                    className="inline-flex shrink-0 items-center gap-2 text-xs font-semibold text-[#C6A56B] hover:underline sm:ml-auto"
                >
                    My Appointments
                    <ArrowUpRight size={15} />
                </Link>
            </div>
        </div>
    );
}
