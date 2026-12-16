
"use client";

export type StudioSettings = {
    studioName: string;
    email: string;
    phone: string;
    address: string;
    website: string;
    currency: "INR" | "USD" | "GBP";
    openingTime: string;
    closingTime: string;
    slotDuration: number;
    advanceBookingDays: number;
    cancellationHours: number;
    allowGuestBooking: boolean;
    autoConfirmBookings: boolean;
    emailNotifications: boolean;
    bookingNotifications: boolean;
    paymentNotifications: boolean;
    reminderNotifications: boolean;
};

export const SETTINGS_STORAGE_KEY = "nailed-it-studio-settings";
export const SETTINGS_EVENT = "nailed-it-settings-change";

export const DEFAULT_SETTINGS: StudioSettings = {
    studioName: "NAILED IT BEAUTY STUDIO",
    email: "hello@nailedit.demo",
    phone: "+91 98765 43210",
    address: "New Delhi, India",
    website: "www.nailedit.demo",
    currency: "INR",
    openingTime: "10:00",
    closingTime: "19:00",
    slotDuration: 30,
    advanceBookingDays: 30,
    cancellationHours: 24,
    allowGuestBooking: true,
    autoConfirmBookings: false,
    emailNotifications: true,
    bookingNotifications: true,
    paymentNotifications: true,
    reminderNotifications: true,
};

function notifySettingsChange() {
    if (typeof window !== "undefined") {
        window.dispatchEvent(new Event(SETTINGS_EVENT));
    }
}

export function getStudioSettings(): StudioSettings {
    if (typeof window === "undefined") return DEFAULT_SETTINGS;

    try {
        const saved = localStorage.getItem(SETTINGS_STORAGE_KEY);

        if (!saved) {
            localStorage.setItem(
                SETTINGS_STORAGE_KEY,
                JSON.stringify(DEFAULT_SETTINGS)
            );
            return DEFAULT_SETTINGS;
        }

        const parsed = JSON.parse(saved) as Partial<StudioSettings>;

        return {
            ...DEFAULT_SETTINGS,
            ...parsed,
        };
    } catch {
        return DEFAULT_SETTINGS;
    }
}

export function saveStudioSettings(settings: StudioSettings) {
    if (typeof window === "undefined") return;

    localStorage.setItem(
        SETTINGS_STORAGE_KEY,
        JSON.stringify(settings)
    );

    notifySettingsChange();
}

export function resetStudioSettings() {
    saveStudioSettings(DEFAULT_SETTINGS);
}

export function subscribeToStudioSettings(callback: () => void) {
    if (typeof window === "undefined") return () => { };

    window.addEventListener(SETTINGS_EVENT, callback);
    window.addEventListener("storage", callback);

    return () => {
        window.removeEventListener(SETTINGS_EVENT, callback);
        window.removeEventListener("storage", callback);
    };
}
