
"use client";

import { Formik, Form, Field, ErrorMessage } from "formik";
import * as Yup from "yup";
import { motion } from "motion/react";
import {
    MapPin,
    Phone,
    Mail,
    Clock,
    ArrowUpRight,
    MessageCircle,
} from "lucide-react";
import toast from "react-hot-toast";

const schema = Yup.object({
    name: Yup.string().trim().min(2, "Enter your name").required("Name is required"),
    email: Yup.string().email("Enter a valid email").required("Email is required"),
    subject: Yup.string().required("Please select a subject"),
    message: Yup.string().trim().min(10, "Please write at least 10 characters").required("Message is required"),
});

const inputClass =
    "mt-2 w-full border border-[var(--border)] bg-[var(--background)] px-4 py-4 text-sm text-[var(--foreground)] outline-none placeholder:text-[var(--muted)] focus:border-[#C6A56B]";

export default function ContactPage() {
    return (
        <main className="min-h-screen bg-[var(--background)] text-[var(--foreground)]">
            <section className="bg-[#191919] px-6 py-28 text-center sm:py-36">
                <p className="mb-5 text-xs font-semibold tracking-[0.35em] text-[#C6A56B]">
                    WE WOULD LOVE TO HEAR FROM YOU
                </p>
                <h1 className="font-serif text-5xl text-white sm:text-7xl">
                    Get in <span className="italic text-[#D9A7A7]">Touch</span>
                </h1>
                <p className="mx-auto mt-7 max-w-xl text-sm leading-8 text-white/60">
                    Have a question, a special request or need help choosing a service?
                    Send us a message.
                </p>
            </section>

            <section className="mx-auto grid max-w-7xl gap-10 px-6 py-20 lg:grid-cols-[0.8fr_1.2fr] lg:px-10">
                <motion.div
                    initial={{ opacity: 0, x: -25 }}
                    whileInView={{ opacity: 1, x: 0 }}
                    viewport={{ once: true }}
                >
                    <p className="mb-4 text-xs font-semibold tracking-[0.3em] text-[#C6A56B]">
                        CONTACT INFORMATION
                    </p>
                    <h2 className="font-serif text-4xl">Let's start a conversation.</h2>
                    <p className="mt-5 text-sm leading-8 text-[var(--muted)]">
                        Reach out to us for appointment questions, service information or
                        anything else we can help with.
                    </p>

                    <div className="mt-10 space-y-7">
                        {[
                            { icon: Phone, title: "Call Us", detail: "Add your salon phone number", sub: "Update with your actual contact number" },
                            { icon: Mail, title: "Email Us", detail: "Add your salon email address", sub: "Update with your actual email" },
                            { icon: MapPin, title: "Visit Our Studio", detail: "Add your salon address", sub: "Update with your actual location" },
                            { icon: Clock, title: "Opening Hours", detail: "Monday – Sunday", sub: "Add your actual salon timings" },
                        ].map((item) => {
                            const Icon = item.icon;
                            return (
                                <div key={item.title} className="flex gap-5 border-b border-[var(--border)] pb-6">
                                    <div className="flex h-12 w-12 shrink-0 items-center justify-center border border-[#C6A56B]/40 text-[#C6A56B]">
                                        <Icon size={21} />
                                    </div>
                                    <div>
                                        <h3 className="font-medium">{item.title}</h3>
                                        <p className="mt-1 text-sm">{item.detail}</p>
                                        <p className="mt-1 text-xs text-[var(--muted)]">{item.sub}</p>
                                    </div>
                                </div>
                            );
                        })}
                    </div>
                </motion.div>

                <motion.div
                    initial={{ opacity: 0, y: 25 }}
                    whileInView={{ opacity: 1, y: 0 }}
                    viewport={{ once: true }}
                    className="border border-[var(--border)] bg-[var(--surface)] p-6 sm:p-10"
                >
                    <p className="text-xs font-semibold tracking-[0.3em] text-[#C6A56B]">
                        SEND US A MESSAGE
                    </p>
                    <h2 className="mt-3 font-serif text-3xl sm:text-4xl">How can we help?</h2>

                    <Formik
                        initialValues={{ name: "", email: "", subject: "", message: "" }}
                        validationSchema={schema}
                        onSubmit={(values, { resetForm }) => {
                            try {
                                const existing = JSON.parse(localStorage.getItem("nailed-it-enquiries") || "[]");
                                localStorage.setItem(
                                    "nailed-it-enquiries",
                                    JSON.stringify([
                                        { id: `NIE-${Date.now()}`, ...values, createdAt: new Date().toISOString(), status: "New" },
                                        ...existing,
                                    ])
                                );
                                toast.success("Your message has been saved!");
                                resetForm();
                            } catch {
                                toast.error("Unable to save your message. Please try again.");
                            }
                        }}
                    >
                        {({ isSubmitting }) => (
                            <Form className="mt-8 space-y-6">
                                <label className="block text-xs text-[var(--muted)]">
                                    Your Name *
                                    <Field name="name" placeholder="Enter your name" className={inputClass} />
                                    <ErrorMessage name="name" component="p" className="mt-2 text-xs text-red-400" />
                                </label>

                                <label className="block text-xs text-[var(--muted)]">
                                    Email Address *
                                    <Field name="email" type="email" placeholder="you@example.com" className={inputClass} />
                                    <ErrorMessage name="email" component="p" className="mt-2 text-xs text-red-400" />
                                </label>

                                <label className="block text-xs text-[var(--muted)]">
                                    Subject *
                                    <Field as="select" name="subject" className={inputClass}>
                                        <option value="">Select a subject</option>
                                        <option value="Appointment enquiry">Appointment enquiry</option>
                                        <option value="Service information">Service information</option>
                                        <option value="Pricing enquiry">Pricing enquiry</option>
                                        <option value="Feedback">Feedback</option>
                                        <option value="Other">Other</option>
                                    </Field>
                                    <ErrorMessage name="subject" component="p" className="mt-2 text-xs text-red-400" />
                                </label>

                                <label className="block text-xs text-[var(--muted)]">
                                    Your Message *
                                    <Field
                                        as="textarea"
                                        name="message"
                                        rows={5}
                                        placeholder="Write your message here..."
                                        className={inputClass}
                                    />
                                    <ErrorMessage name="message" component="p" className="mt-2 text-xs text-red-400" />
                                </label>

                                <button
                                    type="submit"
                                    disabled={isSubmitting}
                                    className="flex w-full items-center justify-center gap-3 bg-[#C6A56B] px-7 py-5 text-sm font-semibold text-black transition hover:bg-[#d8bb87] disabled:opacity-50"
                                >
                                    Send Message <ArrowUpRight size={18} />
                                </button>
                            </Form>
                        )}
                    </Formik>
                </motion.div>
            </section>

            <section className="mx-auto max-w-7xl px-6 pb-20 lg:px-10">
                <div className="flex flex-col items-center justify-between gap-5 border border-[var(--border)] bg-[var(--surface)] p-8 sm:flex-row sm:p-10">
                    <div className="flex items-center gap-4">
                        <MessageCircle className="text-[#C6A56B]" size={30} />
                        <div>
                            <h3 className="font-serif text-2xl">Prefer a quick conversation?</h3>
                            <p className="mt-1 text-sm text-[var(--muted)]">
                                Add your official WhatsApp contact link here when available.
                            </p>
                        </div>
                    </div>
                    <span className="text-xs tracking-wider text-[#C6A56B]">
                        WHATSAPP LINK TO BE CONFIGURED
                    </span>
                </div>
            </section>
        </main>
    );
}
