
"use client";

export type WeekDay =
    | "Monday"
    | "Tuesday"
    | "Wednesday"
    | "Thursday"
    | "Friday"
    | "Saturday"
    | "Sunday";

export type DayWorkingHours = {
    day: WeekDay;
    enabled: boolean;
    startTime: string;
    endTime: string;
    breakEnabled: boolean;
    breakStart: string;
    breakEnd: string;
};

export type StaffWorkingHours = {
    staffId: string;
    days: DayWorkingHours[];
    updatedAt: string;
};

export const STAFF_WORKING_HOURS_EVENT =
    "nailed-it-staff-working-hours-change";

export const WEEK_DAYS: WeekDay[] = [
    "Monday",
    "Tuesday",
    "Wednesday",
    "Thursday",
    "Friday",
    "Saturday",
    "Sunday",
];

function storageKey(staffId: string) {
    return `nailed-it-working-hours-${staffId}`;
}

function defaultDays(): DayWorkingHours[] {
    return WEEK_DAYS.map((day) => ({
        day,
        enabled: day !== "Sunday",
        startTime: "10:00",
        endTime: "19:00",
        breakEnabled: true,
        breakStart: "14:00",
        breakEnd: "15:00",
    }));
}

export function getStaffWorkingHours(
    staffId: string
): StaffWorkingHours {
    if (typeof window === "undefined") {
        return {
            staffId,
            days: defaultDays(),
            updatedAt: "",
        };
    }

    try {
        const saved = localStorage.getItem(storageKey(staffId));

        if (!saved) {
            return {
                staffId,
                days: defaultDays(),
                updatedAt: "",
            };
        }

        const parsed = JSON.parse(saved) as StaffWorkingHours;

        if (!Array.isArray(parsed.days)) {
            throw new Error("Invalid working hours data");
        }

        const days = WEEK_DAYS.map((day) => {
            const existing = parsed.days.find((item) => item.day === day);

            return existing
                ? {
                    day,
                    enabled: Boolean(existing.enabled),
                    startTime: existing.startTime || "10:00",
                    endTime: existing.endTime || "19:00",
                    breakEnabled: Boolean(existing.breakEnabled),
                    breakStart: existing.breakStart || "14:00",
                    breakEnd: existing.breakEnd || "15:00",
                }
                : defaultDays().find((item) => item.day === day)!;
        });

        return {
            staffId,
            days,
            updatedAt: parsed.updatedAt || "",
        };
    } catch {
        return {
            staffId,
            days: defaultDays(),
            updatedAt: "",
        };
    }
}

export function saveStaffWorkingHours(
    staffId: string,
    days: DayWorkingHours[]
): StaffWorkingHours {
    const data: StaffWorkingHours = {
        staffId,
        days,
        updatedAt: new Date().toISOString(),
    };

    if (typeof window !== "undefined") {
        localStorage.setItem(storageKey(staffId), JSON.stringify(data));
        window.dispatchEvent(
            new Event(STAFF_WORKING_HOURS_EVENT)
        );
    }

    return data;
}

export function subscribeToStaffWorkingHours(
    callback: () => void
) {
    if (typeof window === "undefined") return () => { };

    window.addEventListener(STAFF_WORKING_HOURS_EVENT, callback);
    window.addEventListener("storage", callback);

    return () => {
        window.removeEventListener(STAFF_WORKING_HOURS_EVENT, callback);
        window.removeEventListener("storage", callback);
    };
}
