
"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import { usePathname, useRouter } from "next/navigation";
import { motion, AnimatePresence } from "motion/react";

import {
    LayoutDashboard,
    CalendarDays,
    CalendarCheck,
    Users,
    UserRound,
    Scissors,
    CreditCard,
    ChartNoAxesCombined,
    Settings,
    Menu,
    X,
    LogOut,
    Clock,
    Wallet,
    UserCog,
    ChevronRight,
    Sparkles,
    ArrowUpRight,
    Home,
    ShieldCheck,
    Command,
} from "lucide-react";

import ThemeToggle from "@/components/shared/theme-toggle";
import { cn } from "@/lib/utils";

import {
    getPortalSession,
    logoutPortal,
    subscribeToPortalAuth,
    type PortalSession,
} from "@/lib/portal-auth";

type DashboardRole = "admin" | "staff";

const adminLinks = [
    { label: "Overview", href: "/admin", icon: LayoutDashboard },
    { label: "Appointments", href: "/admin/appointments", icon: CalendarCheck },
    { label: "Calendar", href: "/admin/calendar", icon: CalendarDays },
    { label: "Customers", href: "/admin/customers", icon: Users },
    { label: "Staff Members", href: "/admin/staff", icon: UserCog },
    { label: "Services", href: "/admin/services", icon: Scissors },
    { label: "Payments", href: "/admin/payments", icon: CreditCard },
    { label: "Reports", href: "/admin/reports", icon: ChartNoAxesCombined },
    { label: "Settings", href: "/admin/settings", icon: Settings },
];

const staffLinks = [
    { label: "Overview", href: "/staff", icon: LayoutDashboard },
    { label: "My Appointments", href: "/staff/appointments", icon: CalendarCheck },
    { label: "My Schedule", href: "/staff/schedule", icon: CalendarDays },
    { label: "Working Hours", href: "/staff/working-hours", icon: Clock },
    { label: "My Earnings", href: "/staff/earnings", icon: Wallet },
    { label: "My Profile", href: "/staff/profile", icon: UserRound },
];

interface DashboardShellProps {
    role: DashboardRole;
    children: React.ReactNode;
}

