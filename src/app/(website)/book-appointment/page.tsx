
"use client";

import { useEffect, useState } from "react";
import { Formik, Form, Field, ErrorMessage } from "formik";
import * as Yup from "yup";
import { motion } from "motion/react";
import {
    CalendarDays,
    Clock3,
    CheckCircle2,
    Sparkles,
    ArrowRight,
} from "lucide-react";
import toast from "react-hot-toast";
import { createAppointment } from "@/lib/appointments";
import { getCustomerSession } from "@/lib/customer-auth";

const services = [
    { name: "Signature Manicure", price: 799, duration: "45–60 min" },
    { name: "Luxury Nail Extensions", price: 1499, duration: "90–120 min" },
    { name: "Creative Nail Art", price: 499, duration: "30–60 min" },
    { name: "Luxury Pedicure", price: 999, duration: "50–70 min" },
    { name: "Gel Polish", price: 699, duration: "40–50 min" },
    { name: "Bridal Nail Experience", price: 2499, duration: "90–150 min" },
];

const timeSlots = [
    "10:00 AM", "11:00 AM", "12:00 PM", "01:00 PM",
    "02:00 PM", "03:00 PM", "04:00 PM", "05:00 PM", "06:00 PM",
];

const schema = Yup.object({
    name: Yup.string().trim().min(2, "Please enter your full name").required("Name is required"),
    email: Yup.string().email("Enter a valid email").required("Email is required"),
    phone: Yup.string().matches(/^[6-9]\d{9}$/, "Enter a valid 10-digit mobile number").required("Phone is required"),
    service: Yup.string().required("Please select a service"),
    date: Yup.string().required("Please select a date"),
    time: Yup.string().required("Please select a time"),
    notes: Yup.string().max(500, "Maximum 500 characters"),
});

type BookingValues = {
    name: string;
    email: string;
    phone: string;
    service: string;
    date: string;
    time: string;
    notes: string;
};

const inputClass =
    "mt-2 w-full border border-[var(--border)] bg-[var(--background)] px-4 py-4 text-sm text-[var(--foreground)] outline-none transition placeholder:text-[var(--muted)] focus:border-[#C6A56B]";

function ErrorText({ name }: { name: string }) {
    return (
        <ErrorMessage name={name}>
            {(message) => <p className="mt-2 text-xs text-red-400">{message}</p>}
        </ErrorMessage>
    );
}

