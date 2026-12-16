
"use client";

import Image from "next/image";
import Link from "next/link";
import { motion } from "motion/react";
import {
    ArrowRight,
    ArrowUpRight,
    Clock3,
    Gift,
    Sparkles,
    Star,
    Tag,
} from "lucide-react";

const offers = [
    {
        id: "01",
        label: "WELCOME SPECIAL",
        title: "Your First Visit",
        description:
            "Start your beauty journey with a little extra love. Enjoy a special introductory price on selected nail services.",
        price: "10% OFF",
        detail: "Selected services",
        image:
            "https://images.unsplash.com/photo-1604654894610-df63bc536371?w=1000&q=85",
        featured: true,
    },
    {
        id: "02",
        label: "SELF-CARE COMBO",
        title: "Mani & Pedi Treat",
        description:
            "Make time for yourself with a relaxing manicure and pedicure experience.",
        price: "15% OFF",
        detail: "Selected combo",
        image:
            "https://images.unsplash.com/photo-1519014816548-bf5fe059798b?w=1000&q=85",
        featured: false,
    },
    {
        id: "03",
        label: "GIRLS DAY OUT",
        title: "Beauty Together",
        description:
            "Bring your favourite person and enjoy a special shared beauty experience.",
        price: "SPECIAL DEAL",
        detail: "For two bookings",
        image:
            "https://images.unsplash.com/photo-1632345031435-8727f6897d53?w=1000&q=85",
        featured: false,
    },
];

const packages = [
    {
        name: "The Essential",
        subtitle: "A little everyday luxury",
        price: "₹1,499",
        features: [
            "Signature manicure",
            "Classic nail polish",
            "Nail shaping and care",
            "Finishing treatment",
        ],
    },
    {
        name: "The Indulgence",
        subtitle: "Your complete self-care moment",
        price: "₹2,499",
        popular: true,
        features: [
            "Signature manicure",
            "Luxury pedicure",
            "Gel polish finish",
            "Relaxing care experience",
        ],
    },
    {
        name: "The Glam Edit",
        subtitle: "Made for your special moments",
        price: "₹3,499",
        features: [
            "Premium nail extensions",
            "Custom nail art",
            "Personalised design",
            "Luxury finishing touch",
        ],
    },
];

