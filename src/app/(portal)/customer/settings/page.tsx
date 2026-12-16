
"use client";

import { useEffect, useState } from "react";
import {
    Bell,
    Mail,
    MessageSquare,
    Smartphone,
    Moon,
    Sun,
    ShieldCheck,
    LockKeyhole,
    Eye,
    EyeOff,
    Save,
    RotateCcw,
    Settings,
    CalendarDays,
    Sparkles,
    Trash2,
    AlertTriangle,
    CheckCircle2,
    ChevronRight,
    KeyRound,
} from "lucide-react";
import toast from "react-hot-toast";
import { useTheme } from "next-themes";

type SettingsData = {
    emailNotifications: boolean;
    smsNotifications: boolean;
    pushNotifications: boolean;
    appointmentReminders: boolean;
    promotionalUpdates: boolean;
    reminderTiming: string;
    theme: "dark" | "light" | "system";
    profileVisibility: boolean;
    showBookingHistory: boolean;
};

const defaultSettings: SettingsData = {
    emailNotifications: true,
    smsNotifications: true,
    pushNotifications: true,
    appointmentReminders: true,
    promotionalUpdates: false,
    reminderTiming: "24 hours before",
    theme: "dark",
    profileVisibility: true,
    showBookingHistory: false,
};

const storageKey = "nailed-it-customer-settings";

function Toggle({
    enabled,
    onChange,
}: {
    enabled: boolean;
    onChange: () => void;
}) {
    return (
        <button
            type="button"
            onClick={onChange}
            aria-pressed={enabled}
            className={`relative h-6 w-11 shrink-0 rounded-full transition-colors ${enabled ? "bg-[#C6A56B]" : "bg-[var(--border)]"
                }`}
        >
            <span
                className={`absolute top-1 h-4 w-4 rounded-full bg-white shadow transition-all ${enabled ? "left-6" : "left-1"
                    }`}
            />
        </button>
    );
}

function SettingRow({
    icon: Icon,
    title,
    description,
    enabled,
    onChange,
}: {
    icon: React.ElementType;
    title: string;
    description: string;
    enabled: boolean;
    onChange: () => void;
}) {
    return (
        <div className="flex items-center justify-between gap-4 py-4">
            <div className="flex min-w-0 items-start gap-3">
                <div className="mt-0.5 rounded-xl bg-[var(--background)] p-2.5 text-[#C6A56B]">
                    <Icon size={18} />
                </div>
                <div>
                    <p className="text-sm font-semibold text-[var(--foreground)]">
                        {title}
                    </p>
                    <p className="mt-1 text-xs leading-5 text-[var(--muted)]">
                        {description}
                    </p>
                </div>
            </div>
            <Toggle enabled={enabled} onChange={onChange} />
        </div>
    );
}

