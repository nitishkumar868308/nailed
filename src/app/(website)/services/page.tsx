"use client";

import { useEffect, useState } from "react";
import Image from "next/image";
import Link from "next/link";
import { motion } from "motion/react";
import {
    ArrowRight,
    ArrowUpRight,
    Check,
    Clock3,
    Sparkles,
    Star,
    Heart,
} from "lucide-react";
import toast from "react-hot-toast";
import {
    getCustomerSession,
    CUSTOMER_AUTH_EVENT,
} from "@/lib/customer-auth";

const services = [
    {
        id: "01",
        category: "NAIL CARE",
        title: "Signature Manicure",
        description:
            "A relaxing nail-care experience with shaping, cuticle care, exfoliation and a flawless finish.",
        price: "From ₹799",
        duration: "45–60 min",
        image:
            "https://images.unsplash.com/photo-1604654894610-df63bc536371?w=1000&q=85",
        tag: "BESTSELLER",
    },
    {
        id: "02",
        category: "NAIL ART",
        title: "Luxury Nail Extensions",
        description:
            "Beautifully sculpted extensions designed around your preferred length, shape and personal style.",
        price: "From ₹1,499",
        duration: "90–120 min",
        image:
            "https://images.unsplash.com/photo-1610992015732-2449b76344bc?w=1000&q=85",
        tag: "POPULAR",
    },
    {
        id: "03",
        category: "NAIL ART",
        title: "Creative Nail Art",
        description:
            "From minimal elegance to statement designs, express your personality through custom nail art.",
        price: "From ₹499",
        duration: "30–60 min",
        image:
            "https://images.unsplash.com/photo-1632345031435-8727f6897d53?w=1000&q=85",
        tag: "CUSTOM DESIGN",
    },
    {
        id: "04",
        category: "HAND & FOOT",
        title: "Luxury Pedicure",
        description:
            "Give your feet the care they deserve with a soothing, refreshing and deeply relaxing treatment.",
        price: "From ₹999",
        duration: "50–70 min",
        image:
            "https://images.unsplash.com/photo-1519014816548-bf5fe059798b?w=1000&q=85",
        tag: "RELAX & REFRESH",
    },
    {
        id: "05",
        category: "NAIL CARE",
        title: "Gel Polish",
        description:
            "A glossy, long-lasting finish with a beautiful selection of shades for every occasion.",
        price: "From ₹699",
        duration: "40–50 min",
        image:
            "https://images.unsplash.com/photo-1604902396830-aca29e19b067?w=1000&q=85",
        tag: "LONG LASTING",
    },
    {
        id: "06",
        category: "BEAUTY",
        title: "Bridal Nail Experience",
        description:
            "A personalised bridal nail experience for your special day, celebrations and unforgettable moments.",
        price: "From ₹2,499",
        duration: "90–150 min",
        image:
            "https://images.unsplash.com/photo-1610992015732-2449b76344bc?w=1000&q=85",
        tag: "SPECIAL OCCASION",
    },
];

type WishlistItem = {
    id: string;
    name: string;
    category: string;
    price: number;
    duration: string;
    description: string;
    rating: number;
    reviews: number;
    tag: string;
    icon: "hand" | "gem" | "flower" | "feet";
    gradient: string;
};

const WISHLIST_KEY = "nailed-it-wishlist";

const wishlistDetails: Record<
    string,
    { category: string; icon: WishlistItem["icon"]; gradient: string; rating: number; reviews: number }
> = {
    "01": {
        category: "Manicure",
        icon: "hand",
        gradient: "from-[#b18d72] to-[#584238]",
        rating: 4.8,
        reviews: 96,
    },
    "02": {
        category: "Nail Extensions",
        icon: "gem",
        gradient: "from-[#9b7771] to-[#473331]",
        rating: 4.9,
        reviews: 128,
    },
    "03": {
        category: "Nail Art",
        icon: "flower",
        gradient: "from-[#a87d8c] to-[#563c4a]",
        rating: 4.9,
        reviews: 84,
    },
    "04": {
        category: "Pedicure",
        icon: "feet",
        gradient: "from-[#9c9273] to-[#4b4935]",
        rating: 4.7,
        reviews: 72,
    },
    "05": {
        category: "Manicure",
        icon: "hand",
        gradient: "from-[#b18d72] to-[#584238]",
        rating: 4.8,
        reviews: 88,
    },
    "06": {
        category: "Nail Art",
        icon: "flower",
        gradient: "from-[#a87d8c] to-[#563c4a]",
        rating: 4.9,
        reviews: 105,
    },
};

