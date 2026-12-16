
"use client";

import { useEffect, useState } from "react";
import {
    Building2,
    Clock3,
    CalendarDays,
    Bell,
    Save,
    RotateCcw,
    Mail,
    Phone,
    MapPin,
    Globe,
    ShieldCheck,
    Settings2,
} from "lucide-react";
import toast from "react-hot-toast";

import {
    getStudioSettings,
    saveStudioSettings,
    resetStudioSettings,
    subscribeToStudioSettings,
    type StudioSettings,
} from "@/lib/settings";

type ToggleProps = {
    title: string;
    description: string;
    checked: boolean;
    onChange: (value: boolean) => void;
};

function Toggle({
    title,
    description,
    checked,
    onChange,
}: ToggleProps) {
    return (
        <div className="flex items-center justify-between gap-4 py-4">
            <div>
                <p className="text-sm font-medium">{title}</p>
                <p className="mt-1 text-xs leading-5 text-[var(--muted)]">
                    {description}
                </p>
            </div>

            <button
                type="button"
                role="switch"
                aria-checked={checked}
                onClick={() => onChange(!checked)}
                className={`relative h-6 w-11 shrink-0 rounded-full transition ${checked ? "bg-[#C6A56B]" : "bg-[var(--border)]"
                    }`}
            >
                <span
                    className={`absolute top-1 h-4 w-4 rounded-full bg-white transition ${checked ? "left-6" : "left-1"
                        }`}
                />
            </button>
        </div>
    );
}

type InputFieldProps = {
    label: string;
    value: string | number;
    onChange: (value: string) => void;
    placeholder?: string;
    type?: string;
};

function InputField({
    label,
    value,
    onChange,
    placeholder,
    type = "text",
}: InputFieldProps) {
    return (
        <label className="block">
            <span className="mb-2 block text-sm font-medium">{label}</span>
            <input
                type={type}
                value={value}
                placeholder={placeholder}
                onChange={(event) => onChange(event.target.value)}
                className="w-full rounded-xl border border-[var(--border)] bg-[var(--background)] px-4 py-3 text-sm outline-none transition focus:border-[#C6A56B]"
            />
        </label>
    );
}

