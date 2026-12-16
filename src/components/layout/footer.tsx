
import Link from "next/link";
import {
    Sparkles,
    ArrowUpRight,
    MapPin,
    Phone,
    Mail,
    Clock3,
} from "lucide-react";



const quickLinks = [
    { label: "Home", href: "/" },
    { label: "About Us", href: "/about" },
    { label: "Our Services", href: "/services" },
    { label: "Meet Our Team", href: "/team" },
    { label: "Our Gallery", href: "/gallery" },
    { label: "Special Offers", href: "/offers" },
];

const supportLinks = [
    { label: "Book Appointment", href: "/book-appointment" },
    { label: "Contact Us", href: "/contact" },
    { label: "Frequently Asked Questions", href: "/faq" },
];

const socialLinks = [
    { label: "Instagram", href: "#", icon: "instagram" },
    { label: "Facebook", href: "#", icon: "facebook" },
    { label: "YouTube", href: "#", icon: "youtube" },
];

export default function Footer() {
    return (
        <footer className="relative overflow-hidden border-t border-premium bg-[var(--surface)]">

            {/* Decorative Background */}
            <div className="pointer-events-none absolute -right-32 -top-32 h-80 w-80 rounded-full bg-[var(--gold)]/5 blur-[100px]" />
            <div className="pointer-events-none absolute -bottom-32 -left-32 h-80 w-80 rounded-full bg-[var(--rose)]/5 blur-[100px]" />

            <div className="container-premium relative">

                {/* Main Footer */}
                <div className="grid gap-12 py-16 sm:grid-cols-2 lg:grid-cols-[1.35fr_1fr_1fr_1.2fr] lg:gap-10 lg:py-20">

                    {/* Brand Section */}
                    <div>
                        <Link href="/" className="group mb-6 inline-flex items-center gap-3">
                            <div className="relative flex h-12 w-12 items-center justify-center border border-[var(--gold)]/70 bg-[var(--gold)]/10 transition-all duration-300 group-hover:bg-[var(--gold)]">
                                <span className="font-serif text-lg font-semibold text-[var(--gold)] transition-colors group-hover:text-[#111111]">
                                    NI
                                </span>
                                <Sparkles
                                    size={11}
                                    fill="currentColor"
                                    className="absolute -right-1 -top-1 text-[var(--gold)]"
                                />
                            </div>

                            <div>
                                <p className="font-serif text-base font-semibold tracking-[2px]">
                                    NAILED IT
                                </p>
                                <p className="mt-1 text-[9px] tracking-[3px] text-[var(--gold)]">
                                    BEAUTY STUDIO
                                </p>
                            </div>
                        </Link>

                        <p className="max-w-sm text-sm leading-7 text-[var(--muted)]">
                            Beauty is in the details. Experience a little
                            luxury, exceptional care and beautiful
                            transformations in an atmosphere designed
                            around you.
                        </p>

                        {/* Social Links */}
                        {/* Social Links */}
                        <div className="mt-7 flex items-center gap-3">
                            {socialLinks.map((social) => (
                                <a
                                    key={social.label}
                                    href={social.href}
                                    aria-label={social.label}
                                    target="_blank"
                                    rel="noopener noreferrer"
                                    className="flex h-10 w-10 items-center justify-center border border-premium text-[var(--muted)] transition-all duration-300 hover:border-[var(--gold)] hover:bg-[var(--gold)] hover:text-[#111111]"
                                >
                                    {social.icon === "instagram" && (
                                        <svg viewBox="0 0 24 24" width="18" height="18" fill="none" stroke="currentColor" strokeWidth="1.7" strokeLinecap="round" strokeLinejoin="round">
                                            <rect x="3" y="3" width="18" height="18" rx="5" />
                                            <circle cx="12" cy="12" r="4" />
                                            <circle cx="17.5" cy="6.5" r=".8" fill="currentColor" />
                                        </svg>
                                    )}

                                    {social.icon === "facebook" && (
                                        <svg viewBox="0 0 24 24" width="18" height="18" fill="currentColor">
                                            <path d="M13.5 21v-8h2.7l.4-3.1h-3.1v-2c0-.9.3-1.5 1.6-1.5h1.7V3.6c-.3 0-1.3-.1-2.4-.1-2.4 0-4 1.5-4 4.2v2.2H7.7V13h2.7v8h3.1Z" />
                                        </svg>
                                    )}

                                    {social.icon === "youtube" && (
                                        <svg viewBox="0 0 24 24" width="19" height="19" fill="currentColor">
                                            <path d="M23 7.1a3 3 0 0 0-2.1-2.1C19 4.5 12 4.5 12 4.5s-7 0-8.9.5A3 3 0 0 0 1 7.1 31 31 0 0 0 .5 12a31 31 0 0 0 .5 4.9 3 3 0 0 0 2.1 2.1c1.9.5 8.9.5 8.9.5s7 0 8.9-.5a3 3 0 0 0 2.1-2.1 31 31 0 0 0 .5-4.9 31 31 0 0 0-.5-4.9ZM9.8 15.3V8.7l5.8 3.3-5.8 3.3Z" />
                                        </svg>
                                    )}
                                </a>
                            ))}
                        </div>
                    </div>

                    {/* Quick Links */}
                    <div>
                        <h3 className="mb-7 text-[11px] font-semibold tracking-[2.5px] text-[var(--gold)]">
                            EXPLORE
                        </h3>

                        <ul className="space-y-4">
                            {quickLinks.map((link) => (
                                <li key={link.href}>
                                    <Link
                                        href={link.href}
                                        className="group inline-flex items-center gap-2 text-sm text-[var(--muted)] transition-colors hover:text-[var(--gold)]"
                                    >
                                        <span>{link.label}</span>
                                        <ArrowUpRight
                                            size={13}
                                            className="opacity-0 transition-all group-hover:translate-x-0.5 group-hover:opacity-100"
                                        />
                                    </Link>
                                </li>
                            ))}
                        </ul>
                    </div>

                    {/* Support */}
                    <div>
                        <h3 className="mb-7 text-[11px] font-semibold tracking-[2.5px] text-[var(--gold)]">
                            CUSTOMER CARE
                        </h3>

                        <ul className="space-y-4">
                            {supportLinks.map((link) => (
                                <li key={link.href}>
                                    <Link
                                        href={link.href}
                                        className="group inline-flex items-center gap-2 text-sm text-[var(--muted)] transition-colors hover:text-[var(--gold)]"
                                    >
                                        <span>{link.label}</span>
                                        <ArrowUpRight
                                            size={13}
                                            className="opacity-0 transition-all group-hover:translate-x-0.5 group-hover:opacity-100"
                                        />
                                    </Link>
                                </li>
                            ))}
                        </ul>

                        <Link
                            href="/book-appointment"
                            className="premium-button mt-7 inline-flex items-center gap-2 px-5 py-3 text-[10px] tracking-wider"
                        >
                            BOOK YOUR VISIT
                            <ArrowUpRight size={14} />
                        </Link>
                    </div>

                    {/* Contact Section */}
                    <div>
                        <h3 className="mb-7 text-[11px] font-semibold tracking-[2.5px] text-[var(--gold)]">
                            GET IN TOUCH
                        </h3>

                        <div className="space-y-5">

                            <div className="flex items-start gap-3">
                                <MapPin
                                    size={17}
                                    className="mt-1 shrink-0 text-[var(--gold)]"
                                />
                                <p className="text-sm leading-6 text-[var(--muted)]">
                                    Add your salon address here
                                </p>
                            </div>

                            <div className="flex items-center gap-3">
                                <Phone
                                    size={17}
                                    className="shrink-0 text-[var(--gold)]"
                                />
                                <span className="text-sm text-[var(--muted)]">
                                    Add your phone number
                                </span>
                            </div>

                            <div className="flex items-center gap-3">
                                <Mail
                                    size={17}
                                    className="shrink-0 text-[var(--gold)]"
                                />
                                <span className="break-all text-sm text-[var(--muted)]">
                                    Add your email address
                                </span>
                            </div>

                            <div className="flex items-start gap-3">
                                <Clock3
                                    size={17}
                                    className="mt-1 shrink-0 text-[var(--gold)]"
                                />
                                <p className="text-sm leading-6 text-[var(--muted)]">
                                    Add your studio opening hours
                                </p>
                            </div>

                        </div>
                    </div>
                </div>

                {/* Newsletter Style CTA */}
                <div className="border-y border-premium py-8">
                    <div className="flex flex-col items-start justify-between gap-5 sm:flex-row sm:items-center">
                        <div>
                            <p className="font-serif text-xl text-[var(--foreground)] sm:text-2xl">
                                A little self-care goes a long way.
                            </p>
                            <p className="mt-2 text-xs leading-6 text-[var(--muted)]">
                                Make time for yourself. Your next beauty experience awaits.
                            </p>
                        </div>

                        <Link
                            href="/book-appointment"
                            className="inline-flex shrink-0 items-center gap-2 border border-[var(--gold)] px-5 py-3 text-[10px] font-semibold tracking-[1.5px] text-[var(--gold)] transition-all hover:bg-[var(--gold)] hover:text-[#111111]"
                        >
                            BOOK AN APPOINTMENT
                            <ArrowUpRight size={15} />
                        </Link>
                    </div>
                </div>

                {/* Bottom Footer */}
                <div className="flex flex-col items-center justify-between gap-4 py-6 text-center sm:flex-row sm:text-left">
                    <p className="text-[11px] leading-6 text-[var(--muted)]">
                        © 2026 NAILED IT BEAUTY STUDIO.
                        All rights reserved.
                    </p>

                    <div className="flex flex-wrap items-center justify-center gap-5 text-[11px] text-[var(--muted)]">
                        <Link
                            href="/"
                            className="transition-colors hover:text-[var(--gold)]"
                        >
                            Home
                        </Link>

                        <Link
                            href="/contact"
                            className="transition-colors hover:text-[var(--gold)]"
                        >
                            Contact
                        </Link>

                        <Link
                            href="/faq"
                            className="transition-colors hover:text-[var(--gold)]"
                        >
                            Help & Support
                        </Link>
                    </div>
                </div>

            </div>
        </footer>
    );
}