const benefits = [
    "Personalised service experience",
    "Premium products and finishes",
    "Attention to every little detail",
    "Comfortable and relaxing ambience",
];

export default function ServicesPage() {
    const [wishlist, setWishlist] = useState<WishlistItem[]>([]);
    const [wishlistReady, setWishlistReady] = useState(false);

    useEffect(() => {
        try {
            const saved = localStorage.getItem(WISHLIST_KEY);
            const parsed = saved ? JSON.parse(saved) : [];

            setWishlist(Array.isArray(parsed) ? parsed : []);
        } catch (error) {
            console.error("Wishlist loading error:", error);
            setWishlist([]);
        } finally {
            setWishlistReady(true);
        }
    }, []);

    useEffect(() => {
        const refreshWishlist = () => {
            try {
                const saved = localStorage.getItem(WISHLIST_KEY);
                const parsed = saved ? JSON.parse(saved) : [];
                setWishlist(Array.isArray(parsed) ? parsed : []);
            } catch {
                setWishlist([]);
            }
        };

        window.addEventListener(CUSTOMER_AUTH_EVENT, refreshWishlist);

        return () => {
            window.removeEventListener(CUSTOMER_AUTH_EVENT, refreshWishlist);
        };
    }, []);

    const toggleWishlist = (service: (typeof services)[number]) => {
        const loggedInUser = getCustomerSession();

        if (!loggedInUser) {
            toast.error("Please sign in to save your favourite services.");

            window.dispatchEvent(new Event("nailed-it-open-auth"));
            return;
        }

        const alreadySaved = wishlist.some(
            (item) => item.id === `WIS-${service.id}`
        );

        let updatedWishlist: WishlistItem[];

        if (alreadySaved) {
            updatedWishlist = wishlist.filter(
                (item) => item.id !== `WIS-${service.id}`
            );

            toast.success("Removed from your wishlist.");
        } else {
            const details = wishlistDetails[service.id];

            const newItem: WishlistItem = {
                id: `WIS-${service.id}`,
                name: service.title,
                category: details.category,
                price: Number(service.price.replace(/[^\d]/g, "")),
                duration: service.duration,
                description: service.description,
                rating: details.rating,
                reviews: details.reviews,
                tag: service.tag,
                icon: details.icon,
                gradient: details.gradient,
            };

            updatedWishlist = [...wishlist, newItem];
            toast.success("Added to your wishlist!");
        }

        setWishlist(updatedWishlist);
        localStorage.setItem(WISHLIST_KEY, JSON.stringify(updatedWishlist));
    };

    return (
        <div className="min-h-screen overflow-hidden bg-[var(--background)] text-[var(--foreground)]">
            {/* HERO */}
            <section className="relative flex min-h-[570px] items-center overflow-hidden">
                <div className="absolute inset-0">
                    <Image
                        src="https://images.unsplash.com/photo-1604654894610-df63bc536371?w=2000&q=90"
                        alt="Luxury nail beauty treatment"
                        fill
                        priority
                        className="object-cover object-center"
                    />
                    <div className="absolute inset-0 bg-gradient-to-r from-black via-black/85 to-black/30" />
                    <div className="absolute inset-0 bg-black/15" />
                </div>

                <div className="relative z-10 mx-auto w-full max-w-7xl px-6 py-28 lg:px-10">
                    <motion.div
                        initial={{ opacity: 0, y: 30 }}
                        animate={{ opacity: 1, y: 0 }}
                        transition={{ duration: 0.8 }}
                        className="max-w-3xl"
                    >
                        <div className="mb-7 flex items-center gap-3 text-xs font-semibold tracking-[0.35em] text-[#C6A56B]">
                            <span className="h-px w-10 bg-[#C6A56B]" />
                            THE ART OF SELF-CARE
                        </div>

                        <h1 className="font-serif text-5xl leading-[1.12] text-white sm:text-6xl lg:text-8xl">
                            Beauty is in
                            <br />
                            every <span className="italic text-[#D9A7A7]">detail.</span>
                        </h1>

                        <p className="mt-7 max-w-xl text-base leading-8 text-white/70 sm:text-lg">
                            Discover thoughtfully curated beauty experiences, premium nail
                            care and personalised treatments designed to make you feel
                            extraordinary.
                        </p>

                        <div className="mt-10 flex flex-wrap gap-4">
                            <Link
                                href="/book-appointment"
                                className="group inline-flex items-center gap-3 bg-[#C6A56B] px-7 py-4 text-sm font-semibold text-black transition hover:bg-[#d8bb87]"
                            >
                                Book Your Experience
                                <ArrowUpRight
                                    size={17}
                                    className="transition group-hover:translate-x-1 group-hover:-translate-y-1"
                                />
                            </Link>

                            <a
                                href="#all-services"
                                className="inline-flex items-center gap-3 border border-white/35 px-7 py-4 text-sm font-medium text-white transition hover:border-[#C6A56B] hover:text-[#C6A56B]"
                            >
                                Explore Services
                                <ArrowRight size={17} />
                            </a>
                        </div>
                    </motion.div>
                </div>

                <div className="absolute bottom-8 right-8 hidden items-center gap-3 text-xs tracking-[0.25em] text-white/60 md:flex">
                    <span className="h-px w-12 bg-[#C6A56B]" />
                    BEAUTY. CONFIDENCE. YOU.
                </div>
            </section>

            {/* INTRO */}
            <section className="mx-auto max-w-7xl px-6 py-24 lg:px-10 lg:py-32">
                <div className="grid gap-12 lg:grid-cols-[1fr_1.1fr] lg:items-end">
                    <motion.div
                        initial={{ opacity: 0, y: 25 }}
                        whileInView={{ opacity: 1, y: 0 }}
                        viewport={{ once: true }}
                        transition={{ duration: 0.7 }}
                    >
                        <p className="mb-5 text-xs font-semibold tracking-[0.3em] text-[#C6A56B]">
                            A LITTLE LUXURY, JUST FOR YOU
                        </p>
                        <h2 className="font-serif text-4xl leading-tight sm:text-5xl lg:text-6xl">
                            Your moment.
                            <br />
                            Your <span className="italic text-[#D9A7A7]">kind of beauty.</span>
                        </h2>
                    </motion.div>

                    <p className="max-w-2xl text-base leading-8 text-[var(--muted)] lg:pb-2">
                        At NAILED IT BEAUTY STUDIO, every appointment is an opportunity
                        to slow down, unwind and enjoy a little time for yourself. Explore
                        our services and find the experience that feels just right.
                    </p>
                </div>
            </section>

            {/* SERVICES */}
            <section
                id="all-services"
                className="bg-[var(--surface)] px-6 py-24 lg:px-10 lg:py-28"
            >
                <div className="mx-auto max-w-7xl">
                    <div className="mb-14 flex flex-col justify-between gap-6 md:flex-row md:items-end">
                        <div>
                            <p className="mb-4 text-xs font-semibold tracking-[0.3em] text-[#C6A56B]">
                                EXPLORE OUR MENU
                            </p>
                            <h2 className="font-serif text-4xl sm:text-5xl">
                                Services made for you
                            </h2>
                        </div>
                        <p className="max-w-md text-sm leading-7 text-[var(--muted)]">
                            Thoughtful treatments, beautiful details and a little extra
                            indulgence. Find your next favourite experience.
                        </p>
                    </div>

                    <div className="grid gap-7 sm:grid-cols-2 lg:grid-cols-3">
                        {services.map((service, index) => (
                            <motion.article
                                key={service.id}
                                initial={{ opacity: 0, y: 35 }}
                                whileInView={{ opacity: 1, y: 0 }}
                                viewport={{ once: true, amount: 0.15 }}
                                transition={{ duration: 0.55, delay: (index % 3) * 0.1 }}
                                className="group overflow-hidden border border-[var(--border)] bg-[var(--background)]"
                            >
                                <div className="relative h-[300px] overflow-hidden">
                                    <Image
                                        src={service.image}
                                        alt={service.title}
                                        fill
                                        sizes="(max-width: 768px) 100vw, (max-width: 1200px) 50vw, 33vw"
                                        className="object-cover transition duration-700 group-hover:scale-110"
                                    />

                                    <div className="absolute inset-0 bg-gradient-to-t from-black/55 via-transparent to-black/10" />

                                    <span className="absolute left-5 top-5 border border-white/30 bg-black/35 px-3 py-2 text-[10px] font-semibold tracking-[0.2em] text-white backdrop-blur-md">
                                        {service.tag}
                                    </span>

                                    <button
                                        type="button"
                                        onClick={() => toggleWishlist(service)}
                                        disabled={!wishlistReady}
                                        aria-label={
                                            wishlist.some((item) => item.id === `WIS-${service.id}`)
                                                ? `Remove ${service.title} from wishlist`
                                                : `Add ${service.title} to wishlist`
                                        }
                                        className={`absolute right-5 top-5 z-10 flex h-11 w-11 items-center justify-center rounded-full border backdrop-blur-md transition duration-300 ${wishlist.some((item) => item.id === `WIS-${service.id}`)
                                            ? "border-[#C6A56B] bg-[#C6A56B] text-black"
                                            : "border-white/40 bg-black/35 text-white hover:border-[#C6A56B] hover:bg-[#C6A56B] hover:text-black"
                                            }`}
                                    >
                                        <Heart
                                            size={19}
                                            fill={
                                                wishlist.some((item) => item.id === `WIS-${service.id}`)
                                                    ? "currentColor"
                                                    : "none"
                                            }
                                        />
                                    </button>

                                    <span className="absolute bottom-5 left-5 font-serif text-4xl text-white/80">
                                        {service.id}
                                    </span>

                                    <div className="absolute bottom-5 right-5 flex h-11 w-11 items-center justify-center rounded-full bg-[#C6A56B] text-black transition duration-300 group-hover:rotate-45">
                                        <ArrowUpRight size={20} />
                                    </div>
                                </div>

                                <div className="p-7">
                                    <p className="mb-3 text-[10px] font-semibold tracking-[0.25em] text-[#C6A56B]">
                                        {service.category}
                                    </p>

                                    <h3 className="font-serif text-2xl">
                                        {service.title}
                                    </h3>

                                    <p className="mt-4 min-h-[76px] text-sm leading-7 text-[var(--muted)]">
                                        {service.description}
                                    </p>

                                    <div className="my-6 h-px bg-[var(--border)]" />

                                    <div className="flex flex-wrap items-center justify-between gap-3">
                                        <div>
                                            <p className="text-xs text-[var(--muted)]">Starting at</p>
                                            <p className="mt-1 text-lg font-semibold text-[#C6A56B]">
                                                {service.price}
                                            </p>
                                        </div>

                                        <div className="flex items-center gap-2 text-xs text-[var(--muted)]">
                                            <Clock3 size={14} />
                                            {service.duration}
                                        </div>
                                    </div>

                                    <Link
                                        href="/book-appointment"
                                        className="mt-7 flex w-full items-center justify-between border border-[var(--border)] px-5 py-4 text-sm font-semibold transition hover:border-[#C6A56B] hover:bg-[#C6A56B] hover:text-black"
                                    >
                                        Book This Service
                                        <ArrowRight size={17} />
                                    </Link>
                                </div>
                            </motion.article>
                        ))}
                    </div>

                    <p className="mt-10 text-center text-xs leading-6 text-[var(--muted)]">
                        Prices shown are illustrative starting prices for this demo
                        website. Final pricing may vary by design and treatment.
                    </p>
                </div>
            </section>

            {/* EXPERIENCE */}
            <section className="relative overflow-hidden px-6 py-24 lg:px-10 lg:py-32">
                <div className="absolute -right-32 -top-32 h-96 w-96 rounded-full bg-[#C6A56B]/10 blur-[100px]" />

                <div className="relative mx-auto grid max-w-7xl gap-14 lg:grid-cols-2 lg:items-center">
                    <motion.div
                        initial={{ opacity: 0, x: -35 }}
                        whileInView={{ opacity: 1, x: 0 }}
                        viewport={{ once: true }}
                        transition={{ duration: 0.7 }}
                        className="relative min-h-[470px] overflow-hidden"
                    >
                        <Image
                            src="https://images.unsplash.com/photo-1610992015732-2449b76344bc?w=1200&q=90"
                            alt="Premium nail art experience"
                            fill
                            className="object-cover"
                        />

                        <div className="absolute bottom-6 left-6 border border-white/25 bg-black/55 p-6 backdrop-blur-lg">
                            <Sparkles className="mb-3 text-[#C6A56B]" size={24} />
                            <p className="font-serif text-2xl text-white">
                                The details matter.
                            </p>
                            <p className="mt-2 text-xs tracking-wider text-white/60">
                                YOUR BEAUTY, OUR PASSION
                            </p>
                        </div>
                    </motion.div>

                    <motion.div
                        initial={{ opacity: 0, x: 35 }}
                        whileInView={{ opacity: 1, x: 0 }}
                        viewport={{ once: true }}
                        transition={{ duration: 0.7 }}
                    >
                        <p className="mb-5 text-xs font-semibold tracking-[0.3em] text-[#C6A56B]">
                            THE NAILED IT EXPERIENCE
                        </p>

                        <h2 className="font-serif text-4xl leading-tight sm:text-5xl">
                            More than a service.
                            <br />
                            It’s <span className="italic text-[#D9A7A7]">self-care.</span>
                        </h2>

                        <p className="mt-7 text-sm leading-8 text-[var(--muted)]">
                            We believe beauty appointments should feel as good as they look.
                            Our focus is on thoughtful details, personalised attention and
                            creating an experience worth coming back for.
                        </p>

                        <div className="mt-9 space-y-5">
                            {benefits.map((benefit) => (
                                <div key={benefit} className="flex items-center gap-4">
                                    <span className="flex h-7 w-7 shrink-0 items-center justify-center rounded-full border border-[#C6A56B]/50 text-[#C6A56B]">
                                        <Check size={14} />
                                    </span>
                                    <span className="text-sm text-[var(--foreground)]">
                                        {benefit}
                                    </span>
                                </div>
                            ))}
                        </div>

                        <div className="mt-10 flex items-center gap-3 text-[#C6A56B]">
                            <div className="flex gap-1">
                                {Array.from({ length: 5 }).map((_, index) => (
                                    <Star key={index} size={15} fill="currentColor" />
                                ))}
                            </div>
                            <span className="text-xs tracking-wider">
                                A BEAUTIFUL EXPERIENCE, EVERY TIME
                            </span>
                        </div>
                    </motion.div>
                </div>
            </section>

            {/* CTA */}
            <section className="relative overflow-hidden bg-[#191919] px-6 py-24 text-center lg:py-28">
                <div className="absolute left-1/2 top-0 h-64 w-64 -translate-x-1/2 rounded-full bg-[#C6A56B]/10 blur-[90px]" />

                <motion.div
                    initial={{ opacity: 0, y: 25 }}
                    whileInView={{ opacity: 1, y: 0 }}
                    viewport={{ once: true }}
                    transition={{ duration: 0.7 }}
                    className="relative mx-auto max-w-3xl"
                >
                    <Sparkles className="mx-auto mb-6 text-[#C6A56B]" size={30} />

                    <p className="mb-5 text-xs font-semibold tracking-[0.3em] text-[#C6A56B]">
                        YOUR NEXT BEAUTY MOMENT
                    </p>

                    <h2 className="font-serif text-4xl leading-tight text-white sm:text-6xl">
                        Ready to feel
                        <br />
                        <span className="italic text-[#D9A7A7]">NAILED IT?</span>
                    </h2>

                    <p className="mx-auto mt-6 max-w-xl text-sm leading-7 text-white/60">
                        Make a little time for yourself. Choose your favourite service
                        and let us take care of the details.
                    </p>

                    <Link
                        href="/book-appointment"
                        className="group mt-9 inline-flex items-center gap-4 bg-[#C6A56B] px-8 py-4 text-sm font-semibold text-black transition hover:bg-[#d8bb87]"
                    >
                        Book Your Appointment
                        <ArrowUpRight
                            size={18}
                            className="transition group-hover:translate-x-1 group-hover:-translate-y-1"
                        />
                    </Link>
                </motion.div>
            </section>
        </div>
    );
}
