
"use client";

import Image from "next/image";
import { useMemo, useState } from "react";
import { AnimatePresence, motion } from "motion/react";
import { ArrowLeft, ArrowRight, X, ZoomIn } from "lucide-react";
import Link from "next/link";

const photos = [
    { src: "https://images.unsplash.com/photo-1604654894610-df63bc536371?w=1000&q=85", title: "Classic Nail Art", category: "Nail Art" },
    { src: "https://images.unsplash.com/photo-1610992015732-2449b76344bc?w=1000&q=85", title: "Elegant Extensions", category: "Extensions" },
    { src: "https://images.unsplash.com/photo-1632345031435-8727f6897d53?w=1000&q=85", title: "Creative Details", category: "Nail Art" },
    { src: "https://images.unsplash.com/photo-1519014816548-bf5fe059798b?w=1000&q=85", title: "Self Care", category: "Beauty" },
    { src: "https://images.unsplash.com/photo-1604902396830-aca29e19b067?w=1000&q=85", title: "Glossy Finish", category: "Nail Care" },
    { src: "https://images.unsplash.com/photo-1610992015732-2449b76344bc?w=1000&q=85&sat=-15", title: "Signature Style", category: "Extensions" },
    { src: "https://images.unsplash.com/photo-1604654894610-df63bc536371?w=1000&q=85&sat=-20", title: "Minimal Beauty", category: "Nail Care" },
    { src: "https://images.unsplash.com/photo-1632345031435-8727f6897d53?w=1000&q=85&sat=10", title: "Artistic Touch", category: "Nail Art" },
    { src: "https://images.unsplash.com/photo-1519014816548-bf5fe059798b?w=1000&q=85&sat=-10", title: "Relax & Refresh", category: "Beauty" },
];

const categories = ["All", "Nail Art", "Extensions", "Nail Care", "Beauty"];

