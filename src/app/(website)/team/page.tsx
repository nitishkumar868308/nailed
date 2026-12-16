
"use client";

import Image from "next/image";
import Link from "next/link";
import { motion } from "motion/react";
import {
    ArrowRight,
    ArrowUpRight,
    Sparkles,
    Heart,
    Award,
} from "lucide-react";

const team = [
    {
        name: "Olivia Bennett",
        role: "Creative Director",
        specialty: "Creative Vision & Nail Art",
        bio: "Passionate about bringing artistic ideas to life through thoughtful details and beautiful designs.",
        image:
            "https://images.unsplash.com/photo-1580489944761-15a19d654956?w=900&q=85",
        number: "01",
    },
    {
        name: "Sophia Williams",
        role: "Senior Nail Artist",
        specialty: "Extensions & Signature Designs",
        bio: "Focused on elegant finishes, personalised styles and creating looks that feel uniquely yours.",
        image:
            "https://images.unsplash.com/photo-1534528741775-53994a69daeb?w=900&q=85",
        number: "02",
    },
    {
        name: "Isabella Martin",
        role: "Beauty Specialist",
        specialty: "Manicure & Pedicure",
        bio: "Believes self-care should be relaxing, comfortable and full of little moments of luxury.",
        image:
            "https://images.unsplash.com/photo-1524504388940-b1c1722653e1?w=900&q=85",
        number: "03",
    },
    {
        name: "Amelia Rose",
        role: "Nail Technician",
        specialty: "Gel Polish & Nail Care",
        bio: "Loves clean, timeless nail styles and paying attention to every finishing detail.",
        image:
            "https://images.unsplash.com/photo-1531123897727-8f129e1688ce?w=900&q=85",
        number: "04",
    },
];

const principles = [
    {
        icon: Heart,
        title: "Personal Attention",
        text: "We listen to your preferences and make every experience feel personal.",
    },
    {
        icon: Sparkles,
        title: "Creative Passion",
        text: "Our love for beauty and creativity inspires every look we create.",
    },
    {
        icon: Award,
        title: "Quality Mindset",
        text: "We believe thoughtful details make every service more memorable.",
    },
];

