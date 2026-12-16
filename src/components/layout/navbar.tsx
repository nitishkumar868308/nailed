"use client";

import Link from "next/link";
import { usePathname, useRouter } from "next/navigation";
import { useEffect, useState } from "react";
import {
    Menu,
    X,
    ArrowUpRight,
    Sparkles,
    ChevronRight,
    ChevronDown,
    LayoutDashboard,
    LogOut,
    UserRound,
} from "lucide-react";
import toast from "react-hot-toast";

import ThemeToggle from "@/components/shared/theme-toggle";
import CustomerAuthModal from "@/components/auth/customer-auth-modal";
import {
    clearCustomerSession,
    CUSTOMER_AUTH_EVENT,
    CustomerUser,
    getCustomerSession,
} from "@/lib/customer-auth";

const links = [
    { label: "Home", href: "/" },
    { label: "About", href: "/about" },
    { label: "Services", href: "/services" },
    { label: "Our Team", href: "/team" },
    { label: "Gallery", href: "/gallery" },
    { label: "Offers", href: "/offers" },
    { label: "Contact", href: "/contact" },
];

export default function Navbar() {
    const pathname = usePathname();
    const router = useRouter();

    const [menuOpen, setMenuOpen] = useState(false);
    const [authOpen, setAuthOpen] = useState(false);
    const [user, setUser] = useState<CustomerUser | null>(null);
    const [profileOpen, setProfileOpen] = useState(false);

    const isActive = (href: string) => {
        if (href === "/") return pathname === "/";
        return pathname === href || pathname.startsWith(`${href}/`);
    };

    useEffect(() => {
        const syncUser = () => setUser(getCustomerSession());

        syncUser();
        window.addEventListener(CUSTOMER_AUTH_EVENT, syncUser);
        window.addEventListener("storage", syncUser);

        return () => {
            window.removeEventListener(CUSTOMER_AUTH_EVENT, syncUser);
            window.removeEventListener("storage", syncUser);
        };
    }, []);

    useEffect(() => {
        const openAuth = () => setAuthOpen(true);

        window.addEventListener("nailed-it-open-auth", openAuth);

        return () => {
            window.removeEventListener("nailed-it-open-auth", openAuth);
        };
    }, []);

    useEffect(() => {
        setMenuOpen(false);
        setProfileOpen(false);
    }, [pathname]);

    useEffect(() => {
        document.body.style.overflow = menuOpen ? "hidden" : "";
        return () => {
            document.body.style.overflow = "";
        };
    }, [menuOpen]);

    const handleLogout = () => {
        clearCustomerSession();
        setProfileOpen(false);
        setMenuOpen(false);
        toast.success("You have been signed out.");
        router.push("/");
    };

    const openLogin = () => {
        setMenuOpen(false);
        setProfileOpen(false);
        setAuthOpen(true);
    };

    const avatar = user?.name
        ?.trim()
        .split(/\s+/)
        .slice(0, 2)
        .map((part) => part[0])
        .join("")
        .toUpperCase() || "U";

    const accountButton = (
        <div className="relative">
            {user ? (
                <>
                    <button
                        type="button"
                        onClick={() => setProfileOpen((previous) => !previous)}
                        aria-expanded={profileOpen}
                        className="flex items-center gap-2 border border-premium px-2 py-1.5 transition hover:border-[var(--gold)] sm:px-3"
                    >
                        {user.image ? (
                            <img
                                src={user.image}
                                alt={user.name}
                                className="h-8 w-8 rounded-full object-cover"
                            />
                        ) : (
                            <span className="flex h-8 w-8 items-center justify-center rounded-full bg-[var(--gold)]/15 text-[11px] font-semibold text-[var(--gold)]">
                                {avatar}
                            </span>
                        )}

                        <span className="hidden max-w-[110px] truncate text-xs font-medium text-[var(--foreground)] xl:block">
                            {user.name.split(" ")[0]}
                        </span>
                        <ChevronDown size={14} className="text-[var(--muted)]" />
                    </button>

                    {profileOpen && (
                        <>
                            <button
                                aria-label="Close account menu"
                                className="fixed inset-0 z-40 cursor-default"
                                onClick={() => setProfileOpen(false)}
                            />
                            <div className="absolute right-0 top-full z-50 mt-3 w-64 overflow-hidden rounded-xl border border-[var(--border)] bg-[var(--surface)] shadow-2xl">
                                <div className="border-b border-[var(--border)] p-4">
                                    <div className="flex items-center gap-3">
                                        {user.image ? (
                                            <img
                                                src={user.image}
                                                alt={user.name}
                                                className="h-10 w-10 rounded-full object-cover"
                                            />
                                        ) : (
                                            <span className="flex h-10 w-10 items-center justify-center rounded-full bg-[var(--gold)]/15 text-sm font-semibold text-[var(--gold)]">
                                                {avatar}
                                            </span>
                                        )}
                                        <div className="min-w-0">
                                            <p className="truncate text-sm font-semibold text-[var(--foreground)]">
                                                {user.name}
                                            </p>
                                            <p className="truncate text-[10px] text-[var(--muted)]">
                                                {user.email}
                                            </p>
                                        </div>
                                    </div>
                                </div>

                                <div className="p-2">
                                    <Link
                                        href="/customer"
                                        onClick={() => setProfileOpen(false)}
                                        className="flex items-center gap-3 rounded-lg px-3 py-3 text-xs text-[var(--foreground)] transition hover:bg-[var(--background)] hover:text-[var(--gold)]"
                                    >
                                        <LayoutDashboard size={16} />
                                        Dashboard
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
                </>
            ) : (
                <button
                    type="button"
                    onClick={openLogin}
                    className="inline-flex h-10 items-center justify-center border border-premium px-4 text-[11px] font-medium tracking-wider text-[var(--foreground)] transition-all duration-300 hover:border-[var(--gold)] hover:text-[var(--gold)]"
                >
                    Sign In
                </button>
            )}
        </div>
    );

    return (
        <header className="sticky top-0 z-50 border-b border-premium bg-[var(--background)]/95 backdrop-blur-2xl">
            <div className="container-premium flex h-[76px] items-center justify-between gap-4 lg:h-[88px]">
                <Link
                    href="/"
                    onClick={() => setMenuOpen(false)}
                    className="group flex shrink-0 items-center gap-3"
                    aria-label="Nailed It Beauty Studio Home"
                >
                    <div className="relative flex h-11 w-11 items-center justify-center border border-[var(--gold)]/70 bg-[var(--gold)]/10 transition-all duration-300 group-hover:bg-[var(--gold)] sm:h-12 sm:w-12">
                        <span className="font-serif text-lg font-semibold tracking-tight text-[var(--gold)] group-hover:text-[#111111]">
                            NI
                        </span>
                        <span className="absolute -right-1 -top-1 text-[var(--gold)]">
                            <Sparkles size={12} fill="currentColor" />
                        </span>
                    </div>
                    <div className="leading-none">
                        <p className="font-serif text-[15px] font-semibold tracking-[2px] text-[var(--foreground)] sm:text-base">
                            NAILED IT
                        </p>
                        <p className="mt-2 text-[8px] font-medium tracking-[3px] text-[var(--gold)] sm:text-[9px]">
                            BEAUTY STUDIO
                        </p>
                    </div>
                </Link>

                <nav className="hidden h-full items-center gap-5 lg:flex xl:gap-7">
                    {links.map((link) => {
                        const active = isActive(link.href);
                        return (
                            <Link
                                key={link.href}
                                href={link.href}
                                aria-current={active ? "page" : undefined}
                                className={`relative flex h-full items-center text-[11px] font-medium tracking-[1px] transition-colors xl:text-xs ${active
                                    ? "text-[var(--gold)]"
                                    : "text-[var(--muted)] hover:text-[var(--gold)]"
                                    }`}
                            >
                                {link.label}
                                <span
                                    className={`absolute bottom-[20px] left-0 h-[2px] bg-[var(--gold)] transition-all ${active ? "w-full" : "w-0"
                                        }`}
                                />
                            </Link>
                        );
                    })}
                </nav>

                <div className="hidden shrink-0 items-center gap-3 lg:flex">
                    <ThemeToggle />
                    {accountButton}
                    <Link
                        href="/book-appointment"
                        className="premium-button inline-flex h-10 items-center justify-center gap-2 px-5 text-[11px] tracking-wider"
                    >
                        Book Now
                        <ArrowUpRight size={15} />
                    </Link>
                </div>

                <div className="flex shrink-0 items-center gap-2 lg:hidden">
                    <ThemeToggle />
                    <button
                        type="button"
                        onClick={() => setMenuOpen((previous) => !previous)}
                        aria-label={menuOpen ? "Close navigation menu" : "Open navigation menu"}
                        aria-expanded={menuOpen}
                        aria-controls="mobile-navigation"
                        className={`flex h-10 w-10 items-center justify-center border transition ${menuOpen
                            ? "border-[var(--gold)] bg-[var(--gold)] text-[#111111]"
                            : "border-premium text-[var(--foreground)] hover:border-[var(--gold)]"
                            }`}
                    >
                        {menuOpen ? <X size={21} /> : <Menu size={21} />}
                    </button>
                </div>
            </div>

            <div
                id="mobile-navigation"
                aria-hidden={!menuOpen}
                className={`absolute left-0 right-0 top-full overflow-hidden border-b border-premium bg-[var(--background)] shadow-2xl transition-all duration-300 lg:hidden ${menuOpen
                    ? "visible max-h-[calc(100dvh-76px)] opacity-100"
                    : "invisible max-h-0 opacity-0"
                    }`}
            >
                <div className="max-h-[calc(100dvh-76px)] overflow-y-auto px-5 pb-7 pt-4 sm:px-8">
                    <div className="mb-4 flex items-center justify-between border-b border-premium pb-4">
                        <div>
                            <p className="text-[10px] font-semibold tracking-[2px] text-[var(--gold)]">
                                EXPLORE OUR STUDIO
                            </p>
                            <p className="mt-1 text-xs text-[var(--muted)]">
                                Beauty begins with you.
                            </p>
                        </div>
                        <Sparkles size={20} className="text-[var(--gold)]" />
                    </div>

                    <nav className="flex flex-col gap-1">
                        {links.map((link, index) => {
                            const active = isActive(link.href);
                            return (
                                <Link
                                    key={link.href}
                                    href={link.href}
                                    onClick={() => setMenuOpen(false)}
                                    className={`group flex items-center justify-between border-b border-premium/70 px-3 py-4 ${active
                                        ? "bg-[var(--gold)]/10 text-[var(--gold)]"
                                        : "text-[var(--foreground)] hover:bg-[var(--gold)]/5"
                                        }`}
                                >
                                    <span className="flex items-center gap-3">
                                        <span className="w-5 text-[9px] text-[var(--muted)]">
                                            0{index + 1}
                                        </span>
                                        <span className="text-sm font-medium tracking-wide">
                                            {link.label}
                                        </span>
                                    </span>
                                    {active ? (
                                        <span className="h-1.5 w-1.5 rounded-full bg-[var(--gold)]" />
                                    ) : (
                                        <ChevronRight size={16} className="text-[var(--muted)]" />
                                    )}
                                </Link>
                            );
                        })}
                    </nav>

                    <div className="mt-6 flex flex-col gap-3">
                        {user ? (
                            <>
                                <div className="flex items-center gap-3 rounded-xl border border-[var(--border)] bg-[var(--surface)] p-3">
                                    {user.image ? (
                                        <img src={user.image} alt={user.name} className="h-10 w-10 rounded-full object-cover" />
                                    ) : (
                                        <span className="flex h-10 w-10 items-center justify-center rounded-full bg-[var(--gold)]/15 text-xs font-semibold text-[var(--gold)]">
                                            {avatar}
                                        </span>
                                    )}
                                    <div className="min-w-0">
                                        <p className="truncate text-sm font-semibold">{user.name}</p>
                                        <p className="truncate text-[10px] text-[var(--muted)]">{user.email}</p>
                                    </div>
                                </div>
                                <Link
                                    href="/customer"
                                    onClick={() => setMenuOpen(false)}
                                    className="flex h-12 items-center justify-center gap-2 border border-premium text-xs font-medium"
                                >
                                    <LayoutDashboard size={16} />
                                    Customer Dashboard
                                </Link>
                                <button
                                    onClick={handleLogout}
                                    className="flex h-12 items-center justify-center gap-2 border border-red-500/30 text-xs font-medium text-red-500"
                                >
                                    <LogOut size={16} />
                                    Logout
                                </button>
                            </>
                        ) : (
                            <button
                                onClick={openLogin}
                                className="flex h-12 items-center justify-center gap-2 border border-premium text-xs font-medium tracking-wider text-[var(--foreground)] hover:border-[var(--gold)] hover:text-[var(--gold)]"
                            >
                                Sign In
                                <ArrowUpRight size={14} />
                            </button>
                        )}

                        <Link
                            href="/book-appointment"
                            onClick={() => setMenuOpen(false)}
                            className="premium-button flex h-12 items-center justify-center gap-2 text-xs tracking-wider"
                        >
                            Book Now
                            <ArrowUpRight size={15} />
                        </Link>
                    </div>

                    <p className="mt-6 text-center text-[9px] tracking-[2px] text-[var(--muted)]">
                        NAILED IT BEAUTY STUDIO
                    </p>
                </div>
            </div>

            <CustomerAuthModal
                open={authOpen}
                onClose={() => setAuthOpen(false)}
            />
        </header>
    );
}