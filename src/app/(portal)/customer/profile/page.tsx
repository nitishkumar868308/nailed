
"use client";

import { useEffect, useState } from "react";
import { Formik, Form, Field, ErrorMessage } from "formik";
import * as Yup from "yup";
import type { ElementType } from "react";
import {
    UserRound,
    Mail,
    Phone,
    CalendarDays,
    MapPin,
    Save,
    ShieldCheck,
    Camera,
    Sparkles,
    RotateCcw,
} from "lucide-react";
import toast from "react-hot-toast";

type CustomerProfile = {
    fullName: string;
    email: string;
    phone: string;
    birthday: string;
    gender: string;
    address: string;
    city: string;
    postalCode: string;
};

const STORAGE_KEY = "nailed-it-customer-profile";

const initialProfile: CustomerProfile = {
    fullName: "Jessica Davis",
    email: "jessica.davis@example.com",
    phone: "+91 98765 43210",
    birthday: "1998-06-15",
    gender: "Female",
    address: "42, Green Park Extension",
    city: "New Delhi",
    postalCode: "110016",
};

const validationSchema = Yup.object({
    fullName: Yup.string()
        .trim()
        .min(3, "Name must be at least 3 characters")
        .required("Full name is required"),
    email: Yup.string()
        .email("Enter a valid email address")
        .required("Email is required"),
    phone: Yup.string()
        .matches(/^[+]?[0-9\s-]{10,16}$/, "Enter a valid phone number")
        .required("Phone number is required"),
    birthday: Yup.string().required("Birthday is required"),
    gender: Yup.string().required("Please select your gender"),
    address: Yup.string().required("Address is required"),
    city: Yup.string().required("City is required"),
    postalCode: Yup.string()
        .matches(/^[0-9]{5,6}$/, "Enter a valid postal code")
        .required("Postal code is required"),
});

const inputClass =
    "w-full rounded-xl border border-[var(--border)] bg-[var(--background)] py-3.5 pl-11 pr-4 text-sm text-[var(--foreground)] outline-none transition placeholder:text-[var(--muted)] focus:border-[#C6A56B]/60 disabled:cursor-not-allowed disabled:opacity-50";

const labelClass =
    "mb-2 block text-sm font-medium text-[var(--foreground)]";

const cardClass =
    "rounded-2xl border border-[var(--border)] bg-[var(--surface)]";

const primaryText = "text-[var(--foreground)]";
const mutedText = "text-[var(--muted)]";

function ProfileField({
    label,
    name,
    placeholder,
    icon: Icon,
    type = "text",
    disabled = false,
}: {
    label: string;
    name: string;
    placeholder: string;
    icon: ElementType;
    type?: string;
    disabled?: boolean;
}) {
    return (
        <div>
            <label htmlFor={name} className={labelClass}>
                {label}
            </label>

            <div className="relative">
                <Icon
                    size={17}
                    className="absolute left-4 top-1/2 -translate-y-1/2 text-[var(--muted)]"
                />

                <Field
                    id={name}
                    name={name}
                    type={type}
                    placeholder={placeholder}
                    disabled={disabled}
                    className={`${inputClass} ${type === "date" ? "pr-3" : ""
                        }`}
                />
            </div>

            <ErrorMessage
                name={name}
                component="p"
                className="mt-1.5 text-xs text-[#D9A7A7]"
            />
        </div>
    );
}

