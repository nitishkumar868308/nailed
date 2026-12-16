
"use client";

import { useEffect, useState } from "react";
import Image from "next/image";
import { useRouter } from "next/navigation";
import { motion } from "motion/react";
import {
    ArrowRight,
    Eye,
    EyeOff,
    LockKeyhole,
    Mail,
    ShieldCheck,
    Sparkles,
    CalendarCheck,
    Star,
    Crown,
    Users,
    Copy,
    Check,
    Fingerprint,
} from "lucide-react";
import toast from "react-hot-toast";
import { loginPortal } from "@/lib/portal-auth";
import { getStaffMembers, type StaffMember } from "@/lib/staff";

const ADMIN_EMAIL = "admin@nailedit.demo";
const ADMIN_PASSWORD = "Admin@123";
const STAFF_PASSWORD = "Staff@123";

export default function PortalLoginPage() {
    const router = useRouter();

    const [email, setEmail] = useState("");
    const [password, setPassword] = useState("");
    const [showPassword, setShowPassword] = useState(false);
    const [loading, setLoading] = useState(false);
    const [staffMembers, setStaffMembers] = useState<StaffMember[]>([]);
    const [copied, setCopied] = useState("");

    useEffect(() => {
        setStaffMembers(getStaffMembers().filter(
            (member) => member.status === "Active"
        ));
    }, []);

    const handleLogin = (event: React.FormEvent<HTMLFormElement>) => {
        event.preventDefault();

        if (loading) return;

        setLoading(true);

        try {
            const result = loginPortal(email, password);

            if (!result.success) {
                toast.error(result.message);
                return;
            }

            toast.success(`Welcome back, ${result.session.name}!`);

            router.replace(
                result.session.role === "Admin" ? "/admin" : "/staff"
            );
        } catch (error) {
            console.error("Portal login error:", error);
            toast.error("Login nahi ho paya. Please try again.");
        } finally {
            setLoading(false);
        }
    };

    const fillCredentials = (userEmail: string, userPassword: string) => {
        setEmail(userEmail);
        setPassword(userPassword);
        setShowPassword(false);
        toast.success("Demo credentials filled!");
    };

    const copyCredentials = async (
        userEmail: string,
        userPassword: string,
        id: string
    ) => {
        try {
            await navigator.clipboard.writeText(
                `Email: ${userEmail}\nPassword: ${userPassword}`
            );
            setCopied(id);
            toast.success("Credentials copied!");

            window.setTimeout(() => setCopied(""), 1800);
        } catch {
            toast.error("Unable to copy credentials.");
        }
    };

    return (
        <main
            className="relative flex min-h-screen items-center justify-center overflow-hidden bg-cover bg-center bg-no-repeat px-4 py-8 text-[#F5EFE7] sm:px-6 lg:p-8"
            style={{
                backgroundImage: `
            linear-gradient(rgba(10, 10, 10, 0.72), rgba(10, 10, 10, 0.82)),
            url("https://images.unsplash.com/photo-1610992015732-2449b76344bc?auto=format&fit=crop&w=2000&q=90")
        `,
            }}
        >

            {/* Continuous background atmosphere */}
            <div className="pointer-events-none fixed inset-0 overflow-hidden">
                <motion.div
                    animate={{
                        x: [0, 100, -40, 0],
                        y: [0, -60, 80, 0],
                        scale: [1, 1.25, 0.9, 1],
                    }}
                    transition={{
                        duration: 18,
                        repeat: Infinity,
                        ease: "easeInOut",
                    }}
                    className="absolute -left-40 -top-40 h-[550px] w-[550px] rounded-full bg-[#C6A56B]/10 blur-[130px]"
                />

                <motion.div
                    animate={{
                        x: [0, -90, 50, 0],
                        y: [0, 70, -50, 0],
                        scale: [1, 0.85, 1.2, 1],
                    }}
                    transition={{
                        duration: 22,
                        repeat: Infinity,
                        ease: "easeInOut",
                    }}
                    className="absolute -bottom-48 -right-40 h-[600px] w-[600px] rounded-full bg-[#D9A7A7]/10 blur-[140px]"
                />

                <div className="absolute inset-0 bg-[radial-gradient(rgba(198,165,107,0.12)_1px,transparent_1px)] [background-size:38px_38px] opacity-20" />
            </div>

            <motion.div
                initial={{ opacity: 0, y: 35, scale: 0.97 }}
                animate={{ opacity: 1, y: 0, scale: 1 }}
                transition={{ duration: 0.8, ease: "easeOut" }}
                className="relative grid w-full max-w-[1180px] overflow-hidden rounded-[28px] border border-white/10 bg-[#191919] shadow-[0_30px_120px_rgba(0,0,0,0.65)] lg:grid-cols-[1.05fr_0.95fr]"
            >

                {/* LEFT IMAGE SECTION */}
                <section className="relative hidden min-h-[850px] overflow-hidden lg:block">

                    {/* Animated image */}
                    <motion.div
                        className="absolute inset-0"
                        animate={{ scale: [1, 1.08, 1] }}
                        transition={{
                            duration: 24,
                            repeat: Infinity,
                            ease: "easeInOut",
                        }}
                    >
                        <Image
                            src="https://images.unsplash.com/photo-1604654894610-df63bc536371?auto=format&fit=crop&w=1400&q=90"
                            alt="Luxury nail art and beauty studio"
                            fill
                            priority
                            sizes="(max-width: 1024px) 0px, 55vw"
                            className="object-cover"
                        />
                    </motion.div>

                    <div className="absolute inset-0 bg-gradient-to-t from-[#111111] via-[#111111]/50 to-black/30" />
                    <div className="absolute inset-0 bg-gradient-to-r from-black/35 to-transparent" />

                    {/* Animated golden rings */}
                    <motion.div
                        animate={{ rotate: 360 }}
                        transition={{
                            duration: 55,
                            repeat: Infinity,
                            ease: "linear",
                        }}
                        className="absolute -right-40 top-20 h-[470px] w-[470px] rounded-full border border-[#D9B77C]/30"
                    />

                    <motion.div
                        animate={{ rotate: -360 }}
                        transition={{
                            duration: 38,
                            repeat: Infinity,
                            ease: "linear",
                        }}
                        className="absolute -right-20 top-40 h-[310px] w-[310px] rounded-full border border-white/20"
                    />

                    {/* Floating light particles */}
                    {Array.from({ length: 12 }).map((_, index) => (
                        <motion.div
                            key={index}
                            animate={{
                                y: [0, -35 - (index % 3) * 12, 0],
                                x: [0, (index % 2 === 0 ? 15 : -15), 0],
                                opacity: [0.15, 0.85, 0.15],
                                scale: [0.7, 1.3, 0.7],
                            }}
                            transition={{
                                duration: 3 + (index % 4),
                                delay: index * 0.4,
                                repeat: Infinity,
                                ease: "easeInOut",
                            }}
                            className="absolute h-1.5 w-1.5 rounded-full bg-[#E5C98F] shadow-[0_0_15px_5px_rgba(198,165,107,0.35)]"
                            style={{
                                left: `${8 + (index * 17) % 85}%`,
                                top: `${12 + (index * 23) % 75}%`,
                            }}
                        />
                    ))}

                    {/* Brand */}
                    <motion.div
                        initial={{ opacity: 0, x: -30 }}
                        animate={{ opacity: 1, x: 0 }}
                        transition={{ delay: 0.35, duration: 0.8 }}
                        className="absolute left-10 top-10 z-10 flex items-center gap-3"
                    >
                        <motion.div
                            animate={{
                                boxShadow: [
                                    "0 0 10px rgba(198,165,107,0.1)",
                                    "0 0 30px rgba(198,165,107,0.35)",
                                    "0 0 10px rgba(198,165,107,0.1)",
                                ],
                            }}
                            transition={{ duration: 3, repeat: Infinity }}
                            className="flex h-12 w-12 items-center justify-center rounded-2xl border border-[#C6A56B]/50 bg-black/40 text-xl font-bold text-[#C6A56B] backdrop-blur-xl"
                        >
                            NI
                        </motion.div>

                        <div>
                            <p className="text-sm font-bold tracking-[3px]">
                                NAILED IT
                            </p>
                            <p className="mt-1 text-[9px] tracking-[3px] text-white/65">
                                BEAUTY STUDIO
                            </p>
                        </div>
                    </motion.div>

                    {/* Hero content */}
                    <div className="absolute bottom-12 left-10 right-10 z-10">
                        <motion.div
                            initial={{ opacity: 0, y: 35 }}
                            animate={{ opacity: 1, y: 0 }}
                            transition={{ delay: 0.55, duration: 0.8 }}
                        >
                            <div className="mb-5 flex items-center gap-2">
                                <motion.span
                                    animate={{ width: [36, 65, 36] }}
                                    transition={{
                                        duration: 3,
                                        repeat: Infinity,
                                    }}
                                    className="h-px bg-[#C6A56B]"
                                />

                                <p className="text-[10px] font-semibold uppercase tracking-[4px] text-[#D9B77C]">
                                    The Art of Beauty
                                </p>
                            </div>

                            <h1 className="max-w-lg text-5xl font-semibold leading-[1.13] tracking-tight xl:text-6xl">
                                Every detail.
                                <br />
                                <motion.span
                                    animate={{
                                        color: ["#D6B77D", "#F5DFC0", "#D6B77D"],
                                    }}
                                    transition={{
                                        duration: 4,
                                        repeat: Infinity,
                                    }}
                                    className="font-serif italic"
                                >
                                    Beautifully managed.
                                </motion.span>
                            </h1>

                            <p className="mt-6 max-w-md text-sm leading-7 text-white/65">
                                A dedicated workspace to manage your studio,
                                appointments, customers and team — all in
                                one beautiful place.
                            </p>
                        </motion.div>

                        {/* Floating studio card */}
                        <motion.div
                            animate={{
                                y: [0, -9, 0],
                                borderColor: [
                                    "rgba(255,255,255,0.12)",
                                    "rgba(198,165,107,0.45)",
                                    "rgba(255,255,255,0.12)",
                                ],
                            }}
                            transition={{
                                duration: 5,
                                repeat: Infinity,
                                ease: "easeInOut",
                            }}
                            className="mt-9 flex max-w-[350px] items-center gap-4 rounded-2xl border bg-black/45 p-4 shadow-2xl backdrop-blur-xl"
                        >
                            <div className="flex h-12 w-12 shrink-0 items-center justify-center rounded-xl bg-[#C6A56B]/15 text-[#D9B77C]">
                                <CalendarCheck size={23} />
                            </div>

                            <div className="min-w-0 flex-1">
                                <p className="text-xs font-semibold">
                                    Studio Workspace
                                </p>
                                <p className="mt-1 text-[10px] text-white/50">
                                    Everything in one place
                                </p>
                            </div>

                            <div className="flex gap-0.5 text-[#D9B77C]">
                                <Star size={12} fill="currentColor" />
                                <Star size={12} fill="currentColor" />
                                <Star size={12} fill="currentColor" />
                            </div>
                        </motion.div>
                    </div>

                    <p className="absolute bottom-5 right-8 z-10 text-[9px] tracking-wider text-white/40">
                        NAILED IT BEAUTY STUDIO
                    </p>
                </section>

                {/* RIGHT LOGIN SECTION */}
                <section className="relative flex items-center justify-center px-6 py-12 sm:px-10 lg:px-10 xl:px-14">

                    {/* Mobile brand */}
                    <div className="mb-10 flex w-full items-center gap-3 lg:hidden">
                        <div className="flex h-11 w-11 items-center justify-center rounded-xl bg-[#C6A56B]/10 text-lg font-bold text-[#C6A56B]">
                            NI
                        </div>
                        <div>
                            <p className="text-xs font-bold tracking-[2px]">
                                NAILED IT
                            </p>
                            <p className="mt-1 text-[9px] tracking-[2px] text-white/40">
                                BEAUTY STUDIO
                            </p>
                        </div>
                    </div>

                    <motion.div
                        initial={{ opacity: 0, y: 25 }}
                        animate={{ opacity: 1, y: 0 }}
                        transition={{ delay: 0.3, duration: 0.7 }}
                        className="w-full max-w-[410px]"
                    >
                        {/* Heading */}
                        <div className="mb-7">
                            <motion.div
                                animate={{
                                    rotate: [0, 8, -8, 0],
                                    boxShadow: [
                                        "0 0 10px rgba(198,165,107,0.05)",
                                        "0 0 25px rgba(198,165,107,0.2)",
                                        "0 0 10px rgba(198,165,107,0.05)",
                                    ],
                                }}
                                transition={{ duration: 5, repeat: Infinity }}
                                className="mb-5 flex h-14 w-14 items-center justify-center rounded-2xl border border-[#C6A56B]/25 bg-[#C6A56B]/10 text-[#C6A56B]"
                            >
                                <Fingerprint size={28} strokeWidth={1.5} />
                            </motion.div>

                            <p className="mb-3 text-[10px] font-semibold uppercase tracking-[3px] text-[#C6A56B]">
                                Welcome to your workspace
                            </p>

                            <h2 className="text-3xl font-semibold tracking-tight sm:text-4xl">
                                Welcome back<span className="text-[#C6A56B]">.</span>
                            </h2>

                            <p className="mt-3 text-sm leading-6 text-white/45">
                                Sign in with your email and password to continue.
                            </p>
                        </div>

                        {/* Login form */}
                        <form onSubmit={handleLogin} className="space-y-4">
                            <div>
                                <label
                                    htmlFor="portal-email"
                                    className="mb-2 block text-xs font-medium text-white/65"
                                >
                                    Email Address
                                </label>

                                <div className="group flex items-center gap-3 rounded-xl border border-white/10 bg-black/20 px-4 transition duration-300 focus-within:border-[#C6A56B]/70 focus-within:shadow-[0_0_0_3px_rgba(198,165,107,0.07)]">
                                    <Mail size={18} className="shrink-0 text-[#C6A56B]/70 group-focus-within:text-[#C6A56B]" />

                                    <input
                                        id="portal-email"
                                        type="email"
                                        required
                                        autoComplete="username"
                                        value={email}
                                        onChange={(event) => setEmail(event.target.value)}
                                        placeholder="Enter your email address"
                                        className="h-[52px] w-full bg-transparent text-sm text-white outline-none placeholder:text-white/25"
                                    />
                                </div>
                            </div>

                            <div>
                                <label
                                    htmlFor="portal-password"
                                    className="mb-2 block text-xs font-medium text-white/65"
                                >
                                    Password
                                </label>

                                <div className="group flex items-center gap-3 rounded-xl border border-white/10 bg-black/20 px-4 transition duration-300 focus-within:border-[#C6A56B]/70 focus-within:shadow-[0_0_0_3px_rgba(198,165,107,0.07)]">
                                    <LockKeyhole size={18} className="shrink-0 text-[#C6A56B]/70 group-focus-within:text-[#C6A56B]" />

                                    <input
                                        id="portal-password"
                                        type={showPassword ? "text" : "password"}
                                        required
                                        autoComplete="current-password"
                                        value={password}
                                        onChange={(event) => setPassword(event.target.value)}
                                        placeholder="Enter your password"
                                        className="h-[52px] w-full bg-transparent text-sm text-white outline-none placeholder:text-white/25"
                                    />

                                    <button
                                        type="button"
                                        onClick={() => setShowPassword(!showPassword)}
                                        className="shrink-0 text-white/35 transition hover:text-[#C6A56B]"
                                        aria-label={showPassword ? "Hide password" : "Show password"}
                                    >
                                        {showPassword ? <EyeOff size={18} /> : <Eye size={18} />}
                                    </button>
                                </div>
                            </div>

                            <motion.button
                                type="submit"
                                disabled={loading}
                                whileHover={!loading ? { scale: 1.015 } : undefined}
                                whileTap={!loading ? { scale: 0.98 } : undefined}
                                className="group relative mt-2 flex h-[53px] w-full items-center justify-center gap-3 overflow-hidden rounded-xl bg-[#C6A56B] px-5 text-sm font-bold text-[#111111] shadow-lg shadow-[#C6A56B]/10 transition hover:bg-[#D5B77D] disabled:opacity-60"
                            >
                                <motion.span
                                    animate={{ x: ["-120%", "120%"] }}
                                    transition={{
                                        duration: 3,
                                        repeat: Infinity,
                                        ease: "linear",
                                        repeatDelay: 1,
                                    }}
                                    className="absolute inset-y-0 w-1/3 skew-x-[-20deg] bg-gradient-to-r from-transparent via-white/30 to-transparent"
                                />

                                <span className="relative">
                                    {loading ? "Signing in..." : "Sign In"}
                                </span>

                                {!loading && (
                                    <ArrowRight
                                        size={18}
                                        className="relative transition-transform duration-300 group-hover:translate-x-1"
                                    />
                                )}
                            </motion.button>
                        </form>

                        {/* Demo credentials */}

                        {/* Compact Demo Credentials */}
                        <div className="mt-6">
                            <div className="mb-3 flex items-center justify-between">
                                <div className="flex items-center gap-2">
                                    <Sparkles size={14} className="text-[#C6A56B]" />
                                    <p className="text-xs font-semibold text-white/80">
                                        Demo Login Credentials
                                    </p>
                                </div>

                                <span className="text-[9px] text-emerald-400">
                                    Available
                                </span>
                            </div>

                            {/* Admin */}
                            <motion.div
                                whileHover={{ y: -2 }}
                                className="mb-2 flex items-center justify-between gap-3 rounded-xl border border-[#C6A56B]/25 bg-[#C6A56B]/[0.05] p-3 transition hover:border-[#C6A56B]/50"
                            >
                                <div className="flex min-w-0 items-center gap-3">
                                    <div className="flex h-10 w-10 shrink-0 items-center justify-center rounded-xl bg-[#C6A56B]/15 text-[#D9B77C]">
                                        <Crown size={18} />
                                    </div>

                                    <div className="min-w-0">
                                        <p className="text-xs font-semibold text-[#D9B77C]">
                                            Administrator
                                        </p>
                                        <p className="mt-1 truncate text-[10px] text-white/50">
                                            {ADMIN_EMAIL}
                                        </p>
                                        <p className="mt-1 text-[10px] text-white/40">
                                            Password: {ADMIN_PASSWORD}
                                        </p>
                                    </div>
                                </div>

                                <button
                                    type="button"
                                    onClick={() =>
                                        fillCredentials(ADMIN_EMAIL, ADMIN_PASSWORD)
                                    }
                                    className="shrink-0 rounded-lg bg-[#C6A56B] px-3 py-2 text-[10px] font-bold text-[#111111] transition hover:bg-[#D9B77C]"
                                >
                                    Use Login
                                </button>
                            </motion.div>

                            {/* Single Staff */}
                            {staffMembers.length > 0 ? (
                                <motion.div
                                    whileHover={{ y: -2 }}
                                    className="flex items-center justify-between gap-3 rounded-xl border border-[#D9A7A7]/20 bg-[#D9A7A7]/[0.04] p-3 transition hover:border-[#D9A7A7]/45"
                                >
                                    <div className="flex min-w-0 items-center gap-3">
                                        <div className="flex h-10 w-10 shrink-0 items-center justify-center rounded-xl bg-[#D9A7A7]/10 text-[#D9A7A7]">
                                            <Users size={18} />
                                        </div>

                                        <div className="min-w-0">
                                            <p className="text-xs font-semibold text-[#D9A7A7]">
                                                {staffMembers[0].name}
                                            </p>
                                            <p className="mt-1 truncate text-[10px] text-white/50">
                                                {staffMembers[0].email}
                                            </p>
                                            <p className="mt-1 text-[10px] text-white/40">
                                                Password: {STAFF_PASSWORD}
                                            </p>
                                        </div>
                                    </div>

                                    <button
                                        type="button"
                                        onClick={() =>
                                            fillCredentials(
                                                staffMembers[0].email,
                                                STAFF_PASSWORD
                                            )
                                        }
                                        className="shrink-0 rounded-lg border border-[#D9A7A7]/30 px-3 py-2 text-[10px] font-semibold text-[#D9A7A7] transition hover:bg-[#D9A7A7]/10"
                                    >
                                        Use Login
                                    </button>
                                </motion.div>
                            ) : (
                                <div className="rounded-xl border border-white/10 bg-white/[0.025] p-3">
                                    <p className="text-xs text-white/50">
                                        No active staff account available. Add an active staff member from Admin → Staff Members.
                                    </p>
                                </div>
                            )}
                        </div>


                        <button
                            type="button"
                            onClick={() => router.push("/")}
                            className="mt-6 w-full text-center text-xs text-white/35 transition hover:text-[#C6A56B]"
                        >
                            Back to Website
                        </button>

                        <p className="mt-5 text-center text-[9px] tracking-[1.5px] text-white/20">
                            © 2026 NAILED IT BEAUTY STUDIO
                        </p>
                    </motion.div>
                </section>
            </motion.div>
        </main>
    );
}
