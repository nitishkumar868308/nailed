
"use client";

import { useEffect, useMemo, useState } from "react";
import Link from "next/link";
import {
    Heart,
    Search,
    Sparkles,
    Clock3,
    ArrowUpRight,
    CalendarDays,
    Trash2,
    SlidersHorizontal,
    Flower2,
    Hand,
    Gem,
    Footprints,
    Star,
    HeartOff,
} from "lucide-react";
import toast from "react-hot-toast";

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

const STORAGE_KEY = "nailed-it-wishlist";

const demoWishlist: WishlistItem[] = [
    {
        id: "WIS-1001",
        name: "Luxury Nail Extensions",
        category: "Nail Extensions",
        price: 1499,
        duration: "90–120 min",
        description: "Beautiful, flawless extensions with your choice of shape and finish.",
        rating: 4.9,
        reviews: 128,
        tag: "Most Loved",
        icon: "gem",
        gradient: "from-[#9b7771] to-[#473331]",
    },
    {
        id: "WIS-1002",
        name: "Signature Manicure",
        category: "Manicure",
        price: 799,
        duration: "45–60 min",
        description: "A relaxing nail care experience with a perfectly polished finish.",
        rating: 4.8,
        reviews: 96,
        tag: "Bestseller",
        icon: "hand",
        gradient: "from-[#b18d72] to-[#584238]",
    },
    {
        id: "WIS-1003",
        name: "Creative Nail Art",
        category: "Nail Art",
        price: 499,
        duration: "30–60 min",
        description: "Express your style with beautiful, detailed nail art designs.",
        rating: 4.9,
        reviews: 84,
        tag: "Trending",
        icon: "flower",
        gradient: "from-[#a87d8c] to-[#563c4a]",
    },
    {
        id: "WIS-1004",
        name: "Luxury Pedicure",
        category: "Pedicure",
        price: 999,
        duration: "50–70 min",
        description: "Give your feet the care they deserve with a soothing spa experience.",
        rating: 4.7,
        reviews: 72,
        tag: "Relaxing",
        icon: "feet",
        gradient: "from-[#9c9273] to-[#4b4935]",
    },
];

const categories = [
    "All",
    "Manicure",
    "Nail Extensions",
    "Nail Art",
    "Pedicure",
];

function ServiceIcon({ type }: { type: WishlistItem["icon"] }) {
    const iconClass = "h-9 w-9 text-[#F5EFE7]";

    if (type === "gem") return <Gem className={iconClass} />;
    if (type === "flower") return <Flower2 className={iconClass} />;
    if (type === "feet") return <Footprints className={iconClass} />;

    return <Hand className={iconClass} />;
}