export default function CustomerProfilePage() {
    const [profile, setProfile] = useState<CustomerProfile>(initialProfile);
    const [ready, setReady] = useState(false);

    useEffect(() => {
        try {
            const saved = localStorage.getItem(STORAGE_KEY);

            if (saved) {
                const parsed = JSON.parse(saved);

                setProfile({
                    ...initialProfile,
                    ...parsed,
                });
            } else {
                localStorage.setItem(
                    STORAGE_KEY,
                    JSON.stringify(initialProfile)
                );
            }
        } catch (error) {
            console.error("Profile loading error:", error);
            toast.error("Unable to load profile.");
        } finally {
            setReady(true);
        }
    }, []);

    const handleSave = (values: CustomerProfile) => {
        try {
            const updatedProfile = {
                ...values,
                fullName: values.fullName.trim(),
            };

            localStorage.setItem(
                STORAGE_KEY,
                JSON.stringify(updatedProfile)
            );

            setProfile(updatedProfile);
            toast.success("Profile updated successfully!");
        } catch (error) {
            console.error("Profile saving error:", error);
            toast.error("Unable to save profile.");
        }
    };

    if (!ready) {
        return (
            <div className="flex min-h-[60vh] items-center justify-center bg-[var(--background)]">
                <div className="h-10 w-10 animate-spin rounded-full border-2 border-[#C6A56B] border-t-transparent" />
            </div>
        );
    }

    const initials = profile.fullName
        .split(" ")
        .filter(Boolean)
        .map((part) => part[0])
        .join("")
        .slice(0, 2)
        .toUpperCase();

    return (
        <div className="mx-auto w-full max-w-[1200px] space-y-7 bg-[var(--background)] pb-10">

            {/* Heading */}
            <div>
                <div className="mb-3 flex items-center gap-2 text-xs font-semibold uppercase tracking-[0.22em] text-[#C6A56B]">
                    <UserRound size={15} />
                    Account information
                </div>

                <h1 className={`text-3xl font-semibold tracking-tight sm:text-4xl ${primaryText}`}>
                    My Profile<span className="text-[#C6A56B]">.</span>
                </h1>

                <p className={`mt-2 text-sm ${mutedText}`}>
                    Manage your personal information and keep your account up to date.
                </p>
            </div>

            {/* Profile overview */}
            <div className={`relative overflow-hidden rounded-3xl p-6 sm:p-8 ${cardClass}`}>
                <div className="absolute -right-20 -top-28 h-72 w-72 rounded-full border border-[#C6A56B]/10" />
                <div className="absolute -right-10 -top-16 h-52 w-52 rounded-full border border-[#C6A56B]/10" />

                <div className="relative flex flex-col gap-6 sm:flex-row sm:items-center">
                    <div className="relative w-fit">
                        <div className="flex h-24 w-24 items-center justify-center rounded-full border-2 border-[#C6A56B]/50 bg-gradient-to-br from-[#C6A56B] to-[#765C36] text-3xl font-semibold text-[#111111]">
                            {initials || "JD"}
                        </div>

                        <div className="absolute -bottom-1 -right-1 flex h-9 w-9 items-center justify-center rounded-full border-4 border-[var(--surface)] bg-[#C6A56B] text-[#111111]">
                            <Camera size={15} />
                        </div>
                    </div>

                    <div>
                        <div className="flex flex-wrap items-center gap-2">
                            <h2 className={`text-2xl font-semibold ${primaryText}`}>
                                {profile.fullName}
                            </h2>

                            <span className="inline-flex items-center gap-1 rounded-full border border-[#C6A56B]/25 bg-[#C6A56B]/10 px-3 py-1 text-[10px] font-semibold uppercase tracking-wider text-[#C6A56B]">
                                <ShieldCheck size={12} />
                                Demo Account
                            </span>
                        </div>

                        <p className={`mt-2 text-sm ${mutedText}`}>
                            {profile.email}
                        </p>

                        <p className={`mt-1 text-xs ${mutedText}`}>
                            Customer since December 2026
                        </p>
                    </div>
                </div>
            </div>

            {/* Form */}
            <Formik
                initialValues={profile}
                enableReinitialize
                validationSchema={validationSchema}
                onSubmit={handleSave}
            >
                {({ isSubmitting, dirty, resetForm }) => (
                    <Form className="space-y-6">

                        {/* Personal details */}
                        <section className={`${cardClass} p-5 sm:p-7`}>
                            <div className="mb-6 flex items-center gap-3">
                                <div className="flex h-11 w-11 items-center justify-center rounded-xl bg-[#C6A56B]/10 text-[#C6A56B]">
                                    <UserRound size={20} />
                                </div>

                                <div>
                                    <h2 className={`font-semibold ${primaryText}`}>
                                        Personal Information
                                    </h2>
                                    <p className={`mt-1 text-xs ${mutedText}`}>
                                        Your basic personal details
                                    </p>
                                </div>
                            </div>

                            <div className="grid grid-cols-1 gap-5 md:grid-cols-2">
                                <ProfileField
                                    label="Full Name"
                                    name="fullName"
                                    placeholder="Enter your full name"
                                    icon={UserRound}
                                />

                                <ProfileField
                                    label="Email Address"
                                    name="email"
                                    placeholder="Enter your email"
                                    icon={Mail}
                                    type="email"
                                />

                                <ProfileField
                                    label="Phone Number"
                                    name="phone"
                                    placeholder="Enter your phone number"
                                    icon={Phone}
                                />

                                <ProfileField
                                    label="Date of Birth"
                                    name="birthday"
                                    placeholder="Select your birthday"
                                    icon={CalendarDays}
                                    type="date"
                                />

                                <div>
                                    <label htmlFor="gender" className={labelClass}>
                                        Gender
                                    </label>

                                    <Field
                                        as="select"
                                        id="gender"
                                        name="gender"
                                        className="w-full rounded-xl border border-[var(--border)] bg-[var(--background)] px-4 py-3.5 text-sm text-[var(--foreground)] outline-none transition focus:border-[#C6A56B]/60"
                                    >
                                        <option value="">Select gender</option>
                                        <option value="Female">Female</option>
                                        <option value="Male">Male</option>
                                        <option value="Other">Other</option>
                                        <option value="Prefer not to say">
                                            Prefer not to say
                                        </option>
                                    </Field>

                                    <ErrorMessage
                                        name="gender"
                                        component="p"
                                        className="mt-1.5 text-xs text-[#D9A7A7]"
                                    />
                                </div>
                            </div>
                        </section>

                        {/* Address */}
                        <section className={`${cardClass} p-5 sm:p-7`}>
                            <div className="mb-6 flex items-center gap-3">
                                <div className="flex h-11 w-11 items-center justify-center rounded-xl bg-[#D9A7A7]/10 text-[#D9A7A7]">
                                    <MapPin size={20} />
                                </div>

                                <div>
                                    <h2 className={`font-semibold ${primaryText}`}>
                                        Address Details
                                    </h2>
                                    <p className={`mt-1 text-xs ${mutedText}`}>
                                        Your residential address
                                    </p>
                                </div>
                            </div>

                            <div className="grid grid-cols-1 gap-5 md:grid-cols-2">
                                <div className="md:col-span-2">
                                    <ProfileField
                                        label="Street Address"
                                        name="address"
                                        placeholder="House number, street, area"
                                        icon={MapPin}
                                    />
                                </div>

                                <ProfileField
                                    label="City"
                                    name="city"
                                    placeholder="Enter your city"
                                    icon={MapPin}
                                />

                                <ProfileField
                                    label="Postal Code"
                                    name="postalCode"
                                    placeholder="Enter postal code"
                                    icon={MapPin}
                                />
                            </div>
                        </section>

                        {/* Save actions */}
                        <div className="flex flex-col-reverse justify-end gap-3 sm:flex-row">
                            <button
                                type="button"
                                onClick={() => resetForm()}
                                disabled={!dirty}
                                className="inline-flex items-center justify-center gap-2 rounded-xl border border-[var(--border)] px-6 py-3.5 text-sm font-semibold text-[var(--muted)] transition hover:border-[#C6A56B]/40 hover:text-[var(--foreground)] disabled:cursor-not-allowed disabled:opacity-40"
                            >
                                <RotateCcw size={16} />
                                Discard Changes
                            </button>

                            <button
                                type="submit"
                                disabled={isSubmitting || !dirty}
                                className="inline-flex items-center justify-center gap-2 rounded-xl bg-[#C6A56B] px-7 py-3.5 text-sm font-bold text-[#111111] transition hover:bg-[#d8b97e] disabled:cursor-not-allowed disabled:opacity-50"
                            >
                                <Save size={17} />
                                Save Changes
                            </button>
                        </div>
                    </Form>
                )}
            </Formik>

            {/* Account note */}
            <div className="flex gap-3 rounded-2xl border border-[#C6A56B]/15 bg-[#C6A56B]/[0.05] p-5">
                <Sparkles
                    size={21}
                    className="mt-0.5 shrink-0 text-[#C6A56B]"
                />

                <div>
                    <p className={`text-sm font-semibold ${primaryText}`}>
                        Your information stays on this device.
                    </p>
                    <p className={`mt-1 text-xs leading-5 ${mutedText}`}>
                        This is a local demo profile. Your changes are saved in this
                        browser&apos;s LocalStorage and are not uploaded to a server.
                    </p>
                </div>
            </div>
        </div>
    );
}
