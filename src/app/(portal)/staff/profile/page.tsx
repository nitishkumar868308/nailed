
"use client";

import { useCallback, useEffect, useState, type FormEvent } from "react";
import {
    UserRound,
    Mail,
    Phone,
    BriefcaseBusiness,
    CalendarDays,
    ShieldCheck,
    Save,
    RefreshCw,
    CircleAlert,
    CheckCircle2,
    LockKeyhole,
} from "lucide-react";
import { motion } from "motion/react";
import toast from "react-hot-toast";

import {
    getPortalSession,
    PORTAL_AUTH_KEY,
    PORTAL_AUTH_EVENT,
    type PortalSession,
} from "@/lib/portal-auth";

import {
    getStaffMembers,
    updateStaffMember,
    subscribeToStaff,
    type StaffMember,
} from "@/lib/staff";

export default function StaffProfilePage() {
    const [session, setSession] = useState<PortalSession | null>(null);
    const [staff, setStaff] = useState<StaffMember | null>(null);

    const [name, setName] = useState("");
    const [phone, setPhone] = useState("");
    const [specialty, setSpecialty] = useState("");

    const [saving, setSaving] = useState(false);
    const [loading, setLoading] = useState(true);

    const refresh = useCallback(() => {
        const currentSession = getPortalSession();
        setSession(currentSession);

        if (!currentSession || currentSession.role !== "Staff" || !currentSession.staffId) {
            setStaff(null);
            setLoading(false);
            return;
        }

        const member = getStaffMembers().find(
            (item) => item.id === currentSession.staffId
        );

        if (member) {
            setStaff(member);
            setName(member.name);
            setPhone(member.phone);
            setSpecialty(member.specialty);
        } else {
            setStaff(null);
        }

        setLoading(false);
    }, []);

    useEffect(() => {
        refresh();

        const unsubscribeStaff = subscribeToStaff(refresh);

        const authHandler = () => refresh();

        window.addEventListener(PORTAL_AUTH_EVENT, authHandler);

        return () => {
            unsubscribeStaff();
            window.removeEventListener(PORTAL_AUTH_EVENT, authHandler);
        };
    }, [refresh]);

    const hasChanges = Boolean(
        staff &&
        (
            name.trim() !== staff.name ||
            phone.trim() !== staff.phone ||
            specialty.trim() !== staff.specialty
        )
    );

    const initials = (name || staff?.name || "Staff")
        .trim()
        .split(/\s+/)
        .slice(0, 2)
        .map((part) => part.charAt(0).toUpperCase())
        .join("");

    const handleSave = (event: FormEvent<HTMLFormElement>) => {
        event.preventDefault();

        if (!session?.staffId || !staff) {
            toast.error("Staff account nahi mila.");
            return;
        }

        const cleanName = name.trim();
        const cleanPhone = phone.trim();
        const cleanSpecialty = specialty.trim();

        if (!cleanName || !cleanPhone || !cleanSpecialty) {
            toast.error("Saare required fields fill karein.");
            return;
        }

        if (!/^[0-9+\-\s()]{7,18}$/.test(cleanPhone)) {
            toast.error("Valid phone number enter karein.");
            return;
        }

        try {
            setSaving(true);

            updateStaffMember(session.staffId, {
                name: cleanName,
                phone: cleanPhone,
                specialty: cleanSpecialty,
            });

            // Keep the active portal session name in sync.
            const updatedSession: PortalSession = {
                ...session,
                name: cleanName,
            };

            localStorage.setItem(
                PORTAL_AUTH_KEY,
                JSON.stringify(updatedSession)
            );

            window.dispatchEvent(new Event(PORTAL_AUTH_EVENT));

            setSession(updatedSession);
            refresh();

            toast.success("Profile updated successfully!");
        } catch (error) {
            console.error("Staff profile update error:", error);
            toast.error("Profile update nahi ho paya. Please try again.");
        } finally {
            setSaving(false);
        }
    };

    if (loading) {
        return (
            <div className="flex min-h-[55vh] items-center justify-center">
                <div className="h-9 w-9 animate-spin rounded-full border-2 border-[#C6A56B]/20 border-t-[#C6A56B]" />
            </div>
        );
    }

    if (!session || session.role !== "Staff" || !staff) {
        return (
            <div className="rounded-2xl border border-[var(--border)] bg-[var(--surface)] p-10 text-center">
                <CircleAlert className="mx-auto text-[#C6A56B]" size={30} />
                <h2 className="mt-3 text-base font-semibold text-[var(--foreground)]">
                    Staff profile unavailable
                </h2>
                <p className="mt-2 text-xs text-[var(--muted)]">
                    Please login with a valid active staff account.
                </p>
            </div>
        );
    }

    return (
        <div className="space-y-6 pb-8">
            {/* Page Header */}
            <div>
                <div className="mb-2 flex items-center gap-2 text-xs font-semibold tracking-wider text-[#C6A56B]">
                    <UserRound size={15} />
                    STAFF WORKSPACE
                </div>

                <h1 className="text-2xl font-semibold text-[var(--foreground)] sm:text-3xl">
                    My Profile
                </h1>

                <p className="mt-2 text-sm text-[var(--muted)]">
                    Manage your personal and professional information.
                </p>
            </div>

            {/* Profile Overview */}
            <motion.section
                initial={{ opacity: 0, y: 12 }}
                animate={{ opacity: 1, y: 0 }}
                className="relative overflow-hidden rounded-2xl border border-[#C6A56B]/20 bg-gradient-to-br from-[#29231A] to-[#171717] p-6 sm:p-8"
            >
                <div className="pointer-events-none absolute -right-12 -top-20 h-56 w-56 rounded-full bg-[#C6A56B]/10 blur-3xl" />

                <div className="relative flex flex-col gap-5 sm:flex-row sm:items-center">
                    <div className="flex h-20 w-20 shrink-0 items-center justify-center rounded-2xl border border-[#C6A56B]/40 bg-[#C6A56B]/15 text-2xl font-semibold text-[#E5C68F]">
                        {initials}
                    </div>

                    <div className="min-w-0 flex-1">
                        <div className="flex flex-wrap items-center gap-2">
                            <h2 className="text-xl font-semibold text-[#F5EFE7]">
                                {staff.name}
                            </h2>

                            <span className="inline-flex items-center gap-1 rounded-full border border-emerald-500/20 bg-emerald-500/10 px-2.5 py-1 text-[9px] font-semibold text-emerald-400">
                                <CheckCircle2 size={11} />
                                {staff.status}
                            </span>
                        </div>

                        <p className="mt-1 text-xs text-white/50">
                            {staff.specialty}
                        </p>

                        <div className="mt-3 flex flex-wrap gap-x-4 gap-y-2 text-[10px] text-white/45">
                            <span className="flex items-center gap-1.5">
                                <Mail size={12} />
                                {staff.email}
                            </span>

                            <span className="flex items-center gap-1.5">
                                <BriefcaseBusiness size={12} />
                                Staff Member
                            </span>
                        </div>
                    </div>
                </div>
            </motion.section>

            <div className="grid grid-cols-1 gap-6 xl:grid-cols-[1fr_320px]">
                {/* Edit Profile */}
                <motion.section
                    initial={{ opacity: 0, y: 12 }}
                    animate={{ opacity: 1, y: 0 }}
                    transition={{ delay: 0.08 }}
                    className="rounded-2xl border border-[var(--border)] bg-[var(--surface)] p-5 sm:p-6"
                >
                    <div className="mb-6">
                        <h2 className="text-base font-semibold text-[var(--foreground)]">
                            Personal Information
                        </h2>
                        <p className="mt-1 text-xs text-[var(--muted)]">
                            Update the information associated with your staff account.
                        </p>
                    </div>

                    <form onSubmit={handleSave} className="space-y-5">
                        {/* Full Name */}
                        <div>
                            <label className="mb-2 block text-xs font-medium text-[var(--foreground)]">
                                Full Name <span className="text-red-400">*</span>
                            </label>

                            <div className="relative">
                                <UserRound
                                    size={16}
                                    className="absolute left-3 top-1/2 -translate-y-1/2 text-[var(--muted)]"
                                />
                                <input
                                    value={name}
                                    onChange={(event) => setName(event.target.value)}
                                    placeholder="Enter your full name"
                                    maxLength={60}
                                    required
                                    className="h-12 w-full rounded-xl border border-[var(--border)] bg-[var(--background)] pl-10 pr-4 text-sm text-[var(--foreground)] outline-none transition placeholder:text-[var(--muted)] focus:border-[#C6A56B]"
                                />
                            </div>
                        </div>

                        {/* Email */}
                        <div>
                            <label className="mb-2 block text-xs font-medium text-[var(--foreground)]">
                                Email Address
                            </label>

                            <div className="relative">
                                <Mail
                                    size={16}
                                    className="absolute left-3 top-1/2 -translate-y-1/2 text-[var(--muted)]"
                                />
                                <input
                                    value={staff.email}
                                    readOnly
                                    className="h-12 w-full cursor-not-allowed rounded-xl border border-[var(--border)] bg-[var(--background)] pl-10 pr-4 text-sm text-[var(--muted)] outline-none"
                                />
                            </div>

                            <p className="mt-1.5 text-[10px] text-[var(--muted)]">
                                Email address cannot be changed from this page.
                            </p>
                        </div>

                        {/* Phone */}
                        <div>
                            <label className="mb-2 block text-xs font-medium text-[var(--foreground)]">
                                Phone Number <span className="text-red-400">*</span>
                            </label>

                            <div className="relative">
                                <Phone
                                    size={16}
                                    className="absolute left-3 top-1/2 -translate-y-1/2 text-[var(--muted)]"
                                />
                                <input
                                    type="tel"
                                    value={phone}
                                    onChange={(event) => setPhone(event.target.value)}
                                    placeholder="Enter phone number"
                                    maxLength={18}
                                    required
                                    className="h-12 w-full rounded-xl border border-[var(--border)] bg-[var(--background)] pl-10 pr-4 text-sm text-[var(--foreground)] outline-none transition placeholder:text-[var(--muted)] focus:border-[#C6A56B]"
                                />
                            </div>
                        </div>

                        {/* Specialty */}
                        <div>
                            <label className="mb-2 block text-xs font-medium text-[var(--foreground)]">
                                Professional Specialty <span className="text-red-400">*</span>
                            </label>

                            <div className="relative">
                                <BriefcaseBusiness
                                    size={16}
                                    className="absolute left-3 top-1/2 -translate-y-1/2 text-[var(--muted)]"
                                />
                                <input
                                    value={specialty}
                                    onChange={(event) => setSpecialty(event.target.value)}
                                    placeholder="e.g. Nail Art"
                                    maxLength={80}
                                    required
                                    className="h-12 w-full rounded-xl border border-[var(--border)] bg-[var(--background)] pl-10 pr-4 text-sm text-[var(--foreground)] outline-none transition placeholder:text-[var(--muted)] focus:border-[#C6A56B]"
                                />
                            </div>
                        </div>

                        {/* Staff ID */}
                        <div>
                            <label className="mb-2 block text-xs font-medium text-[var(--foreground)]">
                                Staff ID
                            </label>

                            <div className="relative">
                                <LockKeyhole
                                    size={16}
                                    className="absolute left-3 top-1/2 -translate-y-1/2 text-[var(--muted)]"
                                />
                                <input
                                    value={staff.id}
                                    readOnly
                                    className="h-12 w-full cursor-not-allowed rounded-xl border border-[var(--border)] bg-[var(--background)] pl-10 pr-4 text-sm text-[var(--muted)] outline-none"
                                />
                            </div>
                        </div>

                        <div className="flex flex-col-reverse gap-3 border-t border-[var(--border)] pt-5 sm:flex-row sm:justify-end">
                            <button
                                type="button"
                                onClick={() => {
                                    setName(staff.name);
                                    setPhone(staff.phone);
                                    setSpecialty(staff.specialty);
                                }}
                                disabled={!hasChanges || saving}
                                className="rounded-xl border border-[var(--border)] px-5 py-3 text-xs font-semibold text-[var(--foreground)] transition hover:border-[#C6A56B] disabled:cursor-not-allowed disabled:opacity-40"
                            >
                                Reset Changes
                            </button>

                            <button
                                type="submit"
                                disabled={!hasChanges || saving}
                                className="inline-flex items-center justify-center gap-2 rounded-xl bg-[#C6A56B] px-5 py-3 text-xs font-semibold text-[#171717] transition hover:bg-[#D9B77C] disabled:cursor-not-allowed disabled:opacity-50"
                            >
                                {saving ? (
                                    <RefreshCw size={15} className="animate-spin" />
                                ) : (
                                    <Save size={15} />
                                )}
                                {saving ? "Saving..." : "Save Changes"}
                            </button>
                        </div>
                    </form>
                </motion.section>

                {/* Account Information */}
                <div className="space-y-5">
                    <section className="rounded-2xl border border-[var(--border)] bg-[var(--surface)] p-5">
                        <h2 className="text-sm font-semibold text-[var(--foreground)]">
                            Account Information
                        </h2>

                        <div className="mt-5 space-y-4">
                            <div className="flex items-start gap-3">
                                <div className="flex h-9 w-9 shrink-0 items-center justify-center rounded-xl bg-[#C6A56B]/10 text-[#C6A56B]">
                                    <ShieldCheck size={17} />
                                </div>
                                <div>
                                    <p className="text-xs font-medium text-[var(--foreground)]">
                                        Account Status
                                    </p>
                                    <p className="mt-1 text-[10px] text-[var(--muted)]">
                                        {staff.status}
                                    </p>
                                </div>
                            </div>

                            <div className="flex items-start gap-3">
                                <div className="flex h-9 w-9 shrink-0 items-center justify-center rounded-xl bg-[#C6A56B]/10 text-[#C6A56B]">
                                    <CalendarDays size={17} />
                                </div>
                                <div>
                                    <p className="text-xs font-medium text-[var(--foreground)]">
                                        Joined Studio
                                    </p>
                                    <p className="mt-1 text-[10px] text-[var(--muted)]">
                                        {staff.joinedAt
                                            ? new Date(staff.joinedAt).toLocaleDateString(
                                                "en-IN",
                                                {
                                                    day: "numeric",
                                                    month: "long",
                                                    year: "numeric",
                                                }
                                            )
                                            : "Not available"}
                                    </p>
                                </div>
                            </div>

                            <div className="flex items-start gap-3">
                                <div className="flex h-9 w-9 shrink-0 items-center justify-center rounded-xl bg-[#C6A56B]/10 text-[#C6A56B]">
                                    <Mail size={17} />
                                </div>
                                <div className="min-w-0">
                                    <p className="text-xs font-medium text-[var(--foreground)]">
                                        Login Email
                                    </p>
                                    <p className="mt-1 break-all text-[10px] text-[var(--muted)]">
                                        {staff.email}
                                    </p>
                                </div>
                            </div>
                        </div>
                    </section>

                    <section className="rounded-2xl border border-[#C6A56B]/20 bg-[#C6A56B]/[0.06] p-5">
                        <div className="flex items-center gap-2 text-[#C6A56B]">
                            <ShieldCheck size={17} />
                            <h3 className="text-xs font-semibold">
                                Profile Security
                            </h3>
                        </div>

                        <p className="mt-3 text-xs leading-5 text-[var(--muted)]">
                            Your Staff ID, login email and account status are
                            managed by the Studio Admin. Contact Admin if you
                            need these details changed.
                        </p>
                    </section>
                </div>
            </div>
        </div>
    );
}
