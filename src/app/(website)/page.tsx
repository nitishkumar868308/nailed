
"use client";

import Image from "next/image";
import Link from "next/link";
import { motion } from "motion/react";
import {
    ArrowDown,
    ArrowRight,
    ArrowUpRight,
    Sparkles,
    Star,
    Heart,
    Play,
    Flower2,
} from "lucide-react";

const services = [
    {
        number: "01",
        title: "Luxury Nail Extensions",
        description: "Beautifully sculpted nails, designed around your personality.",
        image:
            "https://images.unsplash.com/photo-1604654894610-df63bc536371?w=900&q=85",
        href: "/services",
    },
    {
        number: "02",
        title: "Signature Manicure",
        description: "A little luxury, a little care, and a lot of confidence.",
        image:
            "https://images.unsplash.com/photo-1610992015732-2449b76344bc?w=900&q=85",
        href: "/services",
    },
    {
        number: "03",
        title: "Creative Nail Art",
        description: "Artistic details that make every set uniquely yours.",
        image:
            "https://images.unsplash.com/photo-1632345031435-8727f6897d53?w=900&q=85",
        href: "/services",
    },
];

const reveal = {
    hidden: { opacity: 0, y: 45 },
    visible: {
        opacity: 1,
        y: 0,
        transition: { duration: 0.8, ease: "easeOut" as const },
    },
};

