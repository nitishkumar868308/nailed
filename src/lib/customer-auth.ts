export type CustomerUser = {
    id: string;
    name: string;
    email: string;
    phone: string;
    image: string;
};

export const CUSTOMER_AUTH_KEY = "nailed-it-customer-auth";
export const CUSTOMER_AUTH_EVENT = "nailed-it-auth-change";

export const DEMO_CUSTOMER = {
    id: "customer-demo-001",
    name: "Jessica Davis",
    email: "jessica.davis@example.com",
    phone: "+91 98765 43210",
    password: "Jessica@123",
    image: "",
};

export function getCustomerSession(): CustomerUser | null {
    if (typeof window === "undefined") return null;

    try {
        const saved = localStorage.getItem(CUSTOMER_AUTH_KEY);
        return saved ? JSON.parse(saved) as CustomerUser : null;
    } catch {
        return null;
    }
}

export function saveCustomerSession(user: CustomerUser) {
    localStorage.setItem(CUSTOMER_AUTH_KEY, JSON.stringify(user));
    window.dispatchEvent(new Event(CUSTOMER_AUTH_EVENT));
}

export function clearCustomerSession() {
    localStorage.removeItem(CUSTOMER_AUTH_KEY);
    window.dispatchEvent(new Event(CUSTOMER_AUTH_EVENT));
}