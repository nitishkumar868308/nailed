
"use client";

import { FormEvent, useEffect, useMemo, useState } from "react";
import {
    Search,
    Plus,
    Pencil,
    Trash2,
    X,
    Clock3,
    IndianRupee,
    Sparkles,
    Eye,
    EyeOff,
    Scissors,
    Image as ImageIcon,
} from "lucide-react";
import toast from "react-hot-toast";

import {
    addService,
    deleteService,
    getServices,
    subscribeToServices,
    updateService,
    type SalonService,
    type ServiceStatus,
} from "@/lib/services";

const EMPTY_FORM = {
    name: "",
    category: "Nail Care",
    description: "",
    price: "",
    duration: "45–60 min",
    image: "",
    tag: "",
    status: "Active" as ServiceStatus,
};

const categories = [
    "Nail Care",
    "Nail Art",
    "Hand & Foot",
    "Beauty",
    "Other",
];

const imageUrl = (image: string) =>
    image.startsWith("http")
        ? image
        : `https://images.unsplash.com/${image}?auto=format&fit=crop&w=700&q=80`;

export default function AdminServicesPage() {
    const [services, setServices] = useState<SalonService[]>([]);
    const [search, setSearch] = useState("");
    const [filter, setFilter] = useState("All");
    const [modalOpen, setModalOpen] = useState(false);
    const [editingService, setEditingService] = useState<SalonService | null>(null);
    const [deletingService, setDeletingService] = useState<SalonService | null>(null);
    const [form, setForm] = useState(EMPTY_FORM);

    useEffect(() => {
        const refresh = () => setServices(getServices());
        refresh();
        return subscribeToServices(refresh);
    }, []);

    const filteredServices = useMemo(() => {
        const query = search.trim().toLowerCase();

        return services.filter((service) => {
            const matchesSearch =
                !query ||
                service.name.toLowerCase().includes(query) ||
                service.category.toLowerCase().includes(query) ||
                service.description.toLowerCase().includes(query);

            const matchesFilter =
                filter === "All" || service.status === filter;

            return matchesSearch && matchesFilter;
        });
    }, [services, search, filter]);

    const activeCount = services.filter((item) => item.status === "Active").length;
    const inactiveCount = services.length - activeCount;
    const averagePrice = services.length
        ? Math.round(services.reduce((sum, item) => sum + item.price, 0) / services.length)
        : 0;

    const openAddModal = () => {
        setEditingService(null);
        setForm(EMPTY_FORM);
        setModalOpen(true);
    };

    const openEditModal = (service: SalonService) => {
        setEditingService(service);
        setForm({
            name: service.name,
            category: service.category,
            description: service.description,
            price: String(service.price),
            duration: service.duration,
            image: service.image,
            tag: service.tag,
            status: service.status,
        });
        setModalOpen(true);
    };

    const closeModal = () => {
        setModalOpen(false);
        setEditingService(null);
        setForm(EMPTY_FORM);
    };

    const handleSubmit = (event: FormEvent<HTMLFormElement>) => {
        event.preventDefault();

        const name = form.name.trim();
        const price = Number(form.price);

        if (name.length < 2) {
            toast.error("Service name must contain at least 2 characters.");
            return;
        }

        if (!Number.isFinite(price) || price <= 0) {
            toast.error("Please enter a valid service price.");
            return;
        }

        if (!form.duration.trim()) {
            toast.error("Please enter the service duration.");
            return;
        }

        const duplicate = services.some(
            (item) =>
                item.name.toLowerCase() === name.toLowerCase() &&
                item.id !== editingService?.id
        );

        if (duplicate) {
            toast.error("A service with this name already exists.");
            return;
        }

        const data = {
            name,
            category: form.category,
            description: form.description.trim(),
            price,
            duration: form.duration.trim(),
            image: form.image.trim(),
            tag: form.tag.trim(),
            status: form.status,
        };

        if (editingService) {
            updateService(editingService.id, data);
            toast.success("Service updated successfully.");
        } else {
            addService(data);
            toast.success("New service added successfully.");
        }

        closeModal();
    };

    const toggleStatus = (service: SalonService) => {
        updateService(service.id, {
            status: service.status === "Active" ? "Inactive" : "Active",
        });

        toast.success(
            service.status === "Active"
                ? "Service marked as inactive."
                : "Service activated successfully."
        );
    };

    const confirmDelete = () => {
        if (!deletingService) return;

        deleteService(deletingService.id);
        setDeletingService(null);
        toast.success("Service deleted.");
    };

    return (
        <div className="min-h-screen space-y-7 bg-[var(--background)] p-4 text-[var(--foreground)] sm:p-6 lg:p-8">
            <div className="flex flex-col justify-between gap-4 sm:flex-row sm:items-center">
                <div>
                    <p className="mb-2 text-xs font-semibold uppercase tracking-[0.25em] text-[#C6A56B]">
                        Studio Catalogue
                    </p>
                    <h1 className="text-2xl font-semibold sm:text-3xl">
                        Services Management
                    </h1>
                    <p className="mt-2 text-sm text-[var(--muted)]">
                        Create, update and manage your salon service catalogue.
                    </p>
                </div>

                <button
                    onClick={openAddModal}
                    className="inline-flex items-center justify-center gap-2 rounded-xl bg-[#C6A56B] px-5 py-3 text-sm font-semibold text-black transition hover:bg-[#d6b77d]"
                >
                    <Plus size={18} />
                    Add New Service
                </button>
            </div>

            <div className="grid grid-cols-1 gap-4 sm:grid-cols-3">
                {[
                    {
                        label: "Total Services",
                        value: services.length,
                        icon: Scissors,
                        color: "text-[#C6A56B]",
                    },
                    {
                        label: "Active Services",
                        value: activeCount,
                        icon: Sparkles,
                        color: "text-emerald-500",
                    },
                    {
                        label: "Average Price",
                        value: `₹${averagePrice.toLocaleString("en-IN")}`,
                        icon: IndianRupee,
                        color: "text-blue-500",
                    },
                ].map((stat) => {
                    const Icon = stat.icon;

                    return (
                        <div
                            key={stat.label}
                            className="rounded-2xl border border-[var(--border)] bg-[var(--surface)] p-5"
                        >
                            <div className="flex items-center justify-between">
                                <p className="text-sm text-[var(--muted)]">{stat.label}</p>
                                <Icon size={20} className={stat.color} />
                            </div>
                            <p className="mt-4 text-3xl font-semibold">{stat.value}</p>
                        </div>
                    );
                })}
            </div>

            <div className="rounded-2xl border border-[var(--border)] bg-[var(--surface)]">
                <div className="flex flex-col gap-4 border-b border-[var(--border)] p-5 lg:flex-row lg:items-center lg:justify-between">
                    <div>
                        <h2 className="text-lg font-semibold">Service Catalogue</h2>
                        <p className="mt-1 text-sm text-[var(--muted)]">
                            {activeCount} active · {inactiveCount} inactive
                        </p>
                    </div>

                    <div className="flex flex-col gap-3 sm:flex-row">
                        <div className="relative">
                            <Search
                                size={17}
                                className="absolute left-3 top-1/2 -translate-y-1/2 text-[var(--muted)]"
                            />
                            <input
                                value={search}
                                onChange={(e) => setSearch(e.target.value)}
                                placeholder="Search services..."
                                className="w-full rounded-xl border border-[var(--border)] bg-[var(--background)] py-2.5 pl-10 pr-4 text-sm outline-none focus:border-[#C6A56B] sm:w-64"
                            />
                        </div>

                        <select
                            value={filter}
                            onChange={(e) => setFilter(e.target.value)}
                            className="rounded-xl border border-[var(--border)] bg-[var(--background)] px-4 py-2.5 text-sm outline-none focus:border-[#C6A56B]"
                        >
                            <option value="All">All Services</option>
                            <option value="Active">Active</option>
                            <option value="Inactive">Inactive</option>
                        </select>
                    </div>
                </div>

                <div className="grid grid-cols-1 gap-4 p-5 md:grid-cols-2 2xl:grid-cols-3">
                    {filteredServices.map((service) => (
                        <article
                            key={service.id}
                            className="overflow-hidden rounded-2xl border border-[var(--border)] bg-[var(--background)]"
                        >
                            <div className="relative h-48 bg-[var(--surface)]">
                                {service.image ? (
                                    <img
                                        src={imageUrl(service.image)}
                                        alt={service.name}
                                        className="h-full w-full object-cover"
                                    />
                                ) : (
                                    <div className="flex h-full items-center justify-center text-[var(--muted)]">
                                        <ImageIcon size={35} />
                                    </div>
                                )}

                                <span
                                    className={`absolute right-3 top-3 rounded-full px-3 py-1 text-[10px] font-semibold ${service.status === "Active"
                                            ? "bg-emerald-500/90 text-white"
                                            : "bg-gray-700/90 text-white"
                                        }`}
                                >
                                    {service.status}
                                </span>

                                {service.tag && (
                                    <span className="absolute bottom-3 left-3 rounded-full bg-black/70 px-3 py-1 text-[10px] font-semibold uppercase tracking-wider text-[#E5C68D]">
                                        {service.tag}
                                    </span>
                                )}
                            </div>

                            <div className="space-y-4 p-5">
                                <div>
                                    <p className="text-[10px] font-semibold uppercase tracking-[0.2em] text-[#C6A56B]">
                                        {service.category}
                                    </p>
                                    <h3 className="mt-2 text-lg font-semibold">
                                        {service.name}
                                    </h3>
                                    <p className="mt-2 line-clamp-2 min-h-10 text-sm leading-5 text-[var(--muted)]">
                                        {service.description || "No description provided."}
                                    </p>
                                </div>

                                <div className="flex items-center justify-between border-t border-[var(--border)] pt-4">
                                    <div>
                                        <p className="text-xs text-[var(--muted)]">Starting Price</p>
                                        <p className="mt-1 text-xl font-semibold">
                                            ₹{service.price.toLocaleString("en-IN")}
                                        </p>
                                    </div>
                                    <div className="text-right">
                                        <p className="text-xs text-[var(--muted)]">Duration</p>
                                        <p className="mt-2 flex items-center justify-end gap-1 text-sm">
                                            <Clock3 size={14} />
                                            {service.duration}
                                        </p>
                                    </div>
                                </div>

                                <div className="flex flex-wrap gap-2">
                                    <button
                                        onClick={() => openEditModal(service)}
                                        className="flex flex-1 items-center justify-center gap-2 rounded-lg border border-[var(--border)] px-3 py-2.5 text-xs font-medium transition hover:border-[#C6A56B] hover:text-[#C6A56B]"
                                    >
                                        <Pencil size={14} />
                                        Edit
                                    </button>

                                    <button
                                        onClick={() => toggleStatus(service)}
                                        title={service.status === "Active" ? "Deactivate" : "Activate"}
                                        className="rounded-lg border border-[var(--border)] px-3 py-2.5 transition hover:border-[#C6A56B] hover:text-[#C6A56B]"
                                    >
                                        {service.status === "Active" ? (
                                            <EyeOff size={15} />
                                        ) : (
                                            <Eye size={15} />
                                        )}
                                    </button>

                                    <button
                                        onClick={() => setDeletingService(service)}
                                        className="rounded-lg border border-[var(--border)] px-3 py-2.5 text-red-500 transition hover:border-red-500"
                                        title="Delete service"
                                    >
                                        <Trash2 size={15} />
                                    </button>
                                </div>
                            </div>
                        </article>
                    ))}

                    {filteredServices.length === 0 && (
                        <div className="col-span-full py-16 text-center">
                            <Scissors
                                size={36}
                                className="mx-auto mb-3 text-[var(--muted)]"
                            />
                            <p className="font-medium">No services found</p>
                            <p className="mt-1 text-sm text-[var(--muted)]">
                                Try another search or add a new service.
                            </p>
                        </div>
                    )}
                </div>
            </div>

            {modalOpen && (
                <div
                    className="fixed inset-0 z-[100] flex items-center justify-center bg-black/70 p-3 backdrop-blur-sm sm:p-6"
                    onMouseDown={(e) => {
                        if (e.target === e.currentTarget) closeModal();
                    }}
                >
                    <div className="max-h-[92vh] w-full max-w-2xl overflow-y-auto rounded-2xl border border-[var(--border)] bg-[var(--surface)] shadow-2xl">
                        <div className="sticky top-0 z-10 flex items-center justify-between border-b border-[var(--border)] bg-[var(--surface)] p-5">
                            <div>
                                <h2 className="text-lg font-semibold">
                                    {editingService ? "Edit Service" : "Add New Service"}
                                </h2>
                                <p className="mt-1 text-xs text-[var(--muted)]">
                                    Enter the service information below.
                                </p>
                            </div>
                            <button
                                onClick={closeModal}
                                className="rounded-lg p-2 hover:bg-[var(--background)]"
                            >
                                <X size={19} />
                            </button>
                        </div>

                        <form onSubmit={handleSubmit} className="space-y-5 p-5">
                            <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
                                <div className="sm:col-span-2">
                                    <label className="mb-2 block text-sm font-medium">
                                        Service Name *
                                    </label>
                                    <input
                                        required
                                        value={form.name}
                                        onChange={(e) => setForm({ ...form, name: e.target.value })}
                                        placeholder="e.g. Premium Nail Extensions"
                                        className="w-full rounded-xl border border-[var(--border)] bg-[var(--background)] px-4 py-3 text-sm outline-none focus:border-[#C6A56B]"
                                    />
                                </div>

                                <div>
                                    <label className="mb-2 block text-sm font-medium">
                                        Category *
                                    </label>
                                    <select
                                        value={form.category}
                                        onChange={(e) => setForm({ ...form, category: e.target.value })}
                                        className="w-full rounded-xl border border-[var(--border)] bg-[var(--background)] px-4 py-3 text-sm outline-none focus:border-[#C6A56B]"
                                    >
                                        {categories.map((category) => (
                                            <option key={category} value={category}>
                                                {category}
                                            </option>
                                        ))}
                                    </select>
                                </div>

                                <div>
                                    <label className="mb-2 block text-sm font-medium">
                                        Price (₹) *
                                    </label>
                                    <input
                                        required
                                        type="number"
                                        min="1"
                                        value={form.price}
                                        onChange={(e) => setForm({ ...form, price: e.target.value })}
                                        placeholder="799"
                                        className="w-full rounded-xl border border-[var(--border)] bg-[var(--background)] px-4 py-3 text-sm outline-none focus:border-[#C6A56B]"
                                    />
                                </div>

                                <div>
                                    <label className="mb-2 block text-sm font-medium">
                                        Duration *
                                    </label>
                                    <input
                                        required
                                        value={form.duration}
                                        onChange={(e) => setForm({ ...form, duration: e.target.value })}
                                        placeholder="45–60 min"
                                        className="w-full rounded-xl border border-[var(--border)] bg-[var(--background)] px-4 py-3 text-sm outline-none focus:border-[#C6A56B]"
                                    />
                                </div>

                                <div>
                                    <label className="mb-2 block text-sm font-medium">
                                        Badge / Tag
                                    </label>
                                    <input
                                        value={form.tag}
                                        onChange={(e) => setForm({ ...form, tag: e.target.value })}
                                        placeholder="Bestseller"
                                        className="w-full rounded-xl border border-[var(--border)] bg-[var(--background)] px-4 py-3 text-sm outline-none focus:border-[#C6A56B]"
                                    />
                                </div>

                                <div className="sm:col-span-2">
                                    <label className="mb-2 block text-sm font-medium">
                                        Description
                                    </label>
                                    <textarea
                                        rows={3}
                                        value={form.description}
                                        onChange={(e) => setForm({ ...form, description: e.target.value })}
                                        placeholder="Describe this salon service..."
                                        className="w-full resize-none rounded-xl border border-[var(--border)] bg-[var(--background)] px-4 py-3 text-sm outline-none focus:border-[#C6A56B]"
                                    />
                                </div>

                                <div className="sm:col-span-2">
                                    <label className="mb-2 block text-sm font-medium">
                                        Image URL or Unsplash Photo ID
                                    </label>
                                    <input
                                        value={form.image}
                                        onChange={(e) => setForm({ ...form, image: e.target.value })}
                                        placeholder="photo-1604654894610-df63bc536371"
                                        className="w-full rounded-xl border border-[var(--border)] bg-[var(--background)] px-4 py-3 text-sm outline-none focus:border-[#C6A56B]"
                                    />
                                    <p className="mt-2 text-xs text-[var(--muted)]">
                                        Paste a full image URL or an Unsplash photo ID.
                                    </p>
                                </div>

                                <div>
                                    <label className="mb-2 block text-sm font-medium">
                                        Availability
                                    </label>
                                    <select
                                        value={form.status}
                                        onChange={(e) => setForm({ ...form, status: e.target.value as ServiceStatus })}
                                        className="w-full rounded-xl border border-[var(--border)] bg-[var(--background)] px-4 py-3 text-sm outline-none focus:border-[#C6A56B]"
                                    >
                                        <option value="Active">Active</option>
                                        <option value="Inactive">Inactive</option>
                                    </select>
                                </div>
                            </div>

                            <div className="flex flex-col-reverse justify-end gap-3 border-t border-[var(--border)] pt-5 sm:flex-row">
                                <button
                                    type="button"
                                    onClick={closeModal}
                                    className="rounded-xl border border-[var(--border)] px-5 py-3 text-sm font-medium hover:border-[#C6A56B]"
                                >
                                    Cancel
                                </button>
                                <button
                                    type="submit"
                                    className="rounded-xl bg-[#C6A56B] px-6 py-3 text-sm font-semibold text-black hover:bg-[#d6b77d]"
                                >
                                    {editingService ? "Save Changes" : "Create Service"}
                                </button>
                            </div>
                        </form>
                    </div>
                </div>
            )}

            {deletingService && (
                <div className="fixed inset-0 z-[110] flex items-center justify-center bg-black/70 p-4 backdrop-blur-sm">
                    <div className="w-full max-w-md rounded-2xl border border-[var(--border)] bg-[var(--surface)] p-6 shadow-2xl">
                        <div className="mb-4 flex h-12 w-12 items-center justify-center rounded-full bg-red-500/10 text-red-500">
                            <Trash2 size={22} />
                        </div>
                        <h2 className="text-lg font-semibold">Delete Service?</h2>
                        <p className="mt-2 text-sm leading-6 text-[var(--muted)]">
                            Are you sure you want to delete{" "}
                            <strong className="text-[var(--foreground)]">
                                {deletingService.name}
                            </strong>
                            ? This action cannot be undone.
                        </p>
                        <div className="mt-6 flex flex-col-reverse gap-3 sm:flex-row sm:justify-end">
                            <button
                                onClick={() => setDeletingService(null)}
                                className="rounded-xl border border-[var(--border)] px-5 py-2.5 text-sm"
                            >
                                Keep Service
                            </button>
                            <button
                                onClick={confirmDelete}
                                className="rounded-xl bg-red-500 px-5 py-2.5 text-sm font-semibold text-white hover:bg-red-600"
                            >
                                Delete Service
                            </button>
                        </div>
                    </div>
                </div>
            )}
        </div>
    );
}