export default function HomePage() {
    return (
        <div className="overflow-hidden">
            {/* HERO SECTION */}
            <section className="hero-section relative flex min-h-[780px] items-center overflow-hidden sm:min-h-[850px] lg:min-h-[calc(100vh-82px)]">
                {/* Background video */}
                <video
                    className="hero-video"
                    autoPlay
                    muted
                    loop
                    playsInline
                    preload="metadata"
                    poster="https://images.unsplash.com/photo-1604654894610-df63bc536371?w=1800&q=90"
                >
                    <source src="/videos/beauty-hero.mp4" type="video/mp4" />
                </video>

                <div className="hero-overlay absolute inset-0" />

                {/* Animated decorative elements */}
                <div className="hero-particles" aria-hidden="true">
                    {Array.from({ length: 18 }).map((_, i) => (
                        <span
                            key={i}
                            className={`hero-particle particle-${(i % 6) + 1}`}
                            style={{
                                left: `${(i * 17 + 7) % 100}%`,
                                top: `${(i * 23 + 9) % 100}%`,
                                animationDelay: `${(i % 7) * -1.2}s`,
                            }}
                        />
                    ))}
                </div>

                <div className="hero-floating hero-floating-one">
                    <Sparkles size={34} strokeWidth={1} />
                </div>
                <div className="hero-floating hero-floating-two">
                    <Flower2 size={55} strokeWidth={0.8} />
                </div>
                <div className="hero-floating hero-floating-three">
                    <Star size={25} strokeWidth={1} />
                </div>
                <div className="hero-floating hero-floating-four">
                    <Heart size={31} strokeWidth={1} />
                </div>

                {/* Floating glass card */}
                <motion.div
                    initial={{ opacity: 0, x: 60, rotate: 8 }}
                    animate={{ opacity: 1, x: 0, rotate: 5 }}
                    transition={{ delay: 1, duration: 1 }}
                    className="hero-glass-card absolute right-[8%] top-[24%] hidden xl:block"
                >
                    <div className="flex items-center gap-3">
                        <div className="flex h-11 w-11 items-center justify-center rounded-full bg-[#C6A56B]/20 text-[#E6C98F]">
                            <Sparkles size={21} />
                        </div>
                        <div>
                            <p className="text-[10px] uppercase tracking-[2px] text-white/50">
                                The beauty experience
                            </p>
                            <p className="mt-1 text-sm tracking-wide text-white">
                                Made just for you
                            </p>
                        </div>
                    </div>
                    <div className="mt-5 flex gap-1 text-[#D9A7A7]">
                        {Array.from({ length: 5 }).map((_, i) => (
                            <Star key={i} size={12} fill="currentColor" />
                        ))}
                    </div>
                    <p className="mt-2 text-[11px] tracking-wider text-white/60">
                        BEAUTY IN EVERY DETAIL
                    </p>
                </motion.div>

                <div className="container-premium relative z-10 pb-20 pt-24">
                    <motion.div
                        initial="hidden"
                        animate="visible"
                        variants={reveal}
                        className="max-w-4xl"
                    >
                        <div className="mb-7 flex items-center gap-3">
                            <span className="h-px w-12 bg-[#C6A56B]" />
                            <span className="text-[10px] font-semibold uppercase tracking-[4px] text-[#E3C58D] sm:text-xs">
                                The Art Of Beautiful Nails
                            </span>
                        </div>

                        <h1 className="hero-heading max-w-4xl text-5xl font-light leading-[1.08] text-white sm:text-7xl lg:text-[100px]">
                            Beauty is
                            <br />
                            <span className="hero-heading-accent italic">
                                in your
                            </span>{" "}
                            details.
                        </h1>

                        <p className="mt-8 max-w-lg text-sm leading-8 tracking-wide text-white/70 sm:text-base">
                            Discover a world of refined beauty, creative nail artistry
                            and luxurious self-care. Because you deserve to feel
                            extraordinary.
                        </p>

                        <div className="mt-10 flex flex-wrap items-center gap-4">
                            <Link
                                href="/book-appointment"
                                className="premium-button group min-h-14"
                            >
                                Book Your Experience
                                <ArrowUpRight
                                    size={17}
                                    className="transition-transform group-hover:translate-x-1 group-hover:-translate-y-1"
                                />
                            </Link>

                            <Link
                                href="/services"
                                className="hero-secondary-button group"
                            >
                                Explore Services
                                <ArrowRight
                                    size={16}
                                    className="transition-transform group-hover:translate-x-2"
                                />
                            </Link>
                        </div>
                    </motion.div>
                </div>

                {/* Bottom hero details */}
                <div className="absolute bottom-9 left-0 right-0 z-10">
                    <div className="container-premium flex items-end justify-between">
                        <div className="hidden sm:block">
                            <p className="text-[9px] uppercase tracking-[3px] text-white/40">
                                Your beauty destination
                            </p>
                            <p className="mt-2 text-xs tracking-widest text-white/80">
                                LUXURY · ARTISTRY · SELF CARE
                            </p>
                        </div>

                        <a
                            href="#experience"
                            className="group flex items-center gap-3 text-[10px] uppercase tracking-[3px] text-white/70"
                        >
                            Discover More
                            <span className="flex h-9 w-9 items-center justify-center rounded-full border border-white/30 transition group-hover:border-[#C6A56B] group-hover:text-[#C6A56B]">
                                <ArrowDown size={15} />
                            </span>
                        </a>
                    </div>
                </div>
            </section>

            {/* MARQUEE */}
            <section className="marquee-section overflow-hidden border-y border-[var(--border)] py-6">
                <div className="marquee-track">
                    {Array.from({ length: 4 }).map((_, i) => (
                        <div key={i} className="marquee-content">
                            <span>BEAUTY</span>
                            <Sparkles size={17} />
                            <span>CONFIDENCE</span>
                            <Sparkles size={17} />
                            <span>SELF LOVE</span>
                            <Sparkles size={17} />
                            <span>NAIL ARTISTRY</span>
                            <Sparkles size={17} />
                        </div>
                    ))}
                </div>
            </section>

            {/* INTRODUCTION */}
            <section
                id="experience"
                className="relative py-24 sm:py-32"
            >
                <div className="container-premium grid items-center gap-14 lg:grid-cols-2 lg:gap-24">
                    <motion.div
                        initial="hidden"
                        whileInView="visible"
                        viewport={{ once: true, amount: 0.2 }}
                        variants={reveal}
                        className="relative"
                    >
                        <div className="relative aspect-[4/5] overflow-hidden">
                            <Image
                                src="https://images.unsplash.com/photo-1610992015732-2449b76344bc?w=1000&q=90"
                                alt="Luxury beauty and nail care experience"
                                fill
                                priority
                                className="object-cover transition-transform duration-1000 hover:scale-105"
                                sizes="(max-width: 768px) 100vw, 50vw"
                            />
                        </div>

                        <div className="intro-floating-card">
                            <Sparkles size={25} />
                            <p className="mt-3 text-xs uppercase tracking-[2px]">
                                A moment
                            </p>
                            <p className="mt-1 font-serif text-xl italic">
                                Just for you.
                            </p>
                        </div>
                    </motion.div>

                    <motion.div
                        initial="hidden"
                        whileInView="visible"
                        viewport={{ once: true, amount: 0.2 }}
                        variants={reveal}
                    >
                        <p className="section-eyebrow">Welcome to our studio</p>

                        <h2 className="section-heading mt-6">
                            More than beauty.
                            <br />
                            <span className="italic text-[#C6A56B]">
                                It&apos;s a feeling.
                            </span>
                        </h2>

                        <p className="mt-7 text-sm leading-8 text-[var(--muted)]">
                            At NAILED IT BEAUTY STUDIO, we believe that beauty
                            lives in the little details. Every colour, every
                            stroke and every carefully crafted detail is an
                            opportunity to express who you are.
                        </p>

                        <p className="mt-5 text-sm leading-8 text-[var(--muted)]">
                            Step into a space where creativity meets comfort,
                            where self-care becomes a ritual and where your
                            individuality is always celebrated.
                        </p>

                        <Link
                            href="/about"
                            className="gold-text-link mt-9 inline-flex items-center gap-3"
                        >
                            Discover Our Story <ArrowUpRight size={17} />
                        </Link>
                    </motion.div>
                </div>
            </section>

            {/* SERVICES */}
            <section className="services-section py-24 sm:py-32">
                <div className="container-premium">
                    <motion.div
                        initial="hidden"
                        whileInView="visible"
                        viewport={{ once: true }}
                        variants={reveal}
                        className="mb-14 flex flex-col justify-between gap-6 md:flex-row md:items-end"
                    >
                        <div>
                            <p className="section-eyebrow">Curated for you</p>
                            <h2 className="section-heading mt-5">
                                Our signature
                                <br />
                                <span className="italic text-[#C6A56B]">experiences.</span>
                            </h2>
                        </div>

                        <Link
                            href="/services"
                            className="gold-text-link inline-flex items-center gap-3"
                        >
                            View All Services <ArrowUpRight size={17} />
                        </Link>
                    </motion.div>

                    <div className="grid gap-7 md:grid-cols-3">
                        {services.map((service, index) => (
                            <motion.div
                                key={service.number}
                                initial={{ opacity: 0, y: 55 }}
                                whileInView={{ opacity: 1, y: 0 }}
                                viewport={{ once: true, amount: 0.15 }}
                                transition={{ duration: 0.7, delay: index * 0.15 }}
                                className="service-card group"
                            >
                                <Link href={service.href}>
                                    <div className="relative aspect-[4/5] overflow-hidden">
                                        <Image
                                            src={service.image}
                                            alt={service.title}
                                            fill
                                            className="object-cover transition duration-1000 group-hover:scale-110"
                                            sizes="(max-width: 768px) 100vw, 33vw"
                                        />
                                        <div className="absolute inset-0 bg-gradient-to-t from-black/70 via-transparent to-transparent" />
                                        <span className="absolute right-5 top-5 flex h-10 w-10 items-center justify-center rounded-full border border-white/40 text-xs text-white transition group-hover:border-[#C6A56B] group-hover:bg-[#C6A56B] group-hover:text-black">
                                            {service.number}
                                        </span>
                                        <span className="absolute bottom-6 right-6 flex h-11 w-11 items-center justify-center rounded-full border border-white/50 text-white transition group-hover:border-[#C6A56B] group-hover:bg-[#C6A56B] group-hover:text-black">
                                            <ArrowUpRight size={18} />
                                        </span>
                                    </div>

                                    <div className="pt-6">
                                        <h3 className="font-serif text-2xl">
                                            {service.title}
                                        </h3>
                                        <p className="mt-3 text-xs leading-6 text-[var(--muted)]">
                                            {service.description}
                                        </p>
                                    </div>
                                </Link>
                            </motion.div>
                        ))}
                    </div>
                </div>
            </section>

            {/* EXPERIENCE BANNER */}
            <section className="experience-banner relative flex min-h-[540px] items-center overflow-hidden">
                <Image
                    src="https://images.unsplash.com/photo-1604654894610-df63bc536371?w=1800&q=90"
                    alt="Beautiful nail art experience"
                    fill
                    className="object-cover"
                    sizes="100vw"
                />
                <div className="absolute inset-0 bg-black/65" />

                <div className="container-premium relative z-10 py-24 text-center">
                    <motion.div
                        initial="hidden"
                        whileInView="visible"
                        viewport={{ once: true }}
                        variants={reveal}
                    >
                        <Sparkles className="mx-auto mb-7 text-[#C6A56B]" size={30} />

                        <p className="section-eyebrow text-[#E3C58D]">
                            Your time. Your moment.
                        </p>

                        <h2 className="mx-auto mt-7 max-w-4xl font-serif text-4xl font-light leading-tight text-white sm:text-6xl lg:text-7xl">
                            You deserve a little
                            <span className="block italic text-[#D9A7A7]">
                                extra beautiful.
                            </span>
                        </h2>

                        <p className="mx-auto mt-7 max-w-lg text-sm leading-7 text-white/65">
                            Take a pause, indulge in self-care and leave the
                            everyday behind. Your next beauty moment awaits.
                        </p>

                        <Link
                            href="/book-appointment"
                            className="premium-button mt-10 inline-flex"
                        >
                            Reserve Your Moment <ArrowUpRight size={17} />
                        </Link>
                    </motion.div>
                </div>
            </section>

            {/* WHY CHOOSE US */}
            <section className="py-24 sm:py-32">
                <div className="container-premium">
                    <div className="mx-auto mb-16 max-w-2xl text-center">
                        <p className="section-eyebrow">The difference</p>
                        <h2 className="section-heading mt-5">
                            Beauty with
                            <span className="italic text-[#C6A56B]"> intention.</span>
                        </h2>
                    </div>

                    <div className="grid gap-10 sm:grid-cols-2 lg:grid-cols-4">
                        {[
                            {
                                icon: <Sparkles size={25} />,
                                title: "Thoughtful Details",
                                text: "Every detail matters. We make every experience feel special.",
                            },
                            {
                                icon: <Heart size={25} />,
                                title: "Personal Care",
                                text: "A welcoming experience that celebrates your individuality.",
                            },
                            {
                                icon: <Star size={25} />,
                                title: "Creative Artistry",
                                text: "Beautiful designs inspired by your style and personality.",
                            },
                            {
                                icon: <Flower2 size={25} />,
                                title: "Time for You",
                                text: "A moment to relax, refresh and enjoy being yourself.",
                            },
                        ].map((item, index) => (
                            <motion.div
                                key={item.title}
                                initial={{ opacity: 0, y: 35 }}
                                whileInView={{ opacity: 1, y: 0 }}
                                viewport={{ once: true }}
                                transition={{ delay: index * 0.12, duration: 0.6 }}
                                className="why-card text-center"
                            >
                                <div className="mx-auto flex h-16 w-16 items-center justify-center rounded-full border border-[#C6A56B]/40 text-[#C6A56B] transition duration-500 hover:rotate-12 hover:bg-[#C6A56B] hover:text-black">
                                    {item.icon}
                                </div>
                                <h3 className="mt-6 font-serif text-xl">{item.title}</h3>
                                <p className="mx-auto mt-3 max-w-xs text-xs leading-7 text-[var(--muted)]">
                                    {item.text}
                                </p>
                            </motion.div>
                        ))}
                    </div>
                </div>
            </section>

            {/* FINAL CTA */}
            <section className="final-cta relative overflow-hidden py-24 sm:py-32">
                <div className="cta-decoration cta-decoration-one" />
                <div className="cta-decoration cta-decoration-two" />

                <div className="container-premium relative z-10 text-center">
                    <p className="section-eyebrow">Your next chapter of beauty</p>

                    <h2 className="mx-auto mt-6 max-w-3xl font-serif text-4xl font-light leading-tight sm:text-6xl">
                        Ready to feel
                        <span className="block italic text-[#C6A56B]">
                            absolutely beautiful?
                        </span>
                    </h2>

                    <p className="mx-auto mt-6 max-w-lg text-sm leading-7 text-[var(--muted)]">
                        Make time for yourself. Discover your signature look
                        at NAILED IT BEAUTY STUDIO.
                    </p>

                    <Link
                        href="/book-appointment"
                        className="premium-button mt-9 inline-flex"
                    >
                        Book An Appointment <ArrowUpRight size={17} />
                    </Link>
                </div>
            </section>
        </div>
    );
}
