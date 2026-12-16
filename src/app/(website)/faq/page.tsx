
"use client";

import { useMemo, useState } from "react";
import { motion, AnimatePresence } from "motion/react";
import Link from "next/link";
import {
    Search,
    Plus,
    Minus,
    ArrowRight,
    MessageCircle,
} from "lucide-react";

const faqs = [
    {
        category: "Appointments",
        question: "How can I book an appointment?",
        answer: "Visit our Book Appointment page, select your preferred service, date and time, and submit your details. In this demo, your request is saved locally and does not confirm a real appointment.",
    },
    {
        category: "Appointments",
        question: "Can I reschedule my appointment?",
        answer: "Please contact the studio directly to request a change. Rescheduling functionality can be connected to the booking management system in a later phase.",
    },
    {
        category: "Appointments",
        question: "Can I walk in without an appointment?",
        answer: "Walk-in availability depends on the studio schedule. We recommend contacting the studio before visiting.",
    },
    {
        category: "Services",
        question: "Which nail services do you offer?",
        answer: "Our demo service menu includes manicures, nail extensions, creative nail art, pedicures, gel polish and bridal nail experiences.",
    },
    {
        category: "Services",
        question: "Can I request a custom nail design?",
        answer: "Absolutely. You can describe your preferred design in the special-request field when submitting an appointment request.",
    },
    {
        category: "Services",
        question: "How long does a nail appointment take?",
        answer: "Duration depends on the service and design. The service menu displays estimated durations. Your actual appointment time may vary.",
    },
    {
        category: "Pricing",
        question: "Are the prices on the website final?",
        answer: "The prices currently displayed are illustrative demo prices. Actual prices may vary based on the selected service, design and treatment.",
    },
    {
        category: "Pricing",
        question: "Do you offer customised packages?",
        answer: "Package options can be added to the service menu based on the studio's actual offerings.",
    },
    {
        category: "Policies",
        question: "What if I am running late?",
        answer: "Please contact the studio as soon as possible. Late arrivals may affect the appointment schedule.",
    },
    {
        category: "Policies",
        question: "Can I cancel my appointment?",
        answer: "Please contact the studio to request a cancellation. The actual cancellation policy should be confirmed by the salon.",
    },
];

const categories = ["All", "Appointments", "Services", "Pricing", "Policies"];

