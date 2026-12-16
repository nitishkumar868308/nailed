
"use client";

import Image from "next/image";
import Link from "next/link";
import { motion } from "motion/react";
import {
    ArrowRight,
    Heart,
    Sparkles,
    Star,
    Award,
    Users,
} from "lucide-react";

const values = [
    {
        icon: Heart,
        title: "Care in every detail",
        text: "Every appointment is approached with care, attention and a personal touch.",
    },
    {
        icon: Sparkles,
        title: "Beauty with creativity",
        text: "We love turning your ideas into beautiful styles that express who you are.",
    },
    {
        icon: Award,
        title: "Quality comes first",
        text: "We focus on thoughtful service, premium finishes and a comfortable experience.",
    },
    {
        icon: Users,
        title: "You come first",
        text: "Your comfort, preferences and happiness are at the heart of everything we do.",
    },
];

export default function AboutPage() {
    return (
        <main className="overflow-hidden bg-[var(--background)] text-[var(--foreground)]">
            <section className="relative flex min-h-[570px] items-center">
                <Image
                    src="https://images.unsplash.com/photo-1604654894610-df63bc536371?w=2000&q=90"
                    alt="Beauty studio experience"
                    fill
                    priority
                    className="object-cover"
                />
                <div className="absolute inset-0 bg-gradient-to-r from-black via-black/80 to-black/25" />
                <div className="relative z-10 mx-auto w-full max-w-7xl px-6 py-28 lg:px-10">
                    <motion.div
                        initial={{ opacity: 0, y: 30 }}
                        animate={{ opacity: 1, y: 0 }}
                        transition={{ duration: 0.8 }}
                        className="max-w-3xl"
                    >
                        <p className="mb-6 text-xs font-semibold tracking-[0.35em] text-[#C6A56B]">
                            OUR STORY
                        </p>
                        <h1 className="font-serif text-5xl leading-tight text-white sm:text-7xl">
                            A space to feel
                            <br />
                            <span className="italic text-[#D9A7A7]">beautifully you.</span>
                        </h1>
                        <p className="mt-7 max-w-xl text-base leading-8 text-white/70">
                            More than a beauty appointment, we create little moments of
                            confidence, creativity and self-care.
                        </p>
                    </motion.div>
                </div>
            </section>

            <section className="mx-auto grid max-w-7xl gap-14 px-6 py-24 lg:grid-cols-2 lg:items-center lg:px-10 lg:py-32">
                <motion.div
                    initial={{ opacity: 0, x: -30 }}
                    whileInView={{ opacity: 1, x: 0 }}
                    viewport={{ once: true }}
                    className="relative min-h-[480px]"
                >
                    <Image
                        src="https://images.unsplash.com/photo-1610992015732-2449b76344bc?w=1200&q=90"
                        alt="Nail art detail"
                        fill
                        className="object-cover"
                    />
                    <div className="absolute -bottom-5 -right-5 hidden border border-[#C6A56B]/50 bg-[var(--surface)] p-7 md:block">
                        <p className="font-serif text-4xl text-[#C6A56B]">NAILED IT</p>
                        <p className="mt-2 text-[10px] tracking-[0.25em] text-[var(--muted)]">
                            BEAUTY STUDIO
                        </p>
                    </div>
                </motion.div>

                <motion.div
                    initial={{ opacity: 0, x: 30 }}
                    whileInView={{ opacity: 1, x: 0 }}
                    viewport={{ once: true }}
                    className="lg:pl-8"
                >
                    <p className="mb-5 text-xs font-semibold tracking-[0.3em] text-[#C6A56B]">
                        WHO WE ARE
                    </p>
                    <h2 className="font-serif text-4xl leading-tight sm:text-5xl">
                        Beauty is personal.
                        <br />
                        <span className="italic text-[#D9A7A7]">So is our approach.</span>
                    </h2>
                    <p className="mt-7 text-sm leading-8 text-[var(--muted)]">
                        NAILED IT BEAUTY STUDIO is built around one simple idea: everyone
                        deserves a space where they can feel comfortable, confident and
                        cared for. We bring together creativity, thoughtful treatments
                        and attention to detail to make every visit special.
                    </p>
                    <p className="mt-5 text-sm leading-8 text-[var(--muted)]">
                        Whether you love timeless elegance, playful nail art or a little
                        moment of relaxation, we want your experience to feel completely
                        your own.
                    </p>
                    <Link
                        href="/book-appointment"
                        className="mt-9 inline-flex items-center gap-3 bg-[#C6A56B] px-7 py-4 text-sm font-semibold text-black transition hover:bg-[#d8bb87]"
                    >
                        Experience Our Studio <ArrowRight size={17} />
                    </Link>
                </motion.div>
            </section>

            <section className="bg-[var(--surface)] px-6 py-24 lg:px-10">
                <div className="mx-auto max-w-7xl">
                    <div className="mx-auto mb-16 max-w-2xl text-center">
                        <p className="mb-4 text-xs font-semibold tracking-[0.3em] text-[#C6A56B]">
                            WHAT MAKES US DIFFERENT
                        </p>
                        <h2 className="font-serif text-4xl sm:text-5xl">
                            The values behind the beauty
                        </h2>
                        <p className="mt-5 text-sm leading-7 text-[var(--muted)]">
                            It is the little things that make an experience memorable.
                        </p>
                    </div>

                    <div className="grid gap-5 sm:grid-cols-2 lg:grid-cols-4">
                        {values.map((item, index) => {
                            const Icon = item.icon;
                            return (
                                <motion.div
                                    key={item.title}
                                    initial={{ opacity: 0, y: 25 }}
                                    whileInView={{ opacity: 1, y: 0 }}
                                    viewport={{ once: true }}
                                    transition={{ delay: index * 0.08 }}
                                    className="border border-[var(--border)] bg-[var(--background)] p-8"
                                >
                                    <Icon size={30} className="mb-7 text-[#C6A56B]" />
                                    <h3 className="font-serif text-2xl">{item.title}</h3>
                                    <p className="mt-4 text-sm leading-7 text-[var(--muted)]">
                                        {item.text}
                                    </p>
                                </motion.div>
                            );
                        })}
                    </div>
                </div>
            </section>

            <section className="mx-auto grid max-w-7xl gap-12 px-6 py-24 lg:grid-cols-2 lg:items-center lg:px-10">
                <div>
                    <p className="mb-5 text-xs font-semibold tracking-[0.3em] text-[#C6A56B]">
                        OUR PROMISE
                    </p>
                    <h2 className="font-serif text-4xl leading-tight sm:text-5xl">
                        Leave feeling
                        <br />
                        <span className="italic text-[#D9A7A7]">a little more you.</span>
                    </h2>
                    <p className="mt-6 text-sm leading-8 text-[var(--muted)]">
                        We want every visit to leave you feeling refreshed, confident and
                        excited about your next look. Your ideas inspire us, and your
                        experience matters to us.
                    </p>
                </div>
                <div className="relative min-h-[350px] overflow-hidden">
                    <Image
                        src="https://images.unsplash.com/photo-1519014816548-bf5fe059798b?w=1200&q=85"
                        alt="Beauty and self-care"
                        fill
                        className="object-cover"
                    />
                    <div className="absolute inset-0 flex items-end bg-gradient-to-t from-black/70 to-transparent p-8">
                        <div>
                            <div className="mb-3 flex gap-1 text-[#C6A56B]">
                                {Array.from({ length: 5 }).map((_, i) => (
                                    <Star key={i} size={15} fill="currentColor" />
                                ))}
                            </div>
                            <p className="font-serif text-3xl text-white">
                                Your time. Your style. Your moment.
                            </p>
                        </div>
                    </div>
                </div>
            </section>

            <section className="bg-[#191919] px-6 py-20 text-center">
                <Sparkles className="mx-auto mb-5 text-[#C6A56B]" size={28} />
                <h2 className="font-serif text-4xl text-white sm:text-5xl">
                    Come as you are.
                    <br />
                    <span className="italic text-[#D9A7A7]">Leave feeling amazing.</span>
                </h2>
                <Link
                    href="/book-appointment"
                    className="mt-8 inline-flex items-center gap-3 bg-[#C6A56B] px-7 py-4 text-sm font-semibold text-black"
                >
                    Book an Appointment <ArrowRight size={17} />
                </Link>
            </section>
        </main>
    );
}