export default function OffersPage() {
    return (
        <main className="overflow-hidden bg-[var(--background)] text-[var(--foreground)]">
            {/* HERO */}
            <section className="relative flex min-h-[550px] items-center overflow-hidden bg-[#191919]">
                <Image
                    src="https://images.unsplash.com/photo-1604654894610-df63bc536371?w=2000&q=90"
                    alt="Luxury beauty offers"
                    fill
                    priority
                    className="object-cover opacity-45"
                />
                <div className="absolute inset-0 bg-gradient-to-r from-black via-black/80 to-black/35" />
                <div className="relative z-10 mx-auto w-full max-w-7xl px-6 py-28 lg:px-10">
                    <motion.div
                        initial={{ opacity: 0, y: 30 }}
                        animate={{ opacity: 1, y: 0 }}
                        transition={{ duration: 0.8 }}
                        className="max-w-3xl"
                    >
                        <div className="mb-7 flex items-center gap-3 text-xs font-semibold tracking-[0.3em] text-[#C6A56B]">
                            <Gift size={18} />
                            A LITTLE SOMETHING EXTRA
                        </div>
                        <h1 className="font-serif text-5xl leading-tight text-white sm:text-7xl">
                            Beautiful moments.
                            <br />
                            <span className="italic text-[#D9A7A7]">Beautiful offers.</span>
                        </h1>
                        <p className="mt-7 max-w-xl text-base leading-8 text-white/65">
                            Enjoy thoughtfully curated offers and beauty packages designed
                            to make your self-care moments even more special.
                        </p>
                        <Link
                            href="#special-offers"
                            className="mt-9 inline-flex items-center gap-3 bg-[#C6A56B] px-7 py-4 text-sm font-semibold text-black transition hover:bg-[#d8bb87]"
                        >
                            Explore Offers <ArrowRight size={18} />
                        </Link>
                    </motion.div>
                </div>
            </section>

            {/* SPECIAL OFFERS */}
            <section id="special-offers" className="mx-auto max-w-7xl px-6 py-24 lg:px-10">
                <div className="mb-14 text-center">
                    <p className="mb-4 text-xs font-semibold tracking-[0.3em] text-[#C6A56B]">
                        SPECIALLY FOR YOU
                    </p>
                    <h2 className="font-serif text-4xl sm:text-5xl">
                        Something worth celebrating
                    </h2>
                    <p className="mx-auto mt-5 max-w-xl text-sm leading-7 text-[var(--muted)]">
                        A little more beauty, a little more indulgence. Discover our
                        specially curated demo promotions.
                    </p>
                </div>

                <div className="grid gap-7 md:grid-cols-2 lg:grid-cols-3">
                    {offers.map((offer, index) => (
                        <motion.article
                            key={offer.id}
                            initial={{ opacity: 0, y: 30 }}
                            whileInView={{ opacity: 1, y: 0 }}
                            viewport={{ once: true }}
                            transition={{ delay: index * 0.1 }}
                            className="group overflow-hidden border border-[var(--border)] bg-[var(--surface)]"
                        >
                            <div className="relative h-[280px] overflow-hidden">
                                <Image
                                    src={offer.image}
                                    alt={offer.title}
                                    fill
                                    sizes="(max-width: 768px) 100vw, 33vw"
                                    className="object-cover transition duration-700 group-hover:scale-110"
                                />
                                <div className="absolute inset-0 bg-gradient-to-t from-black/65 to-transparent" />
                                <span className="absolute left-5 top-5 bg-[#C6A56B] px-4 py-2 text-[10px] font-bold tracking-[0.18em] text-black">
                                    {offer.label}
                                </span>
                                <div className="absolute bottom-5 right-5 rounded-full border border-white/30 bg-black/40 px-5 py-3 text-xl font-semibold text-white backdrop-blur-md">
                                    {offer.price}
                                </div>
                            </div>

                            <div className="p-7">
                                <p className="text-[10px] tracking-[0.2em] text-[#C6A56B]">
                                    {offer.detail.toUpperCase()}
                                </p>
                                <h3 className="mt-3 font-serif text-3xl">{offer.title}</h3>
                                <p className="mt-4 min-h-[78px] text-sm leading-7 text-[var(--muted)]">
                                    {offer.description}
                                </p>
                                <Link
                                    href="/book-appointment"
                                    className="mt-7 flex items-center justify-between border-t border-[var(--border)] pt-5 text-sm font-semibold transition hover:text-[#C6A56B]"
                                >
                                    Book This Offer <ArrowUpRight size={18} />
                                </Link>
                            </div>
                        </motion.article>
                    ))}
                </div>
            </section>

            {/* PACKAGES */}
            <section className="bg-[var(--surface)] px-6 py-24 lg:px-10">
                <div className="mx-auto max-w-7xl">
                    <div className="mb-14 text-center">
                        <p className="mb-4 text-xs font-semibold tracking-[0.3em] text-[#C6A56B]">
                            CURATED BEAUTY EXPERIENCES
                        </p>
                        <h2 className="font-serif text-4xl sm:text-5xl">
                            Choose your kind of luxury
                        </h2>
                        <p className="mx-auto mt-5 max-w-xl text-sm leading-7 text-[var(--muted)]">
                            Discover demo packages designed around different beauty
                            experiences and occasions.
                        </p>
                    </div>

                    <div className="grid gap-6 lg:grid-cols-3">
                        {packages.map((pkg, index) => (
                            <motion.article
                                key={pkg.name}
                                initial={{ opacity: 0, y: 30 }}
                                whileInView={{ opacity: 1, y: 0 }}
                                viewport={{ once: true }}
                                transition={{ delay: index * 0.1 }}
                                className={`relative border p-8 ${pkg.popular
                                        ? "border-[#C6A56B] bg-[#191919] text-white"
                                        : "border-[var(--border)] bg-[var(--background)]"
                                    }`}
                            >
                                {pkg.popular && (
                                    <span className="absolute right-5 top-5 bg-[#C6A56B] px-3 py-2 text-[9px] font-bold tracking-wider text-black">
                                        MOST POPULAR
                                    </span>
                                )}
                                <Sparkles className="mb-7 text-[#C6A56B]" size={27} />
                                <p className="text-[10px] font-semibold tracking-[0.25em] text-[#C6A56B]">
                                    {pkg.name.toUpperCase()}
                                </p>
                                <h3 className="mt-3 font-serif text-3xl">{pkg.name}</h3>
                                <p className={`mt-2 text-xs ${pkg.popular ? "text-white/55" : "text-[var(--muted)]"}`}>
                                    {pkg.subtitle}
                                </p>
                                <p className="mt-8 font-serif text-4xl text-[#C6A56B]">
                                    {pkg.price}
                                </p>
                                <div className={`my-7 h-px ${pkg.popular ? "bg-white/15" : "bg-[var(--border)]"}`} />
                                <ul className="space-y-4">
                                    {pkg.features.map((feature) => (
                                        <li key={feature} className="flex items-start gap-3 text-sm">
                                            <Star size={15} className="mt-0.5 shrink-0 text-[#C6A56B]" />
                                            <span className={pkg.popular ? "text-white/80" : "text-[var(--muted)]"}>
                                                {feature}
                                            </span>
                                        </li>
                                    ))}
                                </ul>
                                <Link
                                    href="/book-appointment"
                                    className={`mt-9 flex w-full items-center justify-center gap-3 px-5 py-4 text-sm font-semibold transition ${pkg.popular
                                            ? "bg-[#C6A56B] text-black hover:bg-[#d8bb87]"
                                            : "border border-[#C6A56B] text-[#C6A56B] hover:bg-[#C6A56B] hover:text-black"
                                        }`}
                                >
                                    Choose Package <ArrowRight size={17} />
                                </Link>
                            </motion.article>
                        ))}
                    </div>
                </div>
            </section>

            {/* NOTE */}
            <section className="mx-auto max-w-7xl px-6 py-16 lg:px-10">
                <div className="flex flex-col gap-5 border border-[#C6A56B]/30 bg-[#C6A56B]/5 p-7 sm:flex-row sm:items-center">
                    <Tag className="shrink-0 text-[#C6A56B]" size={30} />
                    <div>
                        <h3 className="font-serif text-2xl">A little note about our offers</h3>
                        <p className="mt-2 text-sm leading-7 text-[var(--muted)]">
                            All offers, discounts, packages and prices shown here are
                            illustrative demo content. Actual promotions, eligibility,
                            validity and prices must be confirmed by the salon.
                        </p>
                    </div>
                </div>
            </section>

            {/* CTA */}
            <section className="bg-[#191919] px-6 py-24 text-center">
                <Clock3 className="mx-auto mb-5 text-[#C6A56B]" size={28} />
                <p className="mb-4 text-xs font-semibold tracking-[0.3em] text-[#C6A56B]">
                    YOUR NEXT BEAUTY MOMENT
                </p>
                <h2 className="font-serif text-4xl text-white sm:text-5xl">
                    Treat yourself.
                    <br />
                    <span className="italic text-[#D9A7A7]">You deserve it.</span>
                </h2>
                <Link
                    href="/book-appointment"
                    className="mt-9 inline-flex items-center gap-3 bg-[#C6A56B] px-8 py-4 text-sm font-semibold text-black"
                >
                    Book Your Experience <ArrowRight size={18} />
                </Link>
            </section>
        </main>
    );
}