export default function FAQPage() {
    const [activeCategory, setActiveCategory] = useState("All");
    const [search, setSearch] = useState("");
    const [openIndex, setOpenIndex] = useState<number | null>(0);

    const filteredFaqs = useMemo(() => {
        const query = search.toLowerCase().trim();

        return faqs.filter((faq) => {
            const matchesCategory =
                activeCategory === "All" || faq.category === activeCategory;
            const matchesSearch =
                !query ||
                faq.question.toLowerCase().includes(query) ||
                faq.answer.toLowerCase().includes(query);

            return matchesCategory && matchesSearch;
        });
    }, [activeCategory, search]);

    return (
        <main className="min-h-screen bg-[var(--background)] text-[var(--foreground)]">
            <section className="relative overflow-hidden bg-[#191919] px-6 py-28 text-center sm:py-36">
                <div className="absolute -right-20 -top-20 h-80 w-80 rounded-full bg-[#C6A56B]/10 blur-[100px]" />
                <div className="relative mx-auto max-w-3xl">
                    <p className="mb-6 text-xs font-semibold tracking-[0.35em] text-[#C6A56B]">
                        HERE TO HELP
                    </p>
                    <h1 className="font-serif text-5xl text-white sm:text-7xl">
                        Frequently Asked
                        <br />
                        <span className="italic text-[#D9A7A7]">Questions.</span>
                    </h1>
                    <p className="mx-auto mt-7 max-w-xl text-sm leading-8 text-white/60">
                        Find answers to common questions about appointments, services,
                        pricing and your studio experience.
                    </p>
                </div>
            </section>

            <section className="mx-auto max-w-4xl px-6 py-20">
                <div className="relative mb-8">
                    <Search
                        className="absolute left-5 top-1/2 -translate-y-1/2 text-[#C6A56B]"
                        size={20}
                    />
                    <input
                        value={search}
                        onChange={(event) => {
                            setSearch(event.target.value);
                            setOpenIndex(null);
                        }}
                        placeholder="Search your question..."
                        className="w-full border border-[var(--border)] bg-[var(--surface)] py-5 pl-14 pr-5 text-sm text-[var(--foreground)] outline-none placeholder:text-[var(--muted)] focus:border-[#C6A56B]"
                    />
                </div>

                <div className="mb-10 flex flex-wrap gap-2">
                    {categories.map((category) => (
                        <button
                            key={category}
                            onClick={() => {
                                setActiveCategory(category);
                                setOpenIndex(null);
                            }}
                            className={`border px-4 py-3 text-xs transition ${activeCategory === category
                                    ? "border-[#C6A56B] bg-[#C6A56B] text-black"
                                    : "border-[var(--border)] text-[var(--muted)] hover:border-[#C6A56B] hover:text-[#C6A56B]"
                                }`}
                        >
                            {category}
                        </button>
                    ))}
                </div>

                <div className="space-y-4">
                    {filteredFaqs.length > 0 ? (
                        filteredFaqs.map((faq, index) => {
                            const isOpen = openIndex === index;

                            return (
                                <motion.div
                                    layout
                                    key={faq.question}
                                    className={`border transition ${isOpen
                                            ? "border-[#C6A56B]/60 bg-[var(--surface)]"
                                            : "border-[var(--border)] bg-[var(--surface)]"
                                        }`}
                                >
                                    <button
                                        onClick={() => setOpenIndex(isOpen ? null : index)}
                                        aria-expanded={isOpen}
                                        className="flex w-full items-center justify-between gap-5 p-6 text-left sm:p-7"
                                    >
                                        <div>
                                            <p className="mb-2 text-[10px] font-semibold tracking-[0.2em] text-[#C6A56B]">
                                                {faq.category.toUpperCase()}
                                            </p>
                                            <h3 className="font-serif text-xl sm:text-2xl">
                                                {faq.question}
                                            </h3>
                                        </div>

                                        <span className="flex h-9 w-9 shrink-0 items-center justify-center border border-[#C6A56B]/50 text-[#C6A56B]">
                                            {isOpen ? <Minus size={18} /> : <Plus size={18} />}
                                        </span>
                                    </button>

                                    <AnimatePresence initial={false}>
                                        {isOpen && (
                                            <motion.div
                                                initial={{ height: 0, opacity: 0 }}
                                                animate={{ height: "auto", opacity: 1 }}
                                                exit={{ height: 0, opacity: 0 }}
                                                transition={{ duration: 0.25 }}
                                                className="overflow-hidden"
                                            >
                                                <p className="border-t border-[var(--border)] px-6 py-6 text-sm leading-8 text-[var(--muted)] sm:px-7">
                                                    {faq.answer}
                                                </p>
                                            </motion.div>
                                        )}
                                    </AnimatePresence>
                                </motion.div>
                            );
                        })
                    ) : (
                        <div className="border border-[var(--border)] bg-[var(--surface)] px-6 py-14 text-center">
                            <Search className="mx-auto mb-4 text-[#C6A56B]" size={30} />
                            <h3 className="font-serif text-2xl">No matching questions</h3>
                            <p className="mt-3 text-sm text-[var(--muted)]">
                                Try another search or select a different category.
                            </p>
                            <button
                                onClick={() => {
                                    setSearch("");
                                    setActiveCategory("All");
                                    setOpenIndex(0);
                                }}
                                className="mt-6 text-sm font-semibold text-[#C6A56B] underline underline-offset-4"
                            >
                                Clear filters
                            </button>
                        </div>
                    )}
                </div>
            </section>

            <section className="bg-[var(--surface)] px-6 py-20 text-center">
                <MessageCircle className="mx-auto mb-5 text-[#C6A56B]" size={32} />
                <p className="mb-4 text-xs font-semibold tracking-[0.3em] text-[#C6A56B]">
                    STILL HAVE QUESTIONS?
                </p>
                <h2 className="font-serif text-4xl sm:text-5xl">
                    We're happy to help.
                </h2>
                <p className="mx-auto mt-5 max-w-lg text-sm leading-7 text-[var(--muted)]">
                    Couldn't find the answer you were looking for? Send us a message
                    and we'll be happy to help.
                </p>
                <Link
                    href="/contact"
                    className="mt-8 inline-flex items-center gap-3 bg-[#C6A56B] px-7 py-4 text-sm font-semibold text-black transition hover:bg-[#d8bb87]"
                >
                    Contact Us <ArrowRight size={17} />
                </Link>
            </section>
        </main>
    );
}