export default function GalleryPage() {
    const [active, setActive] = useState("All");
    const [selected, setSelected] = useState<number | null>(null);

    const filtered = useMemo(
        () => photos.filter((photo) => active === "All" || photo.category === active),
        [active]
    );

    const changePhoto = (direction: number) => {
        if (selected === null) return;
        setSelected((selected + direction + filtered.length) % filtered.length);
    };

    return (
        <main className="min-h-screen bg-[var(--background)] text-[var(--foreground)]">
            <section className="relative overflow-hidden bg-[#191919] px-6 py-28 text-center sm:py-36">
                <div className="absolute -left-24 -top-24 h-72 w-72 rounded-full bg-[#C6A56B]/10 blur-[90px]" />
                <div className="relative mx-auto max-w-3xl">
                    <p className="mb-6 text-xs font-semibold tracking-[0.35em] text-[#C6A56B]">
                        A COLLECTION OF BEAUTY
                    </p>
                    <h1 className="font-serif text-5xl text-white sm:text-7xl">
                        Our <span className="italic text-[#D9A7A7]">Gallery</span>
                    </h1>
                    <p className="mx-auto mt-7 max-w-xl text-sm leading-8 text-white/65">
                        A little inspiration for your next look. Explore styles, details
                        and beauty moments from our creative world.
                    </p>
                </div>
            </section>

            <section className="mx-auto max-w-7xl px-6 py-20 lg:px-10">
                <div className="mb-12 flex flex-wrap justify-center gap-3">
                    {categories.map((category) => (
                        <button
                            key={category}
                            onClick={() => setActive(category)}
                            className={`border px-5 py-3 text-xs tracking-wider transition ${active === category
                                    ? "border-[#C6A56B] bg-[#C6A56B] text-black"
                                    : "border-[var(--border)] text-[var(--muted)] hover:border-[#C6A56B] hover:text-[#C6A56B]"
                                }`}
                        >
                            {category}
                        </button>
                    ))}
                </div>

                <motion.div layout className="grid grid-cols-2 gap-4 md:grid-cols-3 md:gap-6">
                    <AnimatePresence mode="popLayout">
                        {filtered.map((photo, index) => (
                            <motion.button
                                layout
                                key={`${photo.title}-${index}`}
                                initial={{ opacity: 0, scale: 0.94 }}
                                animate={{ opacity: 1, scale: 1 }}
                                exit={{ opacity: 0, scale: 0.94 }}
                                transition={{ duration: 0.3 }}
                                onClick={() => setSelected(index)}
                                className={`group relative overflow-hidden text-left ${index % 5 === 0 ? "aspect-[4/5]" : "aspect-[4/5]"
                                    }`}
                            >
                                <Image
                                    src={photo.src}
                                    alt={photo.title}
                                    fill
                                    sizes="(max-width: 768px) 50vw, 33vw"
                                    className="object-cover transition duration-700 group-hover:scale-110"
                                />
                                <div className="absolute inset-0 bg-gradient-to-t from-black/70 via-transparent to-transparent opacity-70 transition group-hover:opacity-100" />
                                <div className="absolute inset-x-0 bottom-0 flex items-end justify-between p-4 sm:p-6">
                                    <div>
                                        <p className="text-[9px] tracking-[0.2em] text-[#C6A56B] sm:text-[10px]">
                                            {photo.category.toUpperCase()}
                                        </p>
                                        <h3 className="mt-2 font-serif text-lg text-white sm:text-2xl">
                                            {photo.title}
                                        </h3>
                                    </div>
                                    <ZoomIn className="text-white" size={20} />
                                </div>
                            </motion.button>
                        ))}
                    </AnimatePresence>
                </motion.div>
            </section>

            <section className="bg-[var(--surface)] px-6 py-20 text-center">
                <p className="mb-4 text-xs tracking-[0.3em] text-[#C6A56B]">
                    FOUND YOUR INSPIRATION?
                </p>
                <h2 className="font-serif text-4xl sm:text-5xl">
                    Let's create your look.
                </h2>
                <Link
                    href="/book-appointment"
                    className="mt-8 inline-flex items-center gap-3 bg-[#C6A56B] px-7 py-4 text-sm font-semibold text-black"
                >
                    Book Your Appointment <ArrowRight size={17} />
                </Link>
            </section>

            <AnimatePresence>
                {selected !== null && filtered[selected] && (
                    <motion.div
                        initial={{ opacity: 0 }}
                        animate={{ opacity: 1 }}
                        exit={{ opacity: 0 }}
                        className="fixed inset-0 z-[100] flex items-center justify-center bg-black/95 p-5"
                        onClick={() => setSelected(null)}
                    >
                        <button
                            onClick={() => setSelected(null)}
                            className="absolute right-6 top-6 z-10 rounded-full border border-white/30 p-3 text-white"
                            aria-label="Close gallery image"
                        >
                            <X size={22} />
                        </button>
                        <button
                            onClick={(event) => {
                                event.stopPropagation();
                                changePhoto(-1);
                            }}
                            className="absolute left-3 z-10 rounded-full border border-white/30 p-3 text-white sm:left-8"
                            aria-label="Previous image"
                        >
                            <ArrowLeft size={20} />
                        </button>
                        <motion.div
                            key={filtered[selected].src + selected}
                            initial={{ opacity: 0, scale: 0.96 }}
                            animate={{ opacity: 1, scale: 1 }}
                            className="relative h-[75vh] w-full max-w-4xl"
                            onClick={(event) => event.stopPropagation()}
                        >
                            <Image
                                src={filtered[selected].src}
                                alt={filtered[selected].title}
                                fill
                                sizes="90vw"
                                className="object-contain"
                            />
                            <p className="absolute -bottom-9 left-0 right-0 text-center font-serif text-xl text-white">
                                {filtered[selected].title}
                            </p>
                        </motion.div>
                        <button
                            onClick={(event) => {
                                event.stopPropagation();
                                changePhoto(1);
                            }}
                            className="absolute right-3 z-10 rounded-full border border-white/30 p-3 text-white sm:right-8"
                            aria-label="Next image"
                        >
                            <ArrowRight size={20} />
                        </button>
                    </motion.div>
                )}
            </AnimatePresence>
        </main>
    );
}
