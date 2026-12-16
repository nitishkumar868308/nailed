
"use client";

import { getStaffMembers } from "@/lib/staff";

export type PortalRole = "Admin" | "Staff";

export type PortalSession = {
    id: string;
    name: string;
    email: string;
    role: PortalRole;
    staffId?: string;
    loginAt: string;
};

export const PORTAL_AUTH_KEY = "nailed-it-portal-session";
export const PORTAL_AUTH_EVENT = "nailed-it-portal-auth-change";

export const ADMIN_DEMO_CREDENTIALS = {
    email: "admin@nailedit.demo",
    password: "Admin@123",
};

const STAFF_DEMO_PASSWORD = "Staff@123";

function notifyAuthChange() {
    if (typeof window !== "undefined") {
        window.dispatchEvent(new Event(PORTAL_AUTH_EVENT));
    }
}

export function getPortalSession(): PortalSession | null {
    if (typeof window === "undefined") return null;

    try {
        const saved = localStorage.getItem(PORTAL_AUTH_KEY);
        if (!saved) return null;

        const session = JSON.parse(saved) as PortalSession;

        if (
            !session.id ||
            !session.name ||
            !session.email ||
            !["Admin", "Staff"].includes(session.role)
        ) {
            return null;
        }

        return session;
    } catch {
        return null;
    }
}

export function loginPortal(
    email: string,
    password: string
):
    | { success: true; session: PortalSession }
    | { success: false; message: string } {
    const normalizedEmail = email.trim().toLowerCase();

    if (!normalizedEmail || !password) {
        return {
            success: false,
            message: "Email aur password enter karein.",
        };
    }

    let session: PortalSession;

    // Automatically identify Admin
    if (normalizedEmail === ADMIN_DEMO_CREDENTIALS.email) {
        if (password !== ADMIN_DEMO_CREDENTIALS.password) {
            return {
                success: false,
                message: "Email ya password incorrect hai.",
            };
        }

        session = {
            id: "admin-demo-001",
            name: "Studio Owner",
            email: ADMIN_DEMO_CREDENTIALS.email,
            role: "Admin",
            loginAt: new Date().toISOString(),
        };
    } else {
        // Otherwise check registered Staff
        const staff = getStaffMembers().find(
            (member) =>
                member.email.trim().toLowerCase() === normalizedEmail &&
                member.status === "Active"
        );

        if (!staff || password !== STAFF_DEMO_PASSWORD) {
            return {
                success: false,
                message: "Email ya password incorrect hai.",
            };
        }

        session = {
            id: staff.id,
            staffId: staff.id,
            name: staff.name,
            email: staff.email,
            role: "Staff",
            loginAt: new Date().toISOString(),
        };
    }

    localStorage.setItem(PORTAL_AUTH_KEY, JSON.stringify(session));
    notifyAuthChange();

    return { success: true, session };
}

export function logoutPortal() {
    if (typeof window === "undefined") return;

    localStorage.removeItem(PORTAL_AUTH_KEY);
    notifyAuthChange();
}

export function subscribeToPortalAuth(callback: () => void) {
    if (typeof window === "undefined") return () => {};

    window.addEventListener(PORTAL_AUTH_EVENT, callback);
    window.addEventListener("storage", callback);

    return () => {
        window.removeEventListener(PORTAL_AUTH_EVENT, callback);
        window.removeEventListener("storage", callback);
    };
}
