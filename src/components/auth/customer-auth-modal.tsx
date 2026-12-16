"use client";

import { FormEvent, useState } from "react";
import { createPortal } from "react-dom";
import {
    X,
    Mail,
    LockKeyhole,
    UserRound,
    Phone,
    Eye,
    EyeOff,
    Sparkles,
    ArrowRight,
    CheckCircle2,
} from "lucide-react";
import toast from "react-hot-toast";
import {
    CustomerUser,
    DEMO_CUSTOMER,
    saveCustomerSession,
} from "@/lib/customer-auth";

type Props = {
    open: boolean;
    onClose: () => void;
    initialMode?: "login" | "signup";
};

export default function CustomerAuthModal({
    open,
    onClose,
    initialMode = "login",
}: Props) {
    const [mode, setMode] = useState<"login" | "signup">(initialMode);
    const [showPassword, setShowPassword] = useState(false);
    const [loading, setLoading] = useState(false);

    const [form, setForm] = useState({
        name: "",
        email: "",
        phone: "",
        password: "",
        confirmPassword: "",
    });

    if (!open || typeof document === "undefined") return null;

    const updateField = (key: keyof typeof form, value: string) => {
        setForm((previous) => ({ ...previous, [key]: value }));
    };

    const handleClose = () => {
        setForm({
            name: "",
            email: "",
            phone: "",
            password: "",
            confirmPassword: "",
        });
        setMode("login");
        setShowPassword(false);
        onClose();
    };

    const handleSubmit = (event: FormEvent<HTMLFormElement>) => {
        event.preventDefault();
        setLoading(true);

        try {
            const email = form.email.trim().toLowerCase();

            if (mode === "login") {
                const isDemoAccount =
                    email === DEMO_CUSTOMER.email &&
                    form.password === DEMO_CUSTOMER.password;

                let user: CustomerUser | null = null;

                if (isDemoAccount) {
                    user = {
                        id: DEMO_CUSTOMER.id,
                        name: DEMO_CUSTOMER.name,
                        email: DEMO_CUSTOMER.email,
                        phone: DEMO_CUSTOMER.phone,
                        image: DEMO_CUSTOMER.image,
                    };
                } else {
                    const accounts = JSON.parse(
                        localStorage.getItem("nailed-it-customer-accounts") || "[]"
                    );

                    const account = accounts.find(
                        (item: CustomerUser & { password: string }) =>
                            item.email.toLowerCase() === email &&
                            item.password === form.password
                    );

                    if (account) {
                        user = {
                            id: account.id,
                            name: account.name,
                            email: account.email,
                            phone: account.phone,
                            image: account.image || "",
                        };
                    }
                }

                if (!user) {
                    toast.error("Invalid email or password.");
                    setLoading(false);
                    return;
                }

                saveCustomerSession(user);
                toast.success(`Welcome back, ${user.name.split(" ")[0]}!`);
                handleClose();
                return;
            }

            if (!form.name.trim() || !form.email.trim() || !form.phone.trim()) {
                toast.error("Please fill in all required fields.");
                setLoading(false);
                return;
            }

            if (form.password.length < 8) {
                toast.error("Password must be at least 8 characters.");
                setLoading(false);
                return;
            }

            if (form.password !== form.confirmPassword) {
                toast.error("Passwords do not match.");
                setLoading(false);
                return;
            }

            const accounts = JSON.parse(
                localStorage.getItem("nailed-it-customer-accounts") || "[]"
            );

            if (
                email === DEMO_CUSTOMER.email ||
                accounts.some((item: { email: string }) => item.email.toLowerCase() === email)
            ) {
                toast.error("An account with this email already exists. Please sign in.");
                setLoading(false);
                return;
            }

            const newAccount = {
                id: `customer-${Date.now()}`,
                name: form.name.trim(),
                email,
                phone: form.phone.trim(),
                password: form.password,
                image: "",
            };

            localStorage.setItem(
                "nailed-it-customer-accounts",
                JSON.stringify([...accounts, newAccount])
            );

            const user: CustomerUser = {
                id: newAccount.id,
                name: newAccount.name,
                email: newAccount.email,
                phone: newAccount.phone,
                image: "",
            };

            saveCustomerSession(user);
            toast.success("Your account has been created!");
            handleClose();
        } catch {
            toast.error("Something went wrong. Please try again.");
        } finally {
            setLoading(false);
        }
    };

    const inputClass =
        "w-full rounded-xl border border-[var(--border)] bg-[var(--background)] py-3.5 pl-11 pr-4 text-sm text-[var(--foreground)] outline-none transition placeholder:text-[var(--muted)] focus:border-[#C6A56B]";

    return createPortal(
        <div
            className="fixed inset-0 z-[999999] flex items-center justify-center overflow-y-auto bg-black/75 p-3 backdrop-blur-md sm:p-6"
            onMouseDown={(event) => {
                if (event.target === event.currentTarget) handleClose();
            }}
        >
            <div className="relative my-auto grid w-full max-w-4xl overflow-hidden rounded-2xl border border-[var(--border)] bg-[var(--surface)] shadow-2xl md:grid-cols-[0.85fr_1.15fr]">

                {/* Decorative Panel */}
                <div className="relative hidden min-h-[620px] flex-col justify-between overflow-hidden bg-[#191919] p-9 text-white md:flex">
                    <div className="absolute -right-20 -top-20 h-64 w-64 rounded-full bg-[#C6A56B]/20 blur-[80px]" />
                    <div className="absolute -bottom-20 -left-20 h-64 w-64 rounded-full bg-[#D9A7A7]/15 blur-[80px]" />

                    <div className="relative">
                        <div className="flex h-12 w-12 items-center justify-center border border-[#C6A56B]/60 bg-[#C6A56B]/10 font-serif text-lg text-[#C6A56B]">
                            NI
                        </div>
                        <p className="mt-5 text-xs font-semibold tracking-[3px] text-[#C6A56B]">
                            NAILED IT BEAUTY STUDIO
                        </p>
                    </div>

                    <div className="relative">
                        <Sparkles size={28} className="mb-6 text-[#C6A56B]" />
                        <h2 className="font-serif text-4xl leading-tight">
                            Your beauty journey,
                            <br />
                            <span className="italic text-[#D9A7A7]">your own space.</span>
                        </h2>
                        <p className="mt-5 text-sm leading-7 text-white/60">
                            Keep your favourite treatments close, manage appointments
                            and enjoy a more personal salon experience.
                        </p>
                    </div>

                    <p className="relative text-[9px] tracking-[2px] text-white/40">
                        BEAUTY · CONFIDENCE · YOU
                    </p>
                </div>

                {/* Form Panel */}
                <div className="relative p-5 sm:p-8 md:p-10">
                    <button
                        type="button"
                        onClick={handleClose}
                        aria-label="Close sign in modal"
                        className="absolute right-4 top-4 flex h-9 w-9 items-center justify-center rounded-full border border-[var(--border)] text-[var(--muted)] transition hover:border-[#C6A56B] hover:text-[#C6A56B] sm:right-6 sm:top-6"
                    >
                        <X size={18} />
                    </button>

                    <div className="mb-7 pr-10">
                        <p className="mb-2 text-[10px] font-semibold tracking-[2px] text-[#C6A56B]">
                            {mode === "login" ? "WELCOME BACK" : "JOIN OUR STUDIO"}
                        </p>
                        <h2 className="font-serif text-3xl text-[var(--foreground)] sm:text-4xl">
                            {mode === "login" ? "Sign in" : "Create account"}
                        </h2>
                        <p className="mt-2 text-xs leading-6 text-[var(--muted)]">
                            {mode === "login"
                                ? "Sign in to manage your appointments and saved favourites."
                                : "Create your account and make every beauty moment yours."}
                        </p>
                    </div>

                    <div className="mb-7 grid grid-cols-2 rounded-xl border border-[var(--border)] bg-[var(--background)] p-1">
                        <button
                            type="button"
                            onClick={() => setMode("login")}
                            className={`rounded-lg py-3 text-xs font-semibold transition ${mode === "login"
                                ? "bg-[#C6A56B] text-black shadow"
                                : "text-[var(--muted)] hover:text-[var(--foreground)]"
                                }`}
                        >
                            Sign In
                        </button>
                        <button
                            type="button"
                            onClick={() => setMode("signup")}
                            className={`rounded-lg py-3 text-xs font-semibold transition ${mode === "signup"
                                ? "bg-[#C6A56B] text-black shadow"
                                : "text-[var(--muted)] hover:text-[var(--foreground)]"
                                }`}
                        >
                            Sign Up
                        </button>
                    </div>

                    <form onSubmit={handleSubmit} className="space-y-4">
                        {mode === "signup" && (
                            <>
                                <div className="relative">
                                    <UserRound className="absolute left-4 top-1/2 -translate-y-1/2 text-[var(--muted)]" size={17} />
                                    <input
                                        required
                                        value={form.name}
                                        onChange={(e) => updateField("name", e.target.value)}
                                        placeholder="Full name"
                                        className={inputClass}
                                    />
                                </div>

                                <div className="relative">
                                    <Phone className="absolute left-4 top-1/2 -translate-y-1/2 text-[var(--muted)]" size={17} />
                                    <input
                                        required
                                        value={form.phone}
                                        onChange={(e) => updateField("phone", e.target.value)}
                                        placeholder="Phone number"
                                        type="tel"
                                        className={inputClass}
                                    />
                                </div>
                            </>
                        )}

                        <div className="relative">
                            <Mail className="absolute left-4 top-1/2 -translate-y-1/2 text-[var(--muted)]" size={17} />
                            <input
                                required
                                type="email"
                                value={form.email}
                                onChange={(e) => updateField("email", e.target.value)}
                                placeholder="Email address"
                                className={inputClass}
                            />
                        </div>

                        <div className="relative">
                            <LockKeyhole className="absolute left-4 top-1/2 -translate-y-1/2 text-[var(--muted)]" size={17} />
                            <input
                                required
                                type={showPassword ? "text" : "password"}
                                value={form.password}
                                onChange={(e) => updateField("password", e.target.value)}
                                placeholder="Password"
                                className={`${inputClass} pr-12`}
                            />
                            <button
                                type="button"
                                onClick={() => setShowPassword(!showPassword)}
                                className="absolute right-4 top-1/2 -translate-y-1/2 text-[var(--muted)]"
                            >
                                {showPassword ? <EyeOff size={17} /> : <Eye size={17} />}
                            </button>
                        </div>

                        {mode === "signup" && (
                            <div className="relative">
                                <CheckCircle2 className="absolute left-4 top-1/2 -translate-y-1/2 text-[var(--muted)]" size={17} />
                                <input
                                    required
                                    type="password"
                                    value={form.confirmPassword}
                                    onChange={(e) => updateField("confirmPassword", e.target.value)}
                                    placeholder="Confirm password"
                                    className={inputClass}
                                />
                            </div>
                        )}

                        <button
                            type="submit"
                            disabled={loading}
                            className="flex w-full items-center justify-center gap-3 rounded-xl bg-[#C6A56B] py-4 text-sm font-semibold text-black transition hover:bg-[#d8bb87] disabled:cursor-not-allowed disabled:opacity-60"
                        >
                            {loading
                                ? "Please wait..."
                                : mode === "login"
                                    ? "Sign In to Your Account"
                                    : "Create My Account"}
                            <ArrowRight size={17} />
                        </button>
                    </form>

                    {mode === "login" && (
                        <div className="mt-6 rounded-xl border border-[#C6A56B]/25 bg-[#C6A56B]/5 p-4">
                            <p className="mb-3 text-[10px] font-semibold tracking-[1.5px] text-[#C6A56B]">
                                DEMO CUSTOMER ACCOUNT
                            </p>
                            <div className="space-y-2 text-xs text-[var(--foreground)]">
                                <p>
                                    <span className="text-[var(--muted)]">Email: </span>
                                    jessica.davis@example.com
                                </p>
                                <p>
                                    <span className="text-[var(--muted)]">Password: </span>
                                    Jessica@123
                                </p>
                            </div>
                            <button
                                type="button"
                                onClick={() => {
                                    setForm((previous) => ({
                                        ...previous,
                                        email: DEMO_CUSTOMER.email,
                                        password: DEMO_CUSTOMER.password,
                                    }));
                                }}
                                className="mt-3 text-[10px] font-semibold text-[#C6A56B] underline underline-offset-4"
                            >
                                Use Demo Credentials
                            </button>
                        </div>
                    )}

                    <p className="mt-6 text-center text-[10px] leading-5 text-[var(--muted)]">
                        By continuing, you agree to our studio terms and privacy policy.
                        <br />
                        Local demo authentication only.
                    </p>
                </div>
            </div>
        </div>,
        document.body
    );
}