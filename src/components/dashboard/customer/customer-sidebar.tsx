
"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import {
    LayoutDashboard,
    CalendarDays,
    Heart,
    UserRound,
    Settings,
    Sparkles,
    LogOut,
    X,
    Bell
} from "lucide-react";

const navigation = [
    { label: "Dashboard", href: "/customer", icon: LayoutDashboard },
    { label: "My Appointments", href: "/customer/appointments", icon: CalendarDays },
    { label: "My Wishlist", href: "/customer/wishlist", icon: Heart },
    { label: "My Profile", href: "/customer/profile", icon: UserRound },
    {
        label: "Notifications",
        href: "/customer/notifications",
        icon: Bell,
    },
    { label: "Settings", href: "/customer/settings", icon: Settings },
];

type Props = {
    open: boolean;
    onClose: () => void;
};

export default function CustomerSidebar({ open, onClose }: Props) {
    const pathname = usePathname();

    return (
        <>
            {open && (
                <button
                    type="button"
                    aria-label="Close sidebar overlay"
                    onClick={onClose}
                    className="fixed inset-0 z-40 bg-black/60 lg:hidden"
                />
            )}

            <aside
                className={`fixed inset-y-0 left-0 z-50 flex w-[270px] flex-col border-r border-premium bg-[var(--surface)] transition-transform duration-300 lg:translate-x-0 ${open ? "translate-x-0" : "-translate-x-full"
                    }`}
            >
                <div className="flex h-[82px] items-center justify-between border-b border-premium px-6">
                    <Link
                        href="/customer"
                        onClick={onClose}
                        className="flex items-center gap-3"
                    >
                        <div className="relative flex h-10 w-10 items-center justify-center border border-[var(--gold)]/70 bg-[var(--gold)]/10">
                            <span className="font-serif text-base font-semibold text-[var(--gold)]">
                                NI
                            </span>
                            <Sparkles
                                size={10}
                                className="absolute -right-1 -top-1 text-[var(--gold)]"
                                fill="currentColor"
                            />
                        </div>

                        <div>
                            <p className="font-serif text-sm font-semibold tracking-[2px]">
                                NAILED IT
                            </p>
                            <p className="mt-1 text-[8px] tracking-[2.5px] text-[var(--gold)]">
                                CUSTOMER PORTAL
                            </p>
                        </div>
                    </Link>

                    <button
                        type="button"
                        onClick={onClose}
                        aria-label="Close sidebar"
                        className="text-[var(--muted)] hover:text-[var(--gold)] lg:hidden"
                    >
                        <X size={20} />
                    </button>
                </div>

                <div className="px-5 pb-3 pt-8">
                    <p className="px-3 text-[9px] font-semibold tracking-[2.5px] text-[var(--muted)]">
                        CUSTOMER MENU
                    </p>
                </div>

                <nav className="flex-1 space-y-1 overflow-y-auto px-4">
                    {navigation.map((item) => {
                        const active = pathname === item.href;
                        const Icon = item.icon;

                        return (
                            <Link
                                key={item.href}
                                href={item.href}
                                onClick={onClose}
                                aria-current={active ? "page" : undefined}
                                className={`group flex items-center gap-3 border px-4 py-3.5 text-sm transition-all duration-200 ${active
                                    ? "border-[var(--gold)]/20 bg-[var(--gold)]/10 font-medium text-[var(--gold)]"
                                    : "border-transparent text-[var(--muted)] hover:border-premium hover:bg-[var(--background)] hover:text-[var(--foreground)]"
                                    }`}
                            >
                                <Icon size={18} strokeWidth={1.8} />
                                <span>{item.label}</span>
                                {active && (
                                    <span className="ml-auto h-1.5 w-1.5 rounded-full bg-[var(--gold)]" />
                                )}
                            </Link>
                        );
                    })}
                </nav>

                <div className="border-t border-premium p-5">
                    <div className="mb-4 flex items-center gap-3">
                        <div className="flex h-10 w-10 items-center justify-center rounded-full bg-[var(--gold)]/15 text-sm font-semibold text-[var(--gold)]">
                            JD
                        </div>
                        <div className="min-w-0">
                            <p className="truncate text-sm font-medium">
                                Jessica Davis
                            </p>
                            <p className="mt-1 text-[10px] text-[var(--muted)]">
                                Valued Customer
                            </p>
                        </div>
                    </div>

                    <Link
                        href="/"
                        className="flex items-center gap-3 px-2 py-2 text-xs text-[var(--muted)] transition-colors hover:text-[var(--gold)]"
                    >
                        <LogOut size={16} />
                        Back to Website
                    </Link>
                </div>
            </aside>
        </>
    );
}
