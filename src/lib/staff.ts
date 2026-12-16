
export type StaffStatus = "Active" | "Inactive";

export type StaffMember = {
    id: string;
    name: string;
    email: string;
    phone: string;
    specialty: string;
    status: StaffStatus;
    joinedAt: string;
    updatedAt: string;
};

export const STAFF_STORAGE_KEY = "nailed-it-staff-members";
export const STAFF_EVENT = "nailed-it-staff-change";

export const DEFAULT_STAFF: StaffMember[] = [
    {
        id: "staff-demo-001",
        name: "Olivia Martin",
        email: "olivia@nailedit.demo",
        phone: "9876543210",
        specialty: "Nail Extensions",
        status: "Active",
        joinedAt: "2026-12-01T10:00:00.000Z",
        updatedAt: "2026-12-01T10:00:00.000Z",
    },
    {
        id: "staff-demo-002",
        name: "Sophia Wilson",
        email: "sophia@nailedit.demo",
        phone: "9876543211",
        specialty: "Manicure & Pedicure",
        status: "Active",
        joinedAt: "2026-12-02T10:00:00.000Z",
        updatedAt: "2026-12-02T10:00:00.000Z",
    },
    {
        id: "staff-demo-003",
        name: "Isabella Taylor",
        email: "isabella@nailedit.demo",
        phone: "9876543212",
        specialty: "Nail Art",
        status: "Active",
        joinedAt: "2026-12-03T10:00:00.000Z",
        updatedAt: "2026-12-03T10:00:00.000Z",
    },
];

function notifyStaffChange() {
    if (typeof window !== "undefined") {
        window.dispatchEvent(new Event(STAFF_EVENT));
    }
}

export function getStaffMembers(): StaffMember[] {
    if (typeof window === "undefined") return [];

    try {
        const saved = localStorage.getItem(STAFF_STORAGE_KEY);

        if (saved === null) {
            localStorage.setItem(STAFF_STORAGE_KEY, JSON.stringify(DEFAULT_STAFF));
            return DEFAULT_STAFF;
        }

        const parsed: unknown = JSON.parse(saved);
        return Array.isArray(parsed) ? parsed as StaffMember[] : [];
    } catch {
        return [];
    }
}

export function saveStaffMembers(staff: StaffMember[]) {
    if (typeof window === "undefined") return;

    localStorage.setItem(STAFF_STORAGE_KEY, JSON.stringify(staff));
    notifyStaffChange();
}

export function addStaffMember(
    data: Omit<StaffMember, "id" | "joinedAt" | "updatedAt">
): StaffMember {
    const now = new Date().toISOString();

    const member: StaffMember = {
        ...data,
        id: `staff-${Date.now()}-${Math.random().toString(36).slice(2, 7)}`,
        joinedAt: now,
        updatedAt: now,
    };

    saveStaffMembers([member, ...getStaffMembers()]);
    return member;
}

export function updateStaffMember(
    id: string,
    changes: Partial<Omit<StaffMember, "id" | "joinedAt">>
): StaffMember | null {
    const staff = getStaffMembers();
    const existing = staff.find((item) => item.id === id);

    if (!existing) return null;

    const updated: StaffMember = {
        ...existing,
        ...changes,
        updatedAt: new Date().toISOString(),
    };

    saveStaffMembers(
        staff.map((item) => item.id === id ? updated : item)
    );

    return updated;
}

export function subscribeToStaff(callback: () => void) {
    if (typeof window === "undefined") return () => { };

    window.addEventListener(STAFF_EVENT, callback);
    window.addEventListener("storage", callback);

    return () => {
        window.removeEventListener(STAFF_EVENT, callback);
        window.removeEventListener("storage", callback);
    };
}