export default function BookAppointmentPage() {
    const [minDate, setMinDate] = useState("");

    useEffect(() => {
        const date = new Date();
        date.setMinutes(date.getMinutes() - date.getTimezoneOffset());

        setMinDate(date.toISOString().split("T")[0]);
    }, []);

    const initialValues: BookingValues = {
        name: "",
        email: "",
        phone: "",
        service: "",
        date: "",
        time: "",
        notes: "",
    };

    const handleBooking = (
        values: BookingValues,
        { resetForm }: { resetForm: () => void }
    ) => {
        try {
            const customer = getCustomerSession();

            const actor = customer
                ? {
                    id: customer.id,
                    name: customer.name,
                    email: customer.email,
                    role: "Customer" as const,
                }
                : {
                    id: `guest-${values.email.toLowerCase().trim()}`,
                    name: values.name.trim(),
                    email: values.email.toLowerCase().trim(),
                    role: "Customer" as const,
                };

            createAppointment(
                {
                    ...values,
                    name: values.name.trim(),
                    email: values.email.toLowerCase().trim(),
                    status: "Pending",
                    source: "Website",
                },
                actor
            );

            toast.success("Appointment request saved successfully!");
            resetForm();
        } catch (error) {
            console.error("Booking save error:", error);
            toast.error("Unable to save booking. Please try again.");
        }
    };

    return (
        <main className="min-h-screen bg-[var(--background)] text-[var(--foreground)]">
            <section className="relative overflow-hidden bg-[#191919] px-6 py-24 text-center sm:py-32">
                <div className="absolute left-1/2 top-0 h-72 w-72 -translate-x-1/2 rounded-full bg-[#C6A56B]/10 blur-[100px]" />
                <div className="relative mx-auto max-w-3xl">
                    <Sparkles className="mx-auto mb-6 text-[#C6A56B]" size={30} />
                    <p className="mb-5 text-xs font-semibold tracking-[0.35em] text-[#C6A56B]">
                        YOUR BEAUTY MOMENT AWAITS
                    </p>
                    <h1 className="font-serif text-5xl text-white sm:text-7xl">
                        Book an <span className="italic text-[#D9A7A7]">Appointment</span>
                    </h1>
                    <p className="mx-auto mt-6 max-w-xl text-sm leading-8 text-white/60">
                        Choose your favourite service, pick a time and let us take care
                        of the rest.
                    </p>
                </div>
            </section>

            <section className="mx-auto grid max-w-7xl gap-10 px-6 py-20 lg:grid-cols-[0.75fr_1.25fr] lg:px-10">
                <motion.aside
                    initial={{ opacity: 0, x: -25 }}
                    whileInView={{ opacity: 1, x: 0 }}
                    viewport={{ once: true }}
                    className="h-fit bg-[var(--surface)] p-8 lg:sticky lg:top-28"
                >
                    <p className="text-xs font-semibold tracking-[0.3em] text-[#C6A56B]">
                        YOUR VISIT
                    </p>
                    <h2 className="mt-5 font-serif text-3xl">A little time for yourself.</h2>
                    <p className="mt-5 text-sm leading-7 text-[var(--muted)]">
                        Tell us what you have in mind. Your appointment request will be
                        saved in this demo experience.
                    </p>

                    <div className="mt-9 space-y-6">
                        <div className="flex gap-4">
                            <CalendarDays className="shrink-0 text-[#C6A56B]" />
                            <div>
                                <p className="font-medium">Choose your date</p>
                                <p className="mt-1 text-xs text-[var(--muted)]">Select a convenient day.</p>
                            </div>
                        </div>
                        <div className="flex gap-4">
                            <Clock3 className="shrink-0 text-[#C6A56B]" />
                            <div>
                                <p className="font-medium">Pick your time</p>
                                <p className="mt-1 text-xs text-[var(--muted)]">Choose from demo time slots.</p>
                            </div>
                        </div>
                        <div className="flex gap-4">
                            <CheckCircle2 className="shrink-0 text-[#C6A56B]" />
                            <div>
                                <p className="font-medium">Request received</p>
                                <p className="mt-1 text-xs text-[var(--muted)]">Your request is saved locally.</p>
                            </div>
                        </div>
                    </div>

                    <div className="mt-9 border-t border-[var(--border)] pt-6">
                        <p className="text-xs leading-6 text-[var(--muted)]">
                            Demo only: this form does not confirm real availability or send
                            a notification to salon staff.
                        </p>
                    </div>
                </motion.aside>

                <motion.div
                    initial={{ opacity: 0, y: 25 }}
                    whileInView={{ opacity: 1, y: 0 }}
                    viewport={{ once: true }}
                    className="border border-[var(--border)] bg-[var(--surface)] p-6 sm:p-10"
                >
                    <div className="mb-9">
                        <p className="text-xs font-semibold tracking-[0.3em] text-[#C6A56B]">
                            APPOINTMENT DETAILS
                        </p>
                        <h2 className="mt-3 font-serif text-3xl sm:text-4xl">
                            Let's make it special.
                        </h2>
                    </div>

                    <Formik
                        initialValues={initialValues}
                        validationSchema={schema}
                        onSubmit={handleBooking}
                    >
                        {({ values, isSubmitting }) => {
                            const selectedService = services.find((s) => s.name === values.service);

                            return (
                                <Form className="space-y-7">
                                    <div>
                                        <h3 className="mb-5 text-sm font-semibold tracking-wider">01 — YOUR DETAILS</h3>
                                        <div className="grid gap-5 sm:grid-cols-2">
                                            <label className="text-xs text-[var(--muted)]">
                                                Full Name *
                                                <Field name="name" placeholder="Your full name" className={inputClass} />
                                                <ErrorText name="name" />
                                            </label>
                                            <label className="text-xs text-[var(--muted)]">
                                                Email Address *
                                                <Field name="email" type="email" placeholder="you@example.com" className={inputClass} />
                                                <ErrorText name="email" />
                                            </label>
                                            <label className="text-xs text-[var(--muted)] sm:col-span-2">
                                                Mobile Number *
                                                <Field name="phone" inputMode="numeric" maxLength={10} placeholder="10-digit mobile number" className={inputClass} />
                                                <ErrorText name="phone" />
                                            </label>
                                        </div>
                                    </div>

                                    <div className="border-t border-[var(--border)] pt-7">
                                        <h3 className="mb-5 text-sm font-semibold tracking-wider">02 — SELECT YOUR SERVICE</h3>
                                        <label className="text-xs text-[var(--muted)]">
                                            Choose a Service *
                                            <Field as="select" name="service" className={inputClass}>
                                                <option value="">Select a service</option>
                                                {services.map((service) => (
                                                    <option key={service.name} value={service.name}>
                                                        {service.name} — ₹{service.price}
                                                    </option>
                                                ))}
                                            </Field>
                                            <ErrorText name="service" />
                                        </label>

                                        {selectedService && (
                                            <div className="mt-4 flex items-center justify-between border border-[#C6A56B]/40 bg-[#C6A56B]/5 p-4">
                                                <div>
                                                    <p className="text-sm font-medium">{selectedService.name}</p>
                                                    <p className="mt-1 text-xs text-[var(--muted)]">{selectedService.duration}</p>
                                                </div>
                                                <p className="font-semibold text-[#C6A56B]">₹{selectedService.price}</p>
                                            </div>
                                        )}
                                    </div>

                                    <div className="border-t border-[var(--border)] pt-7">
                                        <h3 className="mb-5 text-sm font-semibold tracking-wider">03 — DATE & TIME</h3>
                                        <div className="grid gap-5 sm:grid-cols-2">
                                            <label className="text-xs text-[var(--muted)]">
                                                Appointment Date *
                                                <Field type="date" name="date" min={minDate} className={inputClass} />
                                                <ErrorText name="date" />
                                            </label>
                                            <label className="text-xs text-[var(--muted)]">
                                                Preferred Time *
                                                <Field as="select" name="time" className={inputClass}>
                                                    <option value="">Select time</option>
                                                    {timeSlots.map((time) => <option key={time}>{time}</option>)}
                                                </Field>
                                                <ErrorText name="time" />
                                            </label>
                                        </div>
                                    </div>

                                    <div className="border-t border-[var(--border)] pt-7">
                                        <h3 className="mb-5 text-sm font-semibold tracking-wider">04 — ANY SPECIAL REQUEST?</h3>
                                        <Field
                                            as="textarea"
                                            name="notes"
                                            rows={4}
                                            placeholder="Tell us about your preferred style or any special request..."
                                            className={inputClass}
                                        />
                                        <ErrorText name="notes" />
                                    </div>

                                    <button
                                        type="submit"
                                        disabled={isSubmitting}
                                        className="flex w-full items-center justify-center gap-3 bg-[#C6A56B] px-7 py-5 text-sm font-semibold text-black transition hover:bg-[#d8bb87] disabled:opacity-50"
                                    >
                                        Submit Appointment Request <ArrowRight size={18} />
                                    </button>
                                </Form>
                            );
                        }}
                    </Formik>
                </motion.div>
            </section>
        </main>
    );
}