export default function CustomerSettingsPage() {
    const [settings, setSettings] = useState<SettingsData>(defaultSettings);
    const [loaded, setLoaded] = useState(false);
    const [passwordOpen, setPasswordOpen] = useState(false);
    const [showPassword, setShowPassword] = useState(false);
    const { setTheme, theme: activeTheme } = useTheme();
    const [passwords, setPasswords] = useState({
        current: "",
        next: "",
        confirm: "",
    });

    useEffect(() => {
        try {
            const saved = localStorage.getItem(storageKey);
            if (saved) {
                const parsed = { ...defaultSettings, ...JSON.parse(saved) };
                setSettings(parsed);

                if (parsed.theme) {
                    setTheme(parsed.theme);
                }
            }
        } catch {
            toast.error("Settings load nahi ho payi.");
        }
        setLoaded(true);
    }, []);

    const updateSetting = <K extends keyof SettingsData>(
        key: K,
        value: SettingsData[K]
    ) => {
        setSettings((previous) => ({ ...previous, [key]: value }));
    };

    const saveSettings = () => {
        try {
            localStorage.setItem(storageKey, JSON.stringify(settings));
            toast.success("Settings successfully saved!");
        } catch {
            toast.error("Settings save nahi ho payi.");
        }
    };

    const resetSettings = () => {
        setSettings(defaultSettings);
        localStorage.setItem(storageKey, JSON.stringify(defaultSettings));
        toast.success("Settings reset ho gayi hain.");
    };

    const changePassword = () => {
        if (!passwords.current || !passwords.next || !passwords.confirm) {
            toast.error("Saare password fields fill karein.");
            return;
        }

        if (passwords.next.length < 8) {
            toast.error("New password minimum 8 characters ka hona chahiye.");
            return;
        }

        if (passwords.next !== passwords.confirm) {
            toast.error("New password aur confirm password match nahi karte.");
            return;
        }

        toast.success("Demo password update request complete!");
        setPasswords({ current: "", next: "", confirm: "" });
        setPasswordOpen(false);
    };

    const cardClass =
        "rounded-2xl border border-[var(--border)] bg-[var(--surface)]";
    const headingClass = "text-sm font-semibold text-[var(--foreground)]";
    const mutedClass = "text-xs leading-5 text-[var(--muted)]";
    const inputClass =
        "w-full rounded-xl border border-[var(--border)] bg-[var(--background)] px-4 py-3 text-sm text-[var(--foreground)] outline-none transition focus:border-[#C6A56B]";

    if (!loaded) {
        return (
            <div className="flex min-h-[60vh] items-center justify-center bg-[var(--background)]">
                <div className="h-8 w-8 animate-spin rounded-full border-2 border-[#C6A56B] border-t-transparent" />
            </div>
        );
    }

    return (
        <div className="min-h-screen bg-[var(--background)] px-4 py-6 text-[var(--foreground)] sm:px-6 lg:px-8">
            <div className="mx-auto max-w-5xl">
                {/* Page Heading */}
                <div className="mb-8 flex flex-col justify-between gap-4 sm:flex-row sm:items-end">
                    <div>
                        <div className="mb-2 flex items-center gap-2 text-xs font-semibold uppercase tracking-[0.2em] text-[#C6A56B]">
                            <Settings size={14} />
                            Account Preferences
                        </div>
                        <h1 className="text-2xl font-semibold sm:text-3xl">
                            Account Settings
                        </h1>
                        <p className="mt-2 text-sm text-[var(--muted)]">
                            Manage your preferences, notifications and account security.
                        </p>
                    </div>

                    <button
                        onClick={resetSettings}
                        className="flex items-center justify-center gap-2 self-start rounded-xl border border-[var(--border)] px-4 py-2.5 text-xs font-semibold text-[var(--muted)] transition hover:border-[#C6A56B] hover:text-[#C6A56B] sm:self-auto"
                    >
                        <RotateCcw size={15} />
                        Reset Defaults
                    </button>
                </div>

                <div className="space-y-6">
                    {/* Notifications */}
                    <section className={cardClass}>
                        <div className="border-b border-[var(--border)] p-5 sm:p-6">
                            <div className="flex items-center gap-3">
                                <div className="rounded-xl bg-[#C6A56B]/10 p-3 text-[#C6A56B]">
                                    <Bell size={20} />
                                </div>
                                <div>
                                    <h2 className="font-semibold">Notifications</h2>
                                    <p className={mutedClass}>
                                        Choose how you want to stay updated.
                                    </p>
                                </div>
                            </div>
                        </div>

                        <div className="divide-y divide-[var(--border)] px-5 sm:px-6">
                            <SettingRow
                                icon={Mail}
                                title="Email Notifications"
                                description="Receive appointment updates and account information by email."
                                enabled={settings.emailNotifications}
                                onChange={() =>
                                    updateSetting("emailNotifications", !settings.emailNotifications)
                                }
                            />
                            <SettingRow
                                icon={MessageSquare}
                                title="SMS Notifications"
                                description="Get important updates and reminders on your phone."
                                enabled={settings.smsNotifications}
                                onChange={() =>
                                    updateSetting("smsNotifications", !settings.smsNotifications)
                                }
                            />
                            <SettingRow
                                icon={Smartphone}
                                title="Push Notifications"
                                description="Receive notifications on your device."
                                enabled={settings.pushNotifications}
                                onChange={() =>
                                    updateSetting("pushNotifications", !settings.pushNotifications)
                                }
                            />
                            <SettingRow
                                icon={CalendarDays}
                                title="Appointment Reminders"
                                description="Get notified before your upcoming salon appointment."
                                enabled={settings.appointmentReminders}
                                onChange={() =>
                                    updateSetting(
                                        "appointmentReminders",
                                        !settings.appointmentReminders
                                    )
                                }
                            />
                            <SettingRow
                                icon={Sparkles}
                                title="Promotional Updates"
                                description="Receive offers, discounts and exclusive salon updates."
                                enabled={settings.promotionalUpdates}
                                onChange={() =>
                                    updateSetting(
                                        "promotionalUpdates",
                                        !settings.promotionalUpdates
                                    )
                                }
                            />
                        </div>

                        <div className="border-t border-[var(--border)] p-5 sm:px-6">
                            <label className="mb-2 block text-xs font-semibold text-[var(--foreground)]">
                                Appointment Reminder Timing
                            </label>
                            <select
                                value={settings.reminderTiming}
                                onChange={(e) =>
                                    updateSetting("reminderTiming", e.target.value)
                                }
                                className={`${inputClass} max-w-md`}
                            >
                                <option>1 hour before</option>
                                <option>3 hours before</option>
                                <option>12 hours before</option>
                                <option>24 hours before</option>
                                <option>48 hours before</option>
                            </select>
                            <p className={`${mutedClass} mt-2`}>
                                Demo preference only. Actual reminders are not sent.
                            </p>
                        </div>
                    </section>

                    {/* Appearance */}
                    <section className={cardClass}>
                        <div className="border-b border-[var(--border)] p-5 sm:p-6">
                            <div className="flex items-center gap-3">
                                <div className="rounded-xl bg-[#C6A56B]/10 p-3 text-[#C6A56B]">
                                    {settings.theme === "light" ? <Sun size={20} /> : <Moon size={20} />}
                                </div>
                                <div>
                                    <h2 className="font-semibold">Appearance</h2>
                                    <p className={mutedClass}>
                                        Select your preferred display theme.
                                    </p>
                                </div>
                            </div>
                        </div>

                        <div className="grid gap-3 p-5 sm:grid-cols-3 sm:p-6">
                            {[
                                { value: "dark", label: "Dark Mode", icon: Moon },
                                { value: "light", label: "Light Mode", icon: Sun },
                                { value: "system", label: "System Default", icon: Smartphone },
                            ].map((item) => {
                                const Icon = item.icon;
                                const active = (activeTheme || settings.theme) === item.value;

                                return (
                                    <button
                                        key={item.value}
                                        onClick={() => {
                                            const selectedTheme = item.value as SettingsData["theme"];

                                            updateSetting("theme", selectedTheme);
                                            setTheme(selectedTheme);
                                        }}
                                        className={`flex items-center gap-3 rounded-xl border p-4 text-left transition ${active
                                            ? "border-[#C6A56B] bg-[#C6A56B]/10"
                                            : "border-[var(--border)] hover:border-[#C6A56B]/50"
                                            }`}
                                    >
                                        <Icon
                                            size={19}
                                            className={active ? "text-[#C6A56B]" : "text-[var(--muted)]"}
                                        />
                                        <span className="text-sm font-medium">{item.label}</span>
                                        {active && (
                                            <CheckCircle2
                                                size={16}
                                                className="ml-auto text-[#C6A56B]"
                                            />
                                        )}
                                    </button>
                                );
                            })}
                        </div>
                        <p className="px-5 pb-5 text-xs text-[var(--muted)] sm:px-6">
                            Theme selection is saved as a preference. Use the portal header
                            theme toggle to change the active theme.
                        </p>
                    </section>

                    {/* Privacy */}
                    <section className={cardClass}>
                        <div className="border-b border-[var(--border)] p-5 sm:p-6">
                            <div className="flex items-center gap-3">
                                <div className="rounded-xl bg-[#C6A56B]/10 p-3 text-[#C6A56B]">
                                    <ShieldCheck size={20} />
                                </div>
                                <div>
                                    <h2 className="font-semibold">Privacy Preferences</h2>
                                    <p className={mutedClass}>
                                        Control how your profile information is displayed.
                                    </p>
                                </div>
                            </div>
                        </div>

                        <div className="divide-y divide-[var(--border)] px-5 sm:px-6">
                            <SettingRow
                                icon={Eye}
                                title="Profile Visibility"
                                description="Allow your profile details to be visible in your customer account."
                                enabled={settings.profileVisibility}
                                onChange={() =>
                                    updateSetting("profileVisibility", !settings.profileVisibility)
                                }
                            />
                            <SettingRow
                                icon={CalendarDays}
                                title="Show Booking History"
                                description="Allow booking history to appear in your account overview."
                                enabled={settings.showBookingHistory}
                                onChange={() =>
                                    updateSetting(
                                        "showBookingHistory",
                                        !settings.showBookingHistory
                                    )
                                }
                            />
                        </div>
                    </section>

                    {/* Security */}
                    <section className={cardClass}>
                        <div className="border-b border-[var(--border)] p-5 sm:p-6">
                            <div className="flex items-center gap-3">
                                <div className="rounded-xl bg-[#C6A56B]/10 p-3 text-[#C6A56B]">
                                    <LockKeyhole size={20} />
                                </div>
                                <div>
                                    <h2 className="font-semibold">Security</h2>
                                    <p className={mutedClass}>
                                        Manage your account password and security preferences.
                                    </p>
                                </div>
                            </div>
                        </div>

                        <div className="p-5 sm:p-6">
                            <button
                                onClick={() => setPasswordOpen(true)}
                                className="flex w-full items-center justify-between gap-3 rounded-xl border border-[var(--border)] p-4 text-left transition hover:border-[#C6A56B]/60"
                            >
                                <div className="flex items-center gap-3">
                                    <div className="rounded-xl bg-[var(--background)] p-2.5 text-[#C6A56B]">
                                        <KeyRound size={18} />
                                    </div>
                                    <div>
                                        <p className="text-sm font-semibold">Change Password</p>
                                        <p className={mutedClass}>
                                            Update your account password.
                                        </p>
                                    </div>
                                </div>
                                <ChevronRight size={18} className="text-[var(--muted)]" />
                            </button>

                            <div className="mt-4 flex items-start gap-3 rounded-xl border border-[#C6A56B]/20 bg-[#C6A56B]/5 p-4">
                                <ShieldCheck size={18} className="mt-0.5 shrink-0 text-[#C6A56B]" />
                                <p className={mutedClass}>
                                    This is a local demo prototype. Password changes are not
                                    connected to a real authentication system.
                                </p>
                            </div>
                        </div>
                    </section>

                    {/* Danger Zone */}
                    <section className="rounded-2xl border border-red-500/20 bg-[var(--surface)] p-5 sm:p-6">
                        <div className="flex items-start gap-3">
                            <div className="rounded-xl bg-red-500/10 p-3 text-red-500">
                                <AlertTriangle size={20} />
                            </div>
                            <div className="flex-1">
                                <h2 className="font-semibold text-red-500">Account Actions</h2>
                                <p className={`${mutedClass} mt-1`}>
                                    Account deletion is disabled in this demo prototype.
                                </p>
                                <button
                                    disabled
                                    className="mt-4 flex cursor-not-allowed items-center gap-2 rounded-xl border border-red-500/20 px-4 py-2.5 text-xs font-semibold text-red-400 opacity-60"
                                >
                                    <Trash2 size={15} />
                                    Delete Account
                                </button>
                            </div>
                        </div>
                    </section>

                    {/* Save */}
                    <div className="sticky bottom-4 z-10 flex flex-col justify-between gap-3 rounded-2xl border border-[var(--border)] bg-[var(--surface)]/95 p-4 shadow-xl backdrop-blur sm:flex-row sm:items-center">
                        <p className="text-xs text-[var(--muted)]">
                            Your preferences are stored locally on this device.
                        </p>
                        <button
                            onClick={saveSettings}
                            className="flex items-center justify-center gap-2 rounded-xl bg-[#C6A56B] px-6 py-3 text-sm font-semibold text-black transition hover:bg-[#d5b77f]"
                        >
                            <Save size={16} />
                            Save Settings
                        </button>
                    </div>
                </div>
            </div>

            {/* Change Password Modal */}
            {passwordOpen && (
                <div
                    className="fixed inset-0 z-[100] flex items-center justify-center bg-black/70 p-4 backdrop-blur-sm"
                    onClick={() => setPasswordOpen(false)}
                >
                    <div
                        className="w-full max-w-md rounded-2xl border border-[var(--border)] bg-[var(--surface)] p-6 shadow-2xl"
                        onClick={(e) => e.stopPropagation()}
                    >
                        <div className="mb-6 flex items-center justify-between">
                            <div>
                                <h3 className="text-lg font-semibold">Change Password</h3>
                                <p className={mutedClass}>Update your demo account password.</p>
                            </div>
                            <button
                                onClick={() => setPasswordOpen(false)}
                                className="rounded-lg p-2 text-[var(--muted)] hover:bg-[var(--background)]"
                            >
                                ✕
                            </button>
                        </div>

                        <div className="space-y-4">
                            {[
                                { key: "current", label: "Current Password" },
                                { key: "next", label: "New Password" },
                                { key: "confirm", label: "Confirm New Password" },
                            ].map((field) => (
                                <div key={field.key}>
                                    <label className="mb-2 block text-xs font-semibold">
                                        {field.label}
                                    </label>
                                    <div className="relative">
                                        <input
                                            type={showPassword ? "text" : "password"}
                                            value={passwords[field.key as keyof typeof passwords]}
                                            onChange={(e) =>
                                                setPasswords((previous) => ({
                                                    ...previous,
                                                    [field.key]: e.target.value,
                                                }))
                                            }
                                            className={`${inputClass} pr-12`}
                                            placeholder={`Enter ${field.label.toLowerCase()}`}
                                        />
                                        <button
                                            type="button"
                                            onClick={() => setShowPassword(!showPassword)}
                                            className="absolute right-4 top-1/2 -translate-y-1/2 text-[var(--muted)]"
                                        >
                                            {showPassword ? <EyeOff size={17} /> : <Eye size={17} />}
                                        </button>
                                    </div>
                                </div>
                            ))}
                        </div>

                        <div className="mt-6 flex gap-3">
                            <button
                                onClick={() => setPasswordOpen(false)}
                                className="flex-1 rounded-xl border border-[var(--border)] px-4 py-3 text-sm font-semibold"
                            >
                                Cancel
                            </button>
                            <button
                                onClick={changePassword}
                                className="flex-1 rounded-xl bg-[#C6A56B] px-4 py-3 text-sm font-semibold text-black hover:bg-[#d5b77f]"
                            >
                                Update Password
                            </button>
                        </div>
                    </div>
                </div>
            )}
        </div>
    );
}
