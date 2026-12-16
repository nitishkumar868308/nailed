
"use client";

import { useEffect, useMemo, useState, type FormEvent } from "react";
import {
    Plus, Search, Users, UserCheck, UserX, Pencil,
    X, Mail, Phone, BriefcaseBusiness, Power,
} from "lucide-react";
import toast from "react-hot-toast";
import {
    getStaffMembers,
    addStaffMember,
    updateStaffMember,
    subscribeToStaff,
    type StaffMember,
    type StaffStatus,
} from "@/lib/staff";

const emptyForm = {
    name: "",
    email: "",
    phone: "",
    specialty: "",
};

const inputClass =
    "mt-2 w-full border border-[var(--border)] bg-[var(--background)] px-4 py-3 text-sm text-[var(--foreground)] outline-none focus:border-[#C6A56B]";

export default function AdminStaffPage() {
    const [staff, setStaff] = useState<StaffMember[]>([]);
    const [search, setSearch] = useState("");
    const [filter, setFilter] = useState<"All" | StaffStatus>("All");
    const [modalOpen, setModalOpen] = useState(false);
    const [editing, setEditing] = useState<StaffMember | null>(null);
    const [form, setForm] = useState(emptyForm);

    useEffect(() => {
        const refresh = () => setStaff(getStaffMembers());
        refresh();
        return subscribeToStaff(refresh);
    }, []);

    const activeCount = staff.filter((item) => item.status === "Active").length;
    const inactiveCount = staff.length - activeCount;

    const filtered = useMemo(() => {
        const query = search.trim().toLowerCase();

        return staff.filter((item) => {
            const matchesSearch =
                !query ||
                item.name.toLowerCase().includes(query) ||
                item.email.toLowerCase().includes(query) ||
                item.phone.includes(query) ||
                item.specialty.toLowerCase().includes(query);

            return matchesSearch && (filter === "All" || item.status === filter);
        });
    }, [staff, search, filter]);

    function openCreate() {
        setEditing(null);
        setForm(emptyForm);
        setModalOpen(true);
    }

    function openEdit(member: StaffMember) {
        setEditing(member);
        setForm({
            name: member.name,
            email: member.email,
            phone: member.phone,
            specialty: member.specialty,
        });
        setModalOpen(true);
    }

    function handleSubmit(event: FormEvent<HTMLFormElement>) {
        event.preventDefault();

        const name = form.name.trim();
        const email = form.email.trim().toLowerCase();
        const phone = form.phone.trim();

        if (name.length < 2) {
            toast.error("Please enter the staff member's name.");
            return;
        }

        if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email)) {
            toast.error("Please enter a valid email.");
            return;
        }

        if (!/^[6-9]\d{9}$/.test(phone)) {
            toast.error("Enter a valid 10-digit mobile number.");
            return;
        }

        const duplicate = staff.some(
            (item) =>
                item.email.toLowerCase() === email &&
                item.id !== editing?.id
        );

        if (duplicate) {
            toast.error("This email is already registered.");
            return;
        }

        if (editing) {
            updateStaffMember(editing.id, {
                name,
                email,
                phone,
                specialty: form.specialty.trim() || "General",
            });
            toast.success("Staff details updated.");
        } else {
            addStaffMember({
                name,
                email,
                phone,
                specialty: form.specialty.trim() || "General",
                status: "Active",
            });
            toast.success("Staff member added successfully.");
        }

        setModalOpen(false);
        setEditing(null);
        setForm(emptyForm);
    }

    function toggleStatus(member: StaffMember) {
        const nextStatus: StaffStatus =
            member.status === "Active" ? "Inactive" : "Active";

        updateStaffMember(member.id, { status: nextStatus });
        toast.success(`${member.name} is now ${nextStatus.toLowerCase()}.`);
    }

    return (
        <div className="space-y-8">
            <div className="flex flex-col justify-between gap-4 sm:flex-row sm:items-end">
                <div>
                    <p className="text-[10px] font-semibold tracking-[0.3em] text-[#C6A56B]">
                        TEAM MANAGEMENT
                    </p>
                    <h1 className="mt-3 font-serif text-3xl sm:text-4xl">
                        Staff Members
                    </h1>
                    <p className="mt-3 text-sm text-[var(--muted)]">
                        Manage your studio team and their account details.
                    </p>
                </div>

                <button
                    onClick={openCreate}
                    className="inline-flex items-center justify-center gap-2 bg-[#C6A56B] px-5 py-3 text-sm font-semibold text-[#111] hover:bg-[#d8bb87]"
                >
                    <Plus size={17} /> Add Staff Member
                </button>
            </div>

            <div className="grid gap-4 sm:grid-cols-3">
                {[
                    { label: "Total Team Members", value: staff.length, icon: Users },
                    { label: "Active Members", value: activeCount, icon: UserCheck },
                    { label: "Inactive Members", value: inactiveCount, icon: UserX },
                ].map((item) => {
                    const Icon = item.icon;
                    return (
                        <div key={item.label} className="border border-[var(--border)] bg-[var(--surface)] p-5">
                            <div className="flex items-center justify-between">
                                <p className="text-xs text-[var(--muted)]">{item.label}</p>
                                <Icon size={20} className="text-[#C6A56B]" />
                            </div>
                            <p className="mt-3 text-3xl font-semibold">{item.value}</p>
                        </div>
                    );
                })}
            </div>

            <section className="border border-[var(--border)] bg-[var(--surface)] p-4 sm:p-5">
                <div className="flex flex-col gap-4 sm:flex-row">
                    <div className="relative flex-1">
                        <Search size={17} className="absolute left-4 top-1/2 -translate-y-1/2 text-[var(--muted)]" />
                        <input
                            value={search}
                            onChange={(event) => setSearch(event.target.value)}
                            placeholder="Search by name, email, phone or speciality..."
                            className="w-full border border-[var(--border)] bg-[var(--background)] py-3 pl-11 pr-4 text-sm outline-none focus:border-[#C6A56B]"
                        />
                    </div>

                    <select
                        value={filter}
                        onChange={(event) => setFilter(event.target.value as typeof filter)}
                        className="border border-[var(--border)] bg-[var(--background)] px-4 py-3 text-sm text-[var(--foreground)] outline-none"
                    >
                        <option value="All">All Members</option>
                        <option value="Active">Active</option>
                        <option value="Inactive">Inactive</option>
                    </select>
                </div>
            </section>

            <section className="border border-[var(--border)] bg-[var(--surface)]">
                <div className="border-b border-[var(--border)] px-5 py-5">
                    <h2 className="font-serif text-xl">Your Team</h2>
                    <p className="mt-1 text-xs text-[var(--muted)]">
                        {filtered.length} member(s)
                    </p>
                </div>

                {filtered.length === 0 ? (
                    <div className="px-6 py-16 text-center">
                        <Users size={30} className="mx-auto text-[#C6A56B]" />
                        <h3 className="mt-4 font-serif text-xl">No staff members found</h3>
                        <p className="mt-2 text-sm text-[var(--muted)]">
                            Add a team member or change your search.
                        </p>
                    </div>
                ) : (
                    <div className="grid gap-4 p-4 sm:grid-cols-2 xl:grid-cols-3">
                        {filtered.map((member) => (
                            <article key={member.id} className="border border-[var(--border)] p-5">
                                <div className="flex items-start justify-between gap-3">
                                    <div className="flex h-12 w-12 items-center justify-center rounded-full bg-[#C6A56B]/15 font-semibold text-[#C6A56B]">
                                        {member.name.split(" ").map((part) => part[0]).slice(0, 2).join("").toUpperCase()}
                                    </div>
                                    <span className={`border px-3 py-1 text-[10px] ${member.status === "Active" ? "border-emerald-500/30 bg-emerald-500/10 text-emerald-500" : "border-gray-500/30 bg-gray-500/10 text-gray-500"}`}>
                                        {member.status}
                                    </span>
                                </div>

                                <h3 className="mt-4 font-semibold">{member.name}</h3>
                                <p className="mt-1 text-xs text-[#C6A56B]">{member.specialty}</p>

                                <div className="mt-4 space-y-3 border-t border-[var(--border)] pt-4 text-xs text-[var(--muted)]">
                                    <p className="flex items-center gap-2 break-all">
                                        <Mail size={14} className="shrink-0" /> {member.email}
                                    </p>
                                    <p className="flex items-center gap-2">
                                        <Phone size={14} /> {member.phone}
                                    </p>
                                    <p className="flex items-center gap-2">
                                        <BriefcaseBusiness size={14} /> Joined {new Date(member.joinedAt).toLocaleDateString("en-IN")}
                                    </p>
                                </div>

                                <div className="mt-5 flex gap-2">
                                    <button
                                        onClick={() => openEdit(member)}
                                        className="flex flex-1 items-center justify-center gap-2 border border-[var(--border)] px-3 py-2.5 text-xs hover:border-[#C6A56B] hover:text-[#C6A56B]"
                                    >
                                        <Pencil size={14} /> Edit
                                    </button>
                                    <button
                                        onClick={() => toggleStatus(member)}
                                        className={`flex flex-1 items-center justify-center gap-2 border px-3 py-2.5 text-xs ${member.status === "Active" ? "border-red-500/30 text-red-400 hover:bg-red-500/10" : "border-emerald-500/30 text-emerald-500 hover:bg-emerald-500/10"}`}
                                    >
                                        <Power size={14} />
                                        {member.status === "Active" ? "Deactivate" : "Activate"}
                                    </button>
                                </div>
                            </article>
                        ))}
                    </div>
                )}
            </section>

            {modalOpen && (
                <div className="fixed inset-0 z-[100] flex items-center justify-center overflow-y-auto bg-black/75 p-4 backdrop-blur-sm">
                    <div className="my-auto w-full max-w-xl border border-[var(--border)] bg-[var(--surface)]">
                        <div className="flex items-center justify-between border-b border-[var(--border)] p-5">
                            <div>
                                <p className="text-[10px] tracking-[0.25em] text-[#C6A56B]">
                                    TEAM MANAGEMENT
                                </p>
                                <h2 className="mt-2 font-serif text-2xl">
                                    {editing ? "Edit Staff Member" : "Add Staff Member"}
                                </h2>
                            </div>
                            <button onClick={() => setModalOpen(false)} aria-label="Close">
                                <X size={20} />
                            </button>
                        </div>

                        <form onSubmit={handleSubmit} className="space-y-4 p-5">
                            <label className="block text-xs text-[var(--muted)]">
                                Full Name *
                                <input
                                    required
                                    value={form.name}
                                    onChange={(event) => setForm({ ...form, name: event.target.value })}
                                    placeholder="Staff member name"
                                    className={inputClass}
                                />
                            </label>

                            <label className="block text-xs text-[var(--muted)]">
                                Email Address *
                                <input
                                    required
                                    type="email"
                                    value={form.email}
                                    onChange={(event) => setForm({ ...form, email: event.target.value })}
                                    placeholder="staff@example.com"
                                    className={inputClass}
                                />
                            </label>

                            <label className="block text-xs text-[var(--muted)]">
                                Mobile Number *
                                <input
                                    required
                                    maxLength={10}
                                    inputMode="numeric"
                                    value={form.phone}
                                    onChange={(event) => setForm({ ...form, phone: event.target.value.replace(/\D/g, "") })}
                                    placeholder="10-digit mobile number"
                                    className={inputClass}
                                />
                            </label>

                            <label className="block text-xs text-[var(--muted)]">
                                Speciality
                                <input
                                    value={form.specialty}
                                    onChange={(event) => setForm({ ...form, specialty: event.target.value })}
                                    placeholder="e.g. Nail Art, Manicure"
                                    className={inputClass}
                                />
                            </label>

                            <div className="flex flex-col-reverse gap-3 border-t border-[var(--border)] pt-5 sm:flex-row sm:justify-end">
                                <button
                                    type="button"
                                    onClick={() => setModalOpen(false)}
                                    className="border border-[var(--border)] px-5 py-3 text-xs text-[var(--muted)]"
                                >
                                    Cancel
                                </button>
                                <button
                                    type="submit"
                                    className="bg-[#C6A56B] px-6 py-3 text-xs font-semibold text-[#111] hover:bg-[#d8bb87]"
                                >
                                    {editing ? "Save Changes" : "Add Staff Member"}
                                </button>
                            </div>
                        </form>
                    </div>
                </div>
            )}
        </div>
    );
}