export default function CustomerWishlistPage() {
    const [items, setItems] = useState<WishlistItem[]>([]);
    const [search, setSearch] = useState("");
    const [category, setCategory] = useState("All");
    const [ready, setReady] = useState(false);

    useEffect(() => {
        try {
            const saved = localStorage.getItem(STORAGE_KEY);

            if (saved !== null) {
                const parsed = JSON.parse(saved);
                setItems(Array.isArray(parsed) ? parsed : []);
            } else {
                setItems(demoWishlist);
                localStorage.setItem(STORAGE_KEY, JSON.stringify(demoWishlist));
            }
        } catch (error) {
            console.error("Wishlist loading error:", error);
            toast.error("Unable to load your wishlist.");
            setItems([]);
        } finally {
            setReady(true);
        }
    }, []);

    const filteredItems = useMemo(() => {
        return items.filter((item) => {
            const matchesSearch =
                item.name.toLowerCase().includes(search.toLowerCase()) ||
                item.category.toLowerCase().includes(search.toLowerCase());

            const matchesCategory =
                category === "All" || item.category === category;

            return matchesSearch && matchesCategory;
        });
    }, [items, search, category]);

    const clearWishlist = () => {
        setItems([]);
        localStorage.setItem(STORAGE_KEY, JSON.stringify([]));
        toast.success("Your wishlist has been cleared.");
    };

    const totalValue = items.reduce((total, item) => total + item.price, 0);

    if (!ready) {
        return (
            <div className="flex min-h-[60vh] items-center justify-center bg-[var(--background)]">
                <div className="h-10 w-10 animate-spin rounded-full border-2 border-[#C6A56B] border-t-transparent" />
            </div>
        );
    }

    const cardClass =
        "rounded-2xl border border-[var(--border)] bg-[var(--surface)]";

    const primaryText = "text-[var(--foreground)]";
    const mutedText = "text-[var(--muted)]";

    return (
        <div className="mx-auto w-full max-w-[1500px] space-y-7 bg-[var(--background)] pb-10">

            {/* Page heading */}
            <div className="flex flex-col justify-between gap-5 sm:flex-row sm:items-end">
                <div>
                    <div className="mb-3 flex items-center gap-2 text-xs font-semibold uppercase tracking-[0.22em] text-[#C6A56B]">
                        <Heart size={15} />
                        Your favourites
                    </div>

                    <h1 className={`text-3xl font-semibold tracking-tight sm:text-4xl ${primaryText}`}>
                        My Wishlist<span className="text-[#C6A56B]">.</span>
                    </h1>

                    <p className={`mt-2 text-sm ${mutedText}`}>
                        All the beauty experiences you love, saved in one place.
                    </p>
                </div>

                <Link
                    href="/services"
                    className="inline-flex w-fit items-center gap-2 rounded-full border border-[#C6A56B]/40 px-5 py-3 text-sm font-semibold text-[#C6A56B] transition hover:bg-[#C6A56B] hover:text-[#111111]"
                >
                    Explore Services
                    <ArrowUpRight size={16} />
                </Link>
            </div>

            {/* Summary cards */}
            <div className="grid grid-cols-1 gap-4 sm:grid-cols-3">
                <div className={`${cardClass} p-5`}>
                    <div className="flex items-center justify-between">
                        <span className={`text-sm ${mutedText}`}>Saved Services</span>
                        <div className="rounded-xl bg-[#C6A56B]/10 p-2.5 text-[#C6A56B]">
                            <Heart size={19} />
                        </div>
                    </div>
                    <p className={`mt-4 text-3xl font-semibold ${primaryText}`}>
                        {items.length.toString().padStart(2, "0")}
                    </p>
                    <p className={`mt-1 text-xs ${mutedText}`}>
                        Your favourite experiences
                    </p>
                </div>

                <div className={`${cardClass} p-5`}>
                    <div className="flex items-center justify-between">
                        <span className={`text-sm ${mutedText}`}>Categories</span>
                        <div className="rounded-xl bg-[#D9A7A7]/10 p-2.5 text-[#D9A7A7]">
                            <SlidersHorizontal size={19} />
                        </div>
                    </div>
                    <p className={`mt-4 text-3xl font-semibold ${primaryText}`}>
                        {new Set(items.map((item) => item.category)).size
                            .toString()
                            .padStart(2, "0")}
                    </p>
                    <p className={`mt-1 text-xs ${mutedText}`}>
                        Different service types
                    </p>
                </div>

                <div className={`${cardClass} p-5`}>
                    <div className="flex items-center justify-between">
                        <span className={`text-sm ${mutedText}`}>Total Service Value</span>
                        <div className="rounded-xl bg-[#C6A56B]/10 p-2.5 text-[#C6A56B]">
                            <Sparkles size={19} />
                        </div>
                    </div>
                    <p className={`mt-4 text-3xl font-semibold ${primaryText}`}>
                        ₹{totalValue.toLocaleString("en-IN")}
                    </p>
                    <p className={`mt-1 text-xs ${mutedText}`}>
                        If you book all saved services
                    </p>
                </div>
            </div>

            {/* Search and filters */}
            <div className="space-y-4">
                <div className="flex flex-col gap-3 lg:flex-row lg:items-center lg:justify-between">
                    <div className="relative w-full lg:max-w-md">
                        <Search
                            size={18}
                            className="absolute left-4 top-1/2 -translate-y-1/2 text-[var(--muted)]"
                        />
                        <input
                            type="text"
                            value={search}
                            onChange={(e) => setSearch(e.target.value)}
                            placeholder="Search your saved services..."
                            className="w-full rounded-xl border border-[var(--border)] bg-[var(--surface)] py-3.5 pl-11 pr-4 text-sm text-[var(--foreground)] outline-none transition placeholder:text-[var(--muted)] focus:border-[#C6A56B]/60"
                        />
                    </div>

                    {items.length > 0 && (
                        <button
                            onClick={clearWishlist}
                            className="inline-flex items-center justify-center gap-2 self-start rounded-xl px-4 py-3 text-sm text-[#D9A7A7] transition hover:bg-[#D9A7A7]/10 lg:self-auto"
                        >
                            <Trash2 size={16} />
                            Clear Wishlist
                        </button>
                    )}
                </div>

                <div className="flex gap-2 overflow-x-auto pb-2">
                    {categories.map((item) => (
                        <button
                            key={item}
                            onClick={() => setCategory(item)}
                            className={`shrink-0 rounded-full px-5 py-2.5 text-xs font-semibold transition ${category === item
                                    ? "bg-[#C6A56B] text-[#111111]"
                                    : "border border-[var(--border)] bg-[var(--surface)] text-[var(--muted)] hover:border-[#C6A56B]/50 hover:text-[var(--foreground)]"
                                }`}
                        >
                            {item}
                        </button>
                    ))}
                </div>
            </div>

            {/* Wishlist grid */}
            {filteredItems.length > 0 ? (
                <div className="grid grid-cols-1 gap-5 md:grid-cols-2 xl:grid-cols-3">
                    {filteredItems.map((item) => (
                        <article
                            key={item.id}
                            className={`group overflow-hidden ${cardClass} transition duration-300 hover:-translate-y-1 hover:border-[#C6A56B]/30 hover:shadow-2xl hover:shadow-black/10`}
                        >
                            {/* Visual service area */}
                            <div
                                className={`relative flex h-48 items-center justify-center overflow-hidden bg-gradient-to-br ${item.gradient}`}
                            >
                                <div className="absolute inset-0 bg-black/10" />
                                <div className="absolute -right-10 -top-10 h-48 w-48 rounded-full border border-white/10" />
                                <div className="absolute -bottom-20 -left-10 h-56 w-56 rounded-full border border-white/10" />

                                <div className="relative flex h-24 w-24 items-center justify-center rounded-full border border-white/20 bg-white/10 shadow-xl backdrop-blur-sm transition duration-500 group-hover:scale-110">
                                    <ServiceIcon type={item.icon} />
                                </div>

                                <span className="absolute left-4 top-4 rounded-full border border-white/20 bg-black/25 px-3 py-1.5 text-[10px] font-semibold uppercase tracking-wider text-white backdrop-blur-md">
                                    {item.tag}
                                </span>

                                <div className="absolute bottom-4 left-4 flex items-center gap-1.5 text-xs text-white">
                                    <Star size={14} fill="#C6A56B" className="text-[#C6A56B]" />
                                    <span className="font-semibold">{item.rating}</span>
                                    <span className="text-white/70">({item.reviews} reviews)</span>
                                </div>
                            </div>

                            {/* Service details */}
                            <div className="p-5">
                                <div className="mb-2 flex items-center justify-between gap-3">
                                    <span className="text-[10px] font-semibold uppercase tracking-[0.16em] text-[#C6A56B]">
                                        {item.category}
                                    </span>
                                    <span className={`flex shrink-0 items-center gap-1.5 text-xs ${mutedText}`}>
                                        <Clock3 size={13} />
                                        {item.duration}
                                    </span>
                                </div>

                                <h2 className={`text-lg font-semibold transition group-hover:text-[#C6A56B] ${primaryText}`}>
                                    {item.name}
                                </h2>

                                <p className={`mt-2 min-h-[42px] text-sm leading-6 ${mutedText}`}>
                                    {item.description}
                                </p>

                                <div className="my-5 border-t border-[var(--border)]" />

                                <div className="flex items-center justify-between gap-3">
                                    <div>
                                        <p className={`text-[10px] uppercase tracking-wider ${mutedText}`}>
                                            Starting from
                                        </p>
                                        <p className={`mt-1 text-2xl font-semibold ${primaryText}`}>
                                            ₹{item.price.toLocaleString("en-IN")}
                                        </p>
                                    </div>

                                    <Link
                                        href="/book-appointment"
                                        className="inline-flex items-center gap-2 rounded-xl bg-[#C6A56B] px-4 py-3 text-xs font-bold text-[#111111] transition hover:bg-[#d8b97e]"
                                    >
                                        <CalendarDays size={15} />
                                        Book Now
                                    </Link>
                                </div>
                            </div>
                        </article>
                    ))}
                </div>
            ) : (
                <div className={`rounded-3xl border border-dashed border-[var(--border)] px-5 py-16 text-center ${cardClass}`}>
                    <div className="mx-auto flex h-20 w-20 items-center justify-center rounded-full bg-[#C6A56B]/10 text-[#C6A56B]">
                        {items.length === 0 ? (
                            <HeartOff size={30} />
                        ) : (
                            <Search size={30} />
                        )}
                    </div>

                    <h2 className={`mt-6 text-xl font-semibold ${primaryText}`}>
                        {items.length === 0
                            ? "Your wishlist is waiting"
                            : "No matching services found"}
                    </h2>

                    <p className={`mx-auto mt-2 max-w-md text-sm leading-6 ${mutedText}`}>
                        {items.length === 0
                            ? "Explore our beauty services and save the experiences you would love to try."
                            : "Try another search term or choose a different category."}
                    </p>

                    {items.length === 0 ? (
                        <Link
                            href="/services"
                            className="mt-6 inline-flex items-center gap-2 rounded-xl bg-[#C6A56B] px-6 py-3.5 text-sm font-bold text-[#111111] transition hover:bg-[#d8b97e]"
                        >
                            Explore Services
                            <ArrowUpRight size={17} />
                        </Link>
                    ) : (
                        <button
                            onClick={() => {
                                setSearch("");
                                setCategory("All");
                            }}
                            className="mt-6 rounded-xl border border-[#C6A56B]/40 px-5 py-3 text-sm font-semibold text-[#C6A56B] transition hover:bg-[#C6A56B] hover:text-[#111111]"
                        >
                            Clear Filters
                        </button>
                    )}
                </div>
            )}

            {/* Bottom note */}
            <div className="flex flex-col gap-3 rounded-2xl border border-[#C6A56B]/15 bg-[#C6A56B]/[0.05] p-5 sm:flex-row sm:items-center">
                <div className="flex h-11 w-11 shrink-0 items-center justify-center rounded-xl bg-[#C6A56B]/10 text-[#C6A56B]">
                    <Sparkles size={21} />
                </div>
                <div>
                    <p className={`text-sm font-semibold ${primaryText}`}>
                        Your beauty journey, your choices.
                    </p>
                    <p className={`mt-1 text-xs leading-5 ${mutedText}`}>
                        Saved services stay in your wishlist on this device. You can manage
                        your saved services or book an appointment whenever you are ready.
                    </p>
                </div>
            </div>
        </div>
    );
}
