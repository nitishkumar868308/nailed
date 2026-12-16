
"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import {
    Bell,
    Menu,
    Search,
    ChevronDown,
    LayoutDashboard,
    UserRound,
    Settings,
    LogOut,
} from "lucide-react";
import toast from "react-hot-toast";

import ThemeToggle from "@/components/shared/theme-toggle";
import {
    clearCustomerSession,
    CUSTOMER_AUTH_EVENT,
    CustomerUser,
    getCustomerSession,
} from "@/lib/customer-auth";

type Props = {
    onMenuClick: () => void;
};

export default function CustomerHeader({ onMenuClick }: Props) {
    const router = useRouter();
    const [user, setUser] = useState<CustomerUser | null>(null);
    const [dropdownOpen, setDropdownOpen] = useState(false);

    useEffect(() => {
        const syncUser = () => setUser(getCustomerSession());

        syncUser();
        window.addEventListener(CUSTOMER_AUTH_EVENT, syncUser);

        return () => {
            window.removeEventListener(CUSTOMER_AUTH_EVENT, syncUser);
        };
    }, []);

    const handleLogout = () => {
        clearCustomerSession();
        setDropdownOpen(false);
        toast.success("You have been signed out.");
        router.push("/");
    };

    const initials = user?.name
        ?.trim()
        .split(/\s+/)
        .slice(0, 2)
        .map((part) => part[0])
        .join("")
        .toUpperCase() || "U";

    return (
        <header className="sticky top-0 z-30 flex h-[82px] items-center justify-between gap-4 border-b border-premium bg-[var(--background)]/90 px-4 backdrop-blur-xl sm:px-7 lg:px-9">
            <div className="flex min-w-0 items-center gap-3">
                <button
                    type="button"
                    onClick={onMenuClick}
                    aria-label="Open navigation"
                    className="flex h-10 w-10 shrink-0 items-center justify-center border border-premium text-[var(--foreground)] transition-colors hover:border-[var(--gold)] hover:text-[var(--gold)] lg:hidden"
                >
                    <Menu size={20} />
                </button>

                <div className="hidden h-10 w-10 items-center justify-center border border-premium text-[var(--muted)] sm:flex">
                    <Search size={18} />
                </div>

                <div className="min-w-0">
                    <p className="truncate text-sm font-semibold sm:text-base">
                        Customer Dashboard
                    </p>
                    <p className="mt-1 hidden text-[10px] text-[var(--muted)] sm:block">
                        Manage your beauty experience
                    </p>
                </div>
            </div>

            <div className="flex shrink-0 items-center gap-2 sm:gap-4">
                <ThemeToggle />

                <Link
                    href="/customer/notifications"
                    aria-label="Notifications"
                    className="relative flex h-10 w-10 items-center justify-center border border-premium text-[var(--muted)] transition-colors hover:border-[var(--gold)] hover:text-[var(--gold)]"
                >
                    <Bell size={18} />
                    <span className="absolute right-2 top-2 h-1.5 w-1.5 rounded-full bg-[var(--gold)]" />
                </Link>

                <div className="hidden h-8 w-px bg-[var(--border)] sm:block" />

                <div className="relative">
                    <button
                        type="button"
                        onClick={() => setDropdownOpen((previous) => !previous)}
                        aria-expanded={dropdownOpen}
                        className="flex items-center gap-2"
                    >
                        {user?.image ? (
                            <img
                                src={user.image}
                                alt={user.name}
                                className="h-9 w-9 rounded-full border border-[var(--gold)]/40 object-cover"
                            />
                        ) : (
                            <div className="flex h-9 w-9 items-center justify-center rounded-full bg-[var(--gold)]/15 text-xs font-semibold text-[var(--gold)]">
                                {initials}
                            </div>
                        )}

                        <span className="hidden max-w-[130px] truncate text-xs font-medium sm:block">
                            {user?.name || "Customer"}
                        </span>

                        <ChevronDown
                            size={14}
                            className="hidden text-[var(--muted)] sm:block"
                        />
                    </button>

                    {dropdownOpen && (
                        <>
                            <button
                                type="button"
                                aria-label="Close profile menu"
                                className="fixed inset-0 z-40 cursor-default"
                                onClick={() => setDropdownOpen(false)}
                            />

                            <div className="absolute right-0 top-full z-50 mt-3 w-60 overflow-hidden rounded-xl border border-[var(--border)] bg-[var(--surface)] shadow-2xl">
                                <div className="border-b border-[var(--border)] p-4">
                                    <p className="truncate text-sm font-semibold">
                                        {user?.name || "Customer"}
                                    </p>
                                    <p className="mt-1 truncate text-[10px] text-[var(--muted)]">
                                        {user?.email || "Customer Account"}
                                    </p>
                                </div>

                                <div className="p-2">
                                    <Link
                                        href="/customer"
                                        onClick={() => setDropdownOpen(false)}
                                        className="flex items-center gap-3 rounded-lg px-3 py-3 text-xs transition hover:bg-[var(--background)] hover:text-[var(--gold)]"
                                    >
                                        <LayoutDashboard size={16} />
                                        Dashboard
                                    </Link>

                                    <Link
                                        href="/customer/profile"
                                        onClick={() => setDropdownOpen(false)}
                                        className="flex items-center gap-3 rounded-lg px-3 py-3 text-xs transition hover:bg-[var(--background)] hover:text-[var(--gold)]"
                                    >
                                        <UserRound size={16} />
                                        My Profile
                                    </Link>

                                    <Link
                                        href="/customer/settings"
                                        onClick={() => setDropdownOpen(false)}
                                        className="flex items-center gap-3 rounded-lg px-3 py-3 text-xs transition hover:bg-[var(--background)] hover:text-[var(--gold)]"
                                    >
                                        <Settings size={16} />
                                        Account Settings
                                    </Link>

                                    <button
                                        onClick={handleLogout}
                                        className="flex w-full items-center gap-3 rounded-lg px-3 py-3 text-left text-xs text-red-500 transition hover:bg-red-500/10"
                                    >
                                        <LogOut size={16} />
                                        Logout
                                    </button>
                                </div>
                            </div>
                        </>
                    )}
                </div>
            </div>
        </header>
    );
}