export default function TeamPage() {
    return (
        <main className="overflow-hidden bg-[var(--background)] text-[var(--foreground)]">
            {/* HERO */}
            <section className="relative flex min-h-[540px] items-center overflow-hidden bg-[#191919]">
                <Image
                    src="https://images.unsplash.com/photo-1521737711867-e3b97375f902?w=2000&q=85"
                    alt="Beauty team working together"
                    fill
                    priority
                    className="object-cover opacity-35"
                />
                <div className="absolute inset-0 bg-gradient-to-r from-black via-black/80 to-black/30" />

                <div className="relative z-10 mx-auto w-full max-w-7xl px-6 py-28 lg:px-10">
                    <motion.div
                        initial={{ opacity: 0, y: 30 }}
                        animate={{ opacity: 1, y: 0 }}
                        transition={{ duration: 0.8 }}
                        className="max-w-3xl"
                    >
                        <p className="mb-7 text-xs font-semibold tracking-[0.35em] text-[#C6A56B]">
                            THE PEOPLE BEHIND THE BEAUTY
                        </p>
                        <h1 className="font-serif text-5xl leading-tight text-white sm:text-7xl">
                            Meet the people
                            <br />
                            <span className="italic text-[#D9A7A7]">who make it special.</span>
                        </h1>
                        <p className="mt-7 max-w-xl text-base leading-8 text-white/65">
                            A creative team brought together by a love for beauty,
                            thoughtful details and making every guest feel special.
                        </p>
                    </motion.div>
                </div>
            </section>

            {/* INTRO */}
            <section className="mx-auto max-w-7xl px-6 py-24 lg:px-10">
                <div className="mx-auto max-w-3xl text-center">
                    <p className="mb-5 text-xs font-semibold tracking-[0.3em] text-[#C6A56B]">
                        OUR BEAUTY FAMILY
                    </p>
                    <h2 className="font-serif text-4xl leading-tight sm:text-5xl">
                        Different talents.
                        <br />
                        <span className="italic text-[#D9A7A7]">One shared passion.</span>
                    </h2>
                    <p className="mt-6 text-sm leading-8 text-[var(--muted)]">
                        Behind every beautiful experience is a team that cares about
                        creativity, comfort and the little details. Get to know the
                        people who bring the NAILED IT experience to life.
                    </p>
                </div>
            </section>

            {/* TEAM GRID */}
            <section className="bg-[var(--surface)] px-6 py-24 lg:px-10">
                <div className="mx-auto max-w-7xl">
                    <div className="mb-14 flex flex-col justify-between gap-5 md:flex-row md:items-end">
                        <div>
                            <p className="mb-4 text-xs font-semibold tracking-[0.3em] text-[#C6A56B]">
                                GET TO KNOW US
                            </p>
                            <h2 className="font-serif text-4xl sm:text-5xl">
                                The faces behind the studio
                            </h2>
                        </div>
                        <p className="max-w-sm text-sm leading-7 text-[var(--muted)]">
                            Every individual brings a unique touch, skill and perspective
                            to the beauty experience.
                        </p>
                    </div>

                    <div className="grid gap-8 sm:grid-cols-2 lg:grid-cols-4">
                        {team.map((member, index) => (
                            <motion.article
                                key={member.number}
                                initial={{ opacity: 0, y: 35 }}
                                whileInView={{ opacity: 1, y: 0 }}
                                viewport={{ once: true }}
                                transition={{ duration: 0.6, delay: index * 0.1 }}
                                className="group"
                            >
                                <div className="relative aspect-[4/5] overflow-hidden bg-[var(--background)]">
                                    <Image
                                        src={member.image}
                                        alt={member.name}
                                        fill
                                        sizes="(max-width: 768px) 100vw, 25vw"
                                        className="object-cover transition duration-700 group-hover:scale-110"
                                    />

                                    <div className="absolute inset-0 bg-gradient-to-t from-black/70 via-transparent to-transparent opacity-60 transition group-hover:opacity-100" />

                                    <span className="absolute left-5 top-5 font-serif text-3xl text-white/80">
                                        {member.number}
                                    </span>

                                    <div className="absolute bottom-5 left-5 right-5 flex items-end justify-between">
                                        <div>
                                            <p className="text-[9px] font-semibold tracking-[0.2em] text-[#C6A56B]">
                                                {member.role.toUpperCase()}
                                            </p>
                                            <h3 className="mt-2 font-serif text-2xl text-white">
                                                {member.name}
                                            </h3>
                                        </div>
                                        <span className="flex h-10 w-10 items-center justify-center rounded-full border border-white/40 text-white transition group-hover:border-[#C6A56B] group-hover:bg-[#C6A56B] group-hover:text-black">
                                            <ArrowUpRight size={18} />
                                        </span>
                                    </div>
                                </div>

                                <div className="pt-5">
                                    <p className="text-xs font-semibold tracking-wider text-[#C6A56B]">
                                        {member.specialty}
                                    </p>
                                    <p className="mt-3 text-sm leading-7 text-[var(--muted)]">
                                        {member.bio}
                                    </p>
                                </div>
                            </motion.article>
                        ))}
                    </div>

                    <p className="mt-10 text-center text-xs leading-6 text-[var(--muted)]">
                        Team names, portraits and biographies are illustrative demo
                        profiles. Replace them with the actual salon team before launch.
                    </p>
                </div>
            </section>

            {/* TEAM VALUES */}
            <section className="mx-auto max-w-7xl px-6 py-24 lg:px-10">
                <div className="mb-14 text-center">
                    <p className="mb-4 text-xs font-semibold tracking-[0.3em] text-[#C6A56B]">
                        WHAT BRINGS US TOGETHER
                    </p>
                    <h2 className="font-serif text-4xl sm:text-5xl">
                        More than a team.
                        <br />
                        <span className="italic text-[#D9A7A7]">A shared feeling.</span>
                    </h2>
                </div>

                <div className="grid gap-6 md:grid-cols-3">
                    {principles.map((item, index) => {
                        const Icon = item.icon;
                        return (
                            <motion.div
                                key={item.title}
                                initial={{ opacity: 0, y: 25 }}
                                whileInView={{ opacity: 1, y: 0 }}
                                viewport={{ once: true }}
                                transition={{ delay: index * 0.1 }}
                                className="border border-[var(--border)] p-8 sm:p-10"
                            >
                                <Icon size={32} className="mb-7 text-[#C6A56B]" />
                                <h3 className="font-serif text-2xl">{item.title}</h3>
                                <p className="mt-4 text-sm leading-7 text-[var(--muted)]">
                                    {item.text}
                                </p>
                            </motion.div>
                        );
                    })}
                </div>
            </section>

            {/* CTA */}
            <section className="relative overflow-hidden bg-[#191919] px-6 py-24 text-center">
                <div className="absolute left-1/2 top-0 h-64 w-64 -translate-x-1/2 rounded-full bg-[#C6A56B]/10 blur-[90px]" />

                <div className="relative mx-auto max-w-3xl">
                    <Sparkles className="mx-auto mb-6 text-[#C6A56B]" size={30} />
                    <p className="mb-5 text-xs font-semibold tracking-[0.3em] text-[#C6A56B]">
                        WE LOOK FORWARD TO MEETING YOU
                    </p>
                    <h2 className="font-serif text-4xl leading-tight text-white sm:text-6xl">
                        Your beauty moment
                        <br />
                        <span className="italic text-[#D9A7A7]">starts here.</span>
                    </h2>
                    <p className="mx-auto mt-6 max-w-xl text-sm leading-7 text-white/60">
                        Come experience the care, creativity and attention that make
                        NAILED IT BEAUTY STUDIO special.
                    </p>
                    <Link
                        href="/book-appointment"
                        className="mt-9 inline-flex items-center gap-3 bg-[#C6A56B] px-8 py-4 text-sm font-semibold text-black transition hover:bg-[#d8bb87]"
                    >
                        Book Your Appointment <ArrowRight size={18} />
                    </Link>
                </div>
            </section>
        </main>
    );
}