export function DashboardShell({
    role,
    children,
}: DashboardShellProps) {
    const pathname = usePathname();
    const router = useRouter();

    const [mobileOpen, setMobileOpen] = useState(false);
    const [session, setSession] = useState<PortalSession | null>(null);
    const [authReady, setAuthReady] = useState(false);

    const isAdmin = role === "admin";
    const links = isAdmin ? adminLinks : staffLinks;
    const title = isAdmin ? "Owner Dashboard" : "Staff Portal";

    // Session and role protection
    useEffect(() => {
        const syncSession = () => {
            const currentSession = getPortalSession();

            if (!currentSession) {
                setSession(null);
                setAuthReady(true);
                router.replace("/portal-login");
                return;
            }

            if (
                (role === "admin" && currentSession.role !== "Admin") ||
                (role === "staff" && currentSession.role !== "Staff")
            ) {
                setSession(null);
                setAuthReady(true);

                router.replace(
                    currentSession.role === "Admin" ? "/admin" : "/staff"
                );
                return;
            }

            setSession(currentSession);
            setAuthReady(true);
        };

        syncSession();

        return subscribeToPortalAuth(syncSession);
    }, [role, router]);

    const profileName = session?.name || (isAdmin ? "Studio Owner" : "Staff Member");
    const profileEmail = session?.email || "";
    const profileRole = isAdmin ? "Administrator" : "Team Member";
    const profileInitial = profileName.charAt(0).toUpperCase();

    const currentLink =
        links.find((item) => item.href === pathname) ||
        links.find((item) => pathname.startsWith(`${item.href}/`)) ||
        links[0];

    const [currentMonth, setCurrentMonth] = useState("");

    useEffect(() => {
        setCurrentMonth(
            new Intl.DateTimeFormat("en-US", {
                month: "long",
                year: "numeric",
            }).format(new Date())
        );
    }, []);

    const closeMobileMenu = () => setMobileOpen(false);

    const isActive = (href: string) => {
        const basePath = isAdmin ? "/admin" : "/staff";

        return (
            pathname === href ||
            (href !== basePath && pathname.startsWith(`${href}/`))
        );
    };

    const handleLogout = () => {
        closeMobileMenu();
        logoutPortal();
        router.replace("/portal-login");
    };

    // Prevent dashboard content from rendering before authentication is checked.
    if (!authReady || !session || session.role !== (isAdmin ? "Admin" : "Staff")) {
        return (
            <div className="flex min-h-screen items-center justify-center bg-[var(--background)]">
                <div className="text-center">
                    <div className="mx-auto h-10 w-10 animate-spin rounded-full border-2 border-[#C6A56B]/20 border-t-[#C6A56B]" />
                    <p className="mt-4 text-sm text-[var(--muted)]">
                        Verifying workspace access...
                    </p>
                </div>
            </div>
        );
    }

    return (
        <div className="min-h-screen bg-[var(--background)] text-[var(--foreground)]">

            {/* Mobile Sidebar Backdrop */}
            <AnimatePresence>
                {mobileOpen && (
                    <motion.button
                        type="button"
                        aria-label="Close navigation"
                        initial={{ opacity: 0 }}
                        animate={{ opacity: 1 }}
                        exit={{ opacity: 0 }}
                        onClick={closeMobileMenu}
                        className="fixed inset-0 z-40 bg-black/65 backdrop-blur-[2px] lg:hidden"
                    />
                )}
            </AnimatePresence>

            {/* Sidebar */}
            <aside
                className={cn(
                    "fixed inset-y-0 left-0 z-50 flex w-[280px] flex-col border-r border-[var(--border)] bg-[var(--surface)] shadow-2xl shadow-black/10 transition-transform duration-300 ease-out lg:shadow-none",
                    mobileOpen
                        ? "translate-x-0"
                        : "-translate-x-full lg:translate-x-0"
                )}
            >
                {/* Brand */}
                <div className="flex h-[82px] shrink-0 items-center justify-between border-b border-[var(--border)] px-6">
                    <Link
                        href={isAdmin ? "/admin" : "/staff"}
                        onClick={closeMobileMenu}
                        className="group flex items-center gap-3"
                    >
                        <div className="relative flex h-11 w-11 items-center justify-center overflow-hidden rounded-xl bg-[#C6A56B] text-[#111] shadow-lg shadow-[#C6A56B]/15 transition duration-300 group-hover:rotate-6">
                            <Sparkles size={22} strokeWidth={1.8} />
                            <span className="absolute -bottom-3 -right-3 h-8 w-8 rounded-full bg-white/20 blur-sm" />
                        </div>

                        <div>
                            <p className="text-[14px] font-bold tracking-[2.5px]">
                                NAILED IT
                            </p>
                            <p className="mt-1 text-[9px] font-medium tracking-[3px] text-[var(--muted)]">
                                BEAUTY STUDIO
                            </p>
                        </div>
                    </Link>

                    <button
                        type="button"
                        onClick={closeMobileMenu}
                        aria-label="Close menu"
                        className="rounded-lg p-2 text-[var(--muted)] transition hover:bg-[var(--surface-secondary)] hover:text-[var(--foreground)] lg:hidden"
                    >
                        <X size={19} />
                    </button>
                </div>

                {/* Role Card */}
                <div className="px-5 pt-6">
                    <div className="relative overflow-hidden rounded-2xl border border-[#C6A56B]/20 bg-[#C6A56B]/[0.06] p-4">
                        <div className="pointer-events-none absolute -right-5 -top-8 h-24 w-24 rounded-full bg-[#C6A56B]/10 blur-2xl" />

                        <div className="relative flex items-center gap-3">
                            <div className="flex h-10 w-10 items-center justify-center rounded-xl bg-[#C6A56B] text-[#111]">
                                {isAdmin ? (
                                    <ShieldCheck size={20} />
                                ) : (
                                    <UserRound size={20} />
                                )}
                            </div>

                            <div className="min-w-0 flex-1">
                                <p className="text-[10px] font-medium uppercase tracking-[1.5px] text-[var(--muted)]">
                                    Workspace
                                </p>
                                <p className="mt-1 truncate text-sm font-semibold">
                                    {title}
                                </p>
                            </div>

                            <div className="h-2 w-2 rounded-full bg-emerald-500 shadow-[0_0_10px_rgba(16,185,129,0.5)]" />
                        </div>
                    </div>
                </div>

                {/* Navigation */}
                <div className="min-h-0 flex-1 overflow-y-auto px-5 py-6">
                    <div className="mb-4 flex items-center justify-between px-3">
                        <p className="text-[10px] font-bold uppercase tracking-[2px] text-[var(--muted)]">
                            Main Menu
                        </p>
                        <Command size={13} className="text-[var(--muted)]" />
                    </div>

                    <nav className="space-y-1.5">
                        {links.map((item, index) => {
                            const Icon = item.icon;
                            const active = isActive(item.href);

                            return (
                                <motion.div
                                    key={item.href}
                                    initial={{ opacity: 0, x: -8 }}
                                    animate={{ opacity: 1, x: 0 }}
                                    transition={{
                                        delay: index * 0.035,
                                        duration: 0.25,
                                    }}
                                >
                                    <Link
                                        href={item.href}
                                        onClick={closeMobileMenu}
                                        aria-current={active ? "page" : undefined}
                                        className={cn(
                                            "group relative flex items-center gap-3 overflow-hidden rounded-xl px-3.5 py-3 text-[13px] font-medium transition-all duration-200",
                                            active
                                                ? "bg-[#C6A56B]/10 text-[#C6A56B]"
                                                : "text-[var(--muted)] hover:bg-[var(--surface-secondary)] hover:text-[var(--foreground)]"
                                        )}
                                    >
                                        {active && (
                                            <motion.span
                                                layoutId={`dashboard-active-${role}`}
                                                className="absolute bottom-2 left-0 top-2 w-[3px] rounded-r-full bg-[#C6A56B]"
                                                transition={{
                                                    type: "spring",
                                                    stiffness: 380,
                                                    damping: 32,
                                                }}
                                            />
                                        )}

                                        <Icon
                                            size={18}
                                            strokeWidth={active ? 2.2 : 1.8}
                                            className={cn(
                                                "shrink-0 transition-transform duration-200",
                                                active
                                                    ? "text-[#C6A56B]"
                                                    : "group-hover:scale-110"
                                            )}
                                        />

                                        <span className="flex-1">
                                            {item.label}
                                        </span>

                                        {active ? (
                                            <ChevronRight
                                                size={15}
                                                className="text-[#C6A56B]"
                                            />
                                        ) : (
                                            <ArrowUpRight
                                                size={14}
                                                className="text-[var(--muted)] opacity-0 transition group-hover:opacity-60"
                                            />
                                        )}
                                    </Link>
                                </motion.div>
                            );
                        })}
                    </nav>

                    {/* Website shortcut */}
                    <div className="mt-8">
                        <p className="mb-3 px-3 text-[10px] font-bold uppercase tracking-[2px] text-[var(--muted)]">
                            Other
                        </p>

                        <Link
                            href="/"
                            onClick={closeMobileMenu}
                            className="group flex items-center gap-3 rounded-xl px-3.5 py-3 text-[13px] font-medium text-[var(--muted)] transition hover:bg-[var(--surface-secondary)] hover:text-[var(--foreground)]"
                        >
                            <Home size={18} />
                            <span className="flex-1">Visit Website</span>
                            <ArrowUpRight
                                size={14}
                                className="opacity-50 transition group-hover:translate-x-0.5 group-hover:-translate-y-0.5"
                            />
                        </Link>
                    </div>
                </div>

                {/* Profile and Logout */}
                <div className="shrink-0 border-t border-[var(--border)] p-5">
                    <div className="mb-3 flex items-center gap-3 rounded-xl bg-[var(--background)] p-3">
                        <div className="relative flex h-10 w-10 shrink-0 items-center justify-center rounded-full border border-[#C6A56B]/30 bg-[#C6A56B]/10 text-sm font-bold text-[#C6A56B]">
                            {profileInitial}
                            <span className="absolute bottom-0 right-0 h-2.5 w-2.5 rounded-full border-2 border-[var(--surface)] bg-emerald-500" />
                        </div>

                        <div className="min-w-0 flex-1">
                            <p className="truncate text-sm font-semibold">
                                {profileName}
                            </p>
                            <p className="mt-1 truncate text-[10px] text-[var(--muted)]">
                                {profileEmail || profileRole}
                            </p>
                        </div>

                        <Sparkles
                            size={15}
                            className="shrink-0 text-[#C6A56B]"
                        />
                    </div>

                    <button
                        type="button"
                        onClick={handleLogout}
                        className="flex w-full items-center justify-center gap-2 rounded-xl border border-red-500/15 bg-red-500/[0.05] px-4 py-3 text-xs font-semibold text-red-400 transition hover:border-red-500/30 hover:bg-red-500/10"
                    >
                        <LogOut size={16} />
                        Logout
                    </button>

                    <p className="mt-4 text-center text-[9px] tracking-wide text-[var(--muted)]">
                        NAILED IT BEAUTY STUDIO · LOCAL DEMO
                    </p>
                </div>
            </aside>

            {/* Main Content */}
            <div className="min-h-screen lg:pl-[280px]">
                {/* Header */}
                <header className="sticky top-0 z-30 flex h-[76px] items-center justify-between border-b border-[var(--border)] bg-[var(--background)]/85 px-4 backdrop-blur-xl sm:px-6 lg:px-8">
                    <div className="flex min-w-0 items-center gap-3 sm:gap-4">
                        <button
                            type="button"
                            onClick={() => setMobileOpen(true)}
                            aria-label="Open navigation"
                            aria-expanded={mobileOpen}
                            className="flex h-10 w-10 shrink-0 items-center justify-center rounded-xl border border-[var(--border)] text-[var(--foreground)] transition hover:border-[#C6A56B] hover:bg-[#C6A56B]/10 lg:hidden"
                        >
                            <Menu size={19} />
                        </button>

                        <div className="min-w-0">
                            <div className="flex flex-wrap items-center gap-2">
                                <span className="hidden text-xs text-[var(--muted)] sm:inline">
                                    {isAdmin ? "Admin" : "Staff"}
                                </span>

                                <ChevronRight
                                    size={12}
                                    className="hidden text-[var(--muted)] sm:block"
                                />

                                <h1 className="truncate text-sm font-semibold sm:text-base">
                                    {currentLink.label}
                                </h1>
                            </div>

                            <div className="mt-1 flex items-center gap-2">
                                <span className="hidden text-[10px] text-[var(--muted)] sm:inline">
                                    {currentMonth || " "}
                                </span>

                                <span className="hidden h-1 w-1 rounded-full bg-[var(--muted)] sm:block" />

                                <span className="text-[10px] font-medium text-emerald-500">
                                    Workspace Active
                                </span>
                            </div>
                        </div>
                    </div>

                    <div className="flex shrink-0 items-center gap-2 sm:gap-4">
                        <div className="hidden items-center gap-2 rounded-xl border border-[var(--border)] px-3 py-2 xl:flex">
                            <span className="h-2 w-2 rounded-full bg-emerald-500" />
                            <span className="text-[10px] font-medium text-[var(--muted)]">
                                Local Demo Mode
                            </span>
                        </div>

                        <div className="h-7 w-px bg-[var(--border)]" />

                        <ThemeToggle />

                        <div className="hidden h-10 w-10 items-center justify-center rounded-xl bg-[#C6A56B]/10 text-sm font-bold text-[#C6A56B] sm:flex">
                            {profileInitial}
                        </div>
                    </div>
                </header>

                {/* Page Content */}
                <main className="min-w-0 p-4 sm:p-6 lg:p-8 xl:p-9">
                    <AnimatePresence mode="wait">
                        <motion.div
                            key={pathname}
                            initial={{ opacity: 0, y: 8 }}
                            animate={{ opacity: 1, y: 0 }}
                            exit={{ opacity: 0, y: -5 }}
                            transition={{ duration: 0.2 }}
                            className="min-w-0"
                        >
                            {children}
                        </motion.div>
                    </AnimatePresence>
                </main>

                {/* Footer */}
                <footer className="flex flex-col justify-between gap-2 border-t border-[var(--border)] px-4 py-5 text-[10px] text-[var(--muted)] sm:flex-row sm:items-center sm:px-7 lg:px-9">
                    <p>
                        © 2026 NAILED IT BEAUTY STUDIO
                    </p>

                    <p className="flex items-center gap-1.5">
                        <Sparkles size={12} className="text-[#C6A56B]" />
                        Designed for a beautiful experience
                    </p>
                </footer>
            </div>
        </div>
    );
}