export default function AdminSettingsPage() {
    const [settings, setSettings] = useState<StudioSettings>(
        getStudioSettings()
    );
    const [saving, setSaving] = useState(false);

    useEffect(() => {
        const refresh = () => setSettings(getStudioSettings());
        return subscribeToStudioSettings(refresh);
    }, []);

    const update = <K extends keyof StudioSettings>(
        key: K,
        value: StudioSettings[K]
    ) => {
        setSettings((previous) => ({
            ...previous,
            [key]: value,
        }));
    };

    const handleSave = (event: React.FormEvent<HTMLFormElement>) => {
        event.preventDefault();

        if (!settings.studioName.trim()) {
            toast.error("Please enter the studio name.");
            return;
        }

        if (!settings.email.trim() || !/^\S+@\S+\.\S+$/.test(settings.email)) {
            toast.error("Please enter a valid email address.");
            return;
        }

        if (!settings.phone.trim()) {
            toast.error("Please enter the contact number.");
            return;
        }

        if (settings.openingTime >= settings.closingTime) {
            toast.error("Closing time must be later than opening time.");
            return;
        }

        if (settings.slotDuration < 10 || settings.slotDuration > 240) {
            toast.error("Slot duration must be between 10 and 240 minutes.");
            return;
        }

        if (settings.advanceBookingDays < 1 || settings.advanceBookingDays > 365) {
            toast.error("Advance booking days must be between 1 and 365.");
            return;
        }

        if (settings.cancellationHours < 0 || settings.cancellationHours > 720) {
            toast.error("Cancellation hours must be between 0 and 720.");
            return;
        }

        setSaving(true);

        try {
            saveStudioSettings(settings);
            toast.success("Studio settings saved successfully!");
        } catch {
            toast.error("Unable to save settings. Please try again.");
        } finally {
            setSaving(false);
        }
    };

    const handleReset = () => {
        const confirmed = window.confirm(
            "Reset all studio settings to their default values?"
        );

        if (!confirmed) return;

        resetStudioSettings();
        setSettings(getStudioSettings());
        toast.success("Settings restored to defaults.");
    };

    const inputClass =
        "w-full rounded-xl border border-[var(--border)] bg-[var(--background)] px-4 py-3 text-sm outline-none focus:border-[#C6A56B]";

    return (
        <div className="min-h-screen space-y-7 bg-[var(--background)] p-4 text-[var(--foreground)] sm:p-6 lg:p-8">
            <div className="flex flex-col justify-between gap-4 sm:flex-row sm:items-center">
                <div>
                    <p className="mb-2 text-xs font-semibold uppercase tracking-[0.25em] text-[#C6A56B]">
                        Studio Configuration
                    </p>
                    <h1 className="text-2xl font-semibold sm:text-3xl">
                        Settings
                    </h1>
                    <p className="mt-2 text-sm text-[var(--muted)]">
                        Manage your studio information and booking preferences.
                    </p>
                </div>

                <button
                    type="button"
                    onClick={handleReset}
                    className="inline-flex items-center justify-center gap-2 rounded-xl border border-[var(--border)] px-4 py-3 text-sm transition hover:border-red-400 hover:text-red-500"
                >
                    <RotateCcw size={16} />
                    Reset Defaults
                </button>
            </div>

            <form onSubmit={handleSave} className="space-y-6">
                {/* Studio profile */}
                <section className="overflow-hidden rounded-2xl border border-[var(--border)] bg-[var(--surface)]">
                    <div className="flex items-center gap-3 border-b border-[var(--border)] p-5">
                        <div className="rounded-xl bg-[#C6A56B]/10 p-3 text-[#C6A56B]">
                            <Building2 size={20} />
                        </div>
                        <div>
                            <h2 className="font-semibold">Studio Profile</h2>
                            <p className="mt-1 text-xs text-[var(--muted)]">
                                Your business identity and contact information.
                            </p>
                        </div>
                    </div>

                    <div className="grid grid-cols-1 gap-5 p-5 md:grid-cols-2">
                        <InputField
                            label="Studio Name"
                            value={settings.studioName}
                            onChange={(value) => update("studioName", value)}
                            placeholder="Enter studio name"
                        />

                        <InputField
                            label="Email Address"
                            value={settings.email}
                            onChange={(value) => update("email", value)}
                            type="email"
                            placeholder="hello@example.com"
                        />

                        <InputField
                            label="Phone Number"
                            value={settings.phone}
                            onChange={(value) => update("phone", value)}
                            type="tel"
                            placeholder="+91 98765 43210"
                        />

                        <InputField
                            label="Website"
                            value={settings.website}
                            onChange={(value) => update("website", value)}
                            placeholder="www.example.com"
                        />

                        <div className="md:col-span-2">
                            <InputField
                                label="Studio Address"
                                value={settings.address}
                                onChange={(value) => update("address", value)}
                                placeholder="Enter full studio address"
                            />
                        </div>
                    </div>

                    <div className="grid grid-cols-1 gap-3 border-t border-[var(--border)] p-5 sm:grid-cols-3">
                        <div className="flex items-center gap-2 text-xs text-[var(--muted)]">
                            <Mail size={15} className="text-[#C6A56B]" />
                            {settings.email || "No email added"}
                        </div>
                        <div className="flex items-center gap-2 text-xs text-[var(--muted)]">
                            <Phone size={15} className="text-[#C6A56B]" />
                            {settings.phone || "No phone added"}
                        </div>
                        <div className="flex items-center gap-2 text-xs text-[var(--muted)]">
                            <Globe size={15} className="text-[#C6A56B]" />
                            {settings.website || "No website added"}
                        </div>
                    </div>
                </section>

                {/* Business hours */}
                <section className="rounded-2xl border border-[var(--border)] bg-[var(--surface)]">
                    <div className="flex items-center gap-3 border-b border-[var(--border)] p-5">
                        <div className="rounded-xl bg-[#C6A56B]/10 p-3 text-[#C6A56B]">
                            <Clock3 size={20} />
                        </div>
                        <div>
                            <h2 className="font-semibold">Business Hours</h2>
                            <p className="mt-1 text-xs text-[var(--muted)]">
                                Configure your studio's daily operating window.
                            </p>
                        </div>
                    </div>

                    <div className="grid grid-cols-1 gap-5 p-5 sm:grid-cols-2">
                        <label>
                            <span className="mb-2 block text-sm font-medium">
                                Opening Time
                            </span>
                            <input
                                type="time"
                                value={settings.openingTime}
                                onChange={(e) => update("openingTime", e.target.value)}
                                className={inputClass}
                            />
                        </label>

                        <label>
                            <span className="mb-2 block text-sm font-medium">
                                Closing Time
                            </span>
                            <input
                                type="time"
                                value={settings.closingTime}
                                onChange={(e) => update("closingTime", e.target.value)}
                                className={inputClass}
                            />
                        </label>
                    </div>

                    <div className="mx-5 mb-5 rounded-xl bg-[var(--background)] p-4">
                        <p className="text-xs text-[var(--muted)]">
                            Configured operating window
                        </p>
                        <p className="mt-2 text-sm font-semibold">
                            {settings.openingTime} – {settings.closingTime}
                        </p>
                    </div>
                </section>

                {/* Booking preferences */}
                <section className="rounded-2xl border border-[var(--border)] bg-[var(--surface)]">
                    <div className="flex items-center gap-3 border-b border-[var(--border)] p-5">
                        <div className="rounded-xl bg-[#C6A56B]/10 p-3 text-[#C6A56B]">
                            <CalendarDays size={20} />
                        </div>
                        <div>
                            <h2 className="font-semibold">Booking Preferences</h2>
                            <p className="mt-1 text-xs text-[var(--muted)]">
                                Set appointment rules and booking behaviour.
                            </p>
                        </div>
                    </div>

                    <div className="grid grid-cols-1 gap-5 p-5 md:grid-cols-2">
                        <label>
                            <span className="mb-2 block text-sm font-medium">
                                Appointment Slot Duration
                            </span>
                            <select
                                value={settings.slotDuration}
                                onChange={(e) =>
                                    update("slotDuration", Number(e.target.value))
                                }
                                className={inputClass}
                            >
                                <option value={15}>15 minutes</option>
                                <option value={30}>30 minutes</option>
                                <option value={45}>45 minutes</option>
                                <option value={60}>60 minutes</option>
                                <option value={90}>90 minutes</option>
                            </select>
                        </label>

                        <label>
                            <span className="mb-2 block text-sm font-medium">
                                Advance Booking Limit
                            </span>
                            <input
                                type="number"
                                min={1}
                                max={365}
                                value={settings.advanceBookingDays}
                                onChange={(e) =>
                                    update("advanceBookingDays", Number(e.target.value))
                                }
                                className={inputClass}
                            />
                            <span className="mt-1 block text-xs text-[var(--muted)]">
                                Maximum days in advance a customer can book.
                            </span>
                        </label>

                        <label>
                            <span className="mb-2 block text-sm font-medium">
                                Cancellation Notice
                            </span>
                            <input
                                type="number"
                                min={0}
                                max={720}
                                value={settings.cancellationHours}
                                onChange={(e) =>
                                    update("cancellationHours", Number(e.target.value))
                                }
                                className={inputClass}
                            />
                            <span className="mt-1 block text-xs text-[var(--muted)]">
                                Required notice in hours.
                            </span>
                        </label>

                        <label>
                            <span className="mb-2 block text-sm font-medium">
                                Display Currency
                            </span>
                            <select
                                value={settings.currency}
                                onChange={(e) =>
                                    update(
                                        "currency",
                                        e.target.value as StudioSettings["currency"]
                                    )
                                }
                                className={inputClass}
                            >
                                <option value="INR">INR – Indian Rupee (₹)</option>
                                <option value="USD">USD – US Dollar ($)</option>
                                <option value="GBP">GBP – British Pound (£)</option>
                            </select>
                        </label>
                    </div>

                    <div className="divide-y divide-[var(--border)] border-t border-[var(--border)] px-5">
                        <Toggle
                            title="Allow Guest Bookings"
                            description="Allow customers to request appointments without signing in."
                            checked={settings.allowGuestBooking}
                            onChange={(value) => update("allowGuestBooking", value)}
                        />
                        <Toggle
                            title="Auto-confirm Appointments"
                            description="New booking requests should be confirmed automatically."
                            checked={settings.autoConfirmBookings}
                            onChange={(value) => update("autoConfirmBookings", value)}
                        />
                    </div>
                </section>

                {/* Notifications */}
                <section className="rounded-2xl border border-[var(--border)] bg-[var(--surface)]">
                    <div className="flex items-center gap-3 border-b border-[var(--border)] p-5">
                        <div className="rounded-xl bg-[#C6A56B]/10 p-3 text-[#C6A56B]">
                            <Bell size={20} />
                        </div>
                        <div>
                            <h2 className="font-semibold">Notification Preferences</h2>
                            <p className="mt-1 text-xs text-[var(--muted)]">
                                Choose which notification categories are enabled.
                            </p>
                        </div>
                    </div>

                    <div className="divide-y divide-[var(--border)] px-5">
                        <Toggle
                            title="Email Notifications"
                            description="Enable the email notification preference."
                            checked={settings.emailNotifications}
                            onChange={(value) => update("emailNotifications", value)}
                        />
                        <Toggle
                            title="New Booking Notifications"
                            description="Notify about new appointment requests."
                            checked={settings.bookingNotifications}
                            onChange={(value) => update("bookingNotifications", value)}
                        />
                        <Toggle
                            title="Payment Notifications"
                            description="Enable payment-related notification preferences."
                            checked={settings.paymentNotifications}
                            onChange={(value) => update("paymentNotifications", value)}
                        />
                        <Toggle
                            title="Appointment Reminders"
                            description="Enable appointment reminder preferences."
                            checked={settings.reminderNotifications}
                            onChange={(value) => update("reminderNotifications", value)}
                        />
                    </div>
                </section>

                {/* Local prototype note */}
                <section className="flex gap-3 rounded-2xl border border-[#C6A56B]/30 bg-[#C6A56B]/5 p-5">
                    <ShieldCheck className="mt-0.5 shrink-0 text-[#C6A56B]" size={21} />
                    <div>
                        <p className="text-sm font-semibold">Local Demo Configuration</p>
                        <p className="mt-1 text-xs leading-5 text-[var(--muted)]">
                            These settings are saved in this browser only. Notification
                            switches are preferences for the prototype; they do not send
                            real emails, messages or reminders. Booking preferences will
                            need to be connected to the booking form separately.
                        </p>
                    </div>
                </section>

                <div className="flex flex-col-reverse justify-end gap-3 sm:flex-row">
                    <button
                        type="button"
                        onClick={() => setSettings(getStudioSettings())}
                        className="rounded-xl border border-[var(--border)] px-6 py-3 text-sm font-medium transition hover:border-[#C6A56B]"
                    >
                        Discard Changes
                    </button>

                    <button
                        type="submit"
                        disabled={saving}
                        className="inline-flex items-center justify-center gap-2 rounded-xl bg-[#C6A56B] px-7 py-3 text-sm font-semibold text-black transition hover:bg-[#d6b77d] disabled:cursor-not-allowed disabled:opacity-60"
                    >
                        <Save size={17} />
                        {saving ? "Saving..." : "Save Settings"}
                    </button>
                </div>
            </form>
        </div>
    );
}
