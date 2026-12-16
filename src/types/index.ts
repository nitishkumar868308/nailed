
export type UserRole = "admin" | "customer" | "staff";

export type AppointmentStatus =
    | "pending"
    | "confirmed"
    | "checked_in"
    | "in_progress"
    | "completed"
    | "cancelled"
    | "no_show";

export interface User {
    id: string;
    name: string;
    email: string;
    phone: string;
    role: UserRole;
    status: "active" | "inactive";
}

export interface Service {
    id: string;
    name: string;
    category: string;
    description: string;
    price: number;
    duration: number;
    image: string;
    active: boolean;
}

export interface Appointment {
    id: string;
    customerId: string;
    staffId: string;
    serviceId: string;
    date: string;
    startTime: string;
    endTime: string;
    servicePrice: number;
    discount: number;
    finalPrice: number;
    amountCollected: number;
    status: AppointmentStatus;
    notes?: string;
}

export interface Payment {
    id: string;
    appointmentId: string;
    amount: number;
    method: "cash" | "card" | "upi" | "other";
    reference?: string;
    createdAt: string;
}

export interface Commission {
    id: string;
    appointmentId: string;
    staffId: string;
    baseAmount: number;
    percentage: number;
    earnedAmount: number;
    paidAmount: number;
    createdAt: string;
}
