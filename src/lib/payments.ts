
"use client";

export type PaymentStatus = "Pending" | "Paid" | "Failed" | "Refunded";
export type PaymentMethod = "Cash" | "Card" | "UPI" | "Online";

export type SalonPayment = {
    id: string;
    appointmentId: string;
    customerName: string;
    customerEmail: string;
    service: string;
    amount: number;
    method: PaymentMethod;
    status: PaymentStatus;
    reference: string;
    note: string;
    createdAt: string;
    updatedAt: string;
};

export const PAYMENTS_STORAGE_KEY = "nailed-it-payments";
export const PAYMENTS_EVENT = "nailed-it-payments-change";

function makeId() {
    return `PAY-${Date.now()}-${Math.random().toString(36).slice(2, 7).toUpperCase()}`;
}

function notifyPaymentsChange() {
    if (typeof window !== "undefined") {
        window.dispatchEvent(new Event(PAYMENTS_EVENT));
    }
}

export function getPayments(): SalonPayment[] {
    if (typeof window === "undefined") return [];

    try {
        const saved = localStorage.getItem(PAYMENTS_STORAGE_KEY);

        if (saved === null) {
            localStorage.setItem(PAYMENTS_STORAGE_KEY, JSON.stringify([]));
            return [];
        }

        const parsed: unknown = JSON.parse(saved);
        return Array.isArray(parsed) ? parsed as SalonPayment[] : [];
    } catch {
        return [];
    }
}

export function savePayments(payments: SalonPayment[]) {
    if (typeof window === "undefined") return;

    localStorage.setItem(PAYMENTS_STORAGE_KEY, JSON.stringify(payments));
    notifyPaymentsChange();
}

export function addPayment(
    data: Omit<SalonPayment, "id" | "createdAt" | "updatedAt">
): SalonPayment {
    const now = new Date().toISOString();

    const payment: SalonPayment = {
        ...data,
        id: makeId(),
        createdAt: now,
        updatedAt: now,
    };

    savePayments([payment, ...getPayments()]);
    return payment;
}

export function updatePayment(
    id: string,
    changes: Partial<Omit<SalonPayment, "id" | "createdAt">>
): SalonPayment | null {
    const payments = getPayments();
    const existing = payments.find((item) => item.id === id);

    if (!existing) return null;

    const updated: SalonPayment = {
        ...existing,
        ...changes,
        updatedAt: new Date().toISOString(),
    };

    savePayments(
        payments.map((item) => item.id === id ? updated : item)
    );

    return updated;
}

export function deletePayment(id: string) {
    savePayments(getPayments().filter((item) => item.id !== id));
}

export function subscribeToPayments(callback: () => void) {
    if (typeof window === "undefined") return () => { };

    window.addEventListener(PAYMENTS_EVENT, callback);
    window.addEventListener("storage", callback);

    return () => {
        window.removeEventListener(PAYMENTS_EVENT, callback);
        window.removeEventListener("storage", callback);
    };
}
