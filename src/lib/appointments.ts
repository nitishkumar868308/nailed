
"use client";

export type AppointmentStatus =
    | "Pending"
    | "Confirmed"
    | "Rejected"
    | "In Progress"
    | "Completed"
    | "Cancelled";

export type ActorRole = "Customer" | "Admin" | "Staff" | "System";

export type AppointmentActor = {
    id: string;
    name: string;
    email: string;
    role: ActorRole;
};

export type AppointmentHistoryItem = {
    id: string;
    action: string;
    oldStatus: AppointmentStatus | null;
    newStatus: AppointmentStatus;
    actorId: string;
    actorName: string;
    actorEmail: string;
    actorRole: ActorRole;
    note?: string;
    createdAt: string;
};

export type Appointment = {
    id: string;
    name: string;
    email: string;
    phone: string;
    service: string;
    date: string;
    time: string;
    notes: string;
    status: AppointmentStatus;

    source: "Website" | "Manual";

    createdBy: AppointmentActor;

    assignedStaff?: {
        id: string;
        name: string;
        email: string;
    };

    statusHistory: AppointmentHistoryItem[];

    createdAt: string;
    updatedAt: string;
};

export const APPOINTMENTS_STORAGE_KEY = "nailed-it-bookings";
export const APPOINTMENTS_EVENT = "nailed-it-appointments-change";

const SYSTEM_ACTOR: AppointmentActor = {
    id: "system-legacy",
    name: "Existing Booking",
    email: "",
    role: "System",
};

function makeId(prefix = "NIB") {
    return `${prefix}-${Date.now()}-${Math.random().toString(36).slice(2, 7)}`;
}

function isValidStatus(value: unknown): value is AppointmentStatus {
    return [
        "Pending",
        "Confirmed",
        "Rejected",
        "In Progress",
        "Completed",
        "Cancelled",
    ].includes(String(value));
}

function normalizeActor(value: unknown): AppointmentActor {
    if (!value || typeof value !== "object") return SYSTEM_ACTOR;

    const actor = value as Partial<AppointmentActor>;

    if (
        typeof actor.id !== "string" ||
        typeof actor.name !== "string" ||
        typeof actor.email !== "string"
    ) {
        return SYSTEM_ACTOR;
    }

    const role: ActorRole =
        actor.role === "Admin" ||
            actor.role === "Staff" ||
            actor.role === "Customer" ||
            actor.role === "System"
            ? actor.role
            : "System";

    return {
        id: actor.id,
        name: actor.name,
        email: actor.email,
        role,
    };
}

function normalizeAppointment(value: unknown): Appointment | null {
    if (!value || typeof value !== "object") return null;

    const item = value as Record<string, unknown>;

    if (typeof item.id !== "string" || !item.id) return null;

    const status: AppointmentStatus = isValidStatus(item.status)
        ? item.status
        : "Pending";

    const createdAt =
        typeof item.createdAt === "string"
            ? item.createdAt
            : new Date().toISOString();

    const createdBy = normalizeActor(item.createdBy);

    const validHistory = Array.isArray(item.statusHistory)
        ? item.statusHistory.filter(
            (entry): entry is AppointmentHistoryItem =>
                Boolean(
                    entry &&
                    typeof entry === "object" &&
                    typeof (entry as AppointmentHistoryItem).id === "string"
                )
        )
        : [];

    const history: AppointmentHistoryItem[] =
        validHistory.length > 0
            ? validHistory
            : [
                {
                    id: makeId("HIST"),
                    action: "Legacy booking imported",
                    oldStatus: null,
                    newStatus: status,
                    actorId: SYSTEM_ACTOR.id,
                    actorName: SYSTEM_ACTOR.name,
                    actorEmail: SYSTEM_ACTOR.email,
                    actorRole: "System",
                    note: "This booking existed before activity tracking was introduced.",
                    createdAt,
                },
            ];

    const staff =
        item.assignedStaff &&
            typeof item.assignedStaff === "object"
            ? item.assignedStaff as Record<string, unknown>
            : null;

    return {
        id: item.id,
        name: typeof item.name === "string" ? item.name : "",
        email: typeof item.email === "string" ? item.email : "",
        phone: typeof item.phone === "string" ? item.phone : "",
        service: typeof item.service === "string" ? item.service : "",
        date: typeof item.date === "string" ? item.date : "",
        time: typeof item.time === "string" ? item.time : "",
        notes: typeof item.notes === "string" ? item.notes : "",
        status,
        source: item.source === "Manual" ? "Manual" : "Website",
        createdBy,
        assignedStaff: staff
            ? {
                id: typeof staff.id === "string" ? staff.id : "",
                name: typeof staff.name === "string" ? staff.name : "",
                email: typeof staff.email === "string" ? staff.email : "",
            }
            : undefined,
        statusHistory: history,
        createdAt,
        updatedAt:
            typeof item.updatedAt === "string"
                ? item.updatedAt
                : createdAt,
    };
}

function notifyAppointmentChange() {
    if (typeof window !== "undefined") {
        window.dispatchEvent(new Event(APPOINTMENTS_EVENT));
    }
}

/**
 * Reads existing bookings, upgrades legacy records and preserves their IDs.
 */
export function getAppointments(): Appointment[] {
    if (typeof window === "undefined") return [];

    try {
        const raw = localStorage.getItem(APPOINTMENTS_STORAGE_KEY);
        const parsed: unknown = raw ? JSON.parse(raw) : [];

        if (!Array.isArray(parsed)) return [];

        const appointments = parsed
            .map(normalizeAppointment)
            .filter((item): item is Appointment => item !== null);

        const needsMigration = parsed.some((item, index) => {
            const original = item as Record<string, unknown>;
            const normalized = appointments[index];

            return (
                !normalized ||
                !Array.isArray(original.statusHistory) ||
                !original.createdBy ||
                !original.source ||
                !original.updatedAt
            );
        });

        if (needsMigration) {
            localStorage.setItem(
                APPOINTMENTS_STORAGE_KEY,
                JSON.stringify(appointments)
            );
        }

        return appointments;
    } catch (error) {
        console.error("Unable to read appointments:", error);
        return [];
    }
}

function saveAppointments(appointments: Appointment[]) {
    if (typeof window === "undefined") return;

    localStorage.setItem(
        APPOINTMENTS_STORAGE_KEY,
        JSON.stringify(appointments)
    );

    notifyAppointmentChange();
}

export function createAppointment(
    data: Omit<
        Appointment,
        "id" | "createdBy" | "statusHistory" | "createdAt" | "updatedAt"
    >,
    actor: AppointmentActor
): Appointment {
    const now = new Date().toISOString();

    const appointment: Appointment = {
        ...data,
        id: makeId(),
        createdBy: actor,
        statusHistory: [
            {
                id: makeId("HIST"),
                action: "Appointment created",
                oldStatus: null,
                newStatus: data.status,
                actorId: actor.id,
                actorName: actor.name,
                actorEmail: actor.email,
                actorRole: actor.role,
                createdAt: now,
            },
        ],
        createdAt: now,
        updatedAt: now,
    };

    const existing = getAppointments();
    saveAppointments([appointment, ...existing]);

    return appointment;
}

export function updateAppointmentStatus(
    appointmentId: string,
    newStatus: AppointmentStatus,
    actor: AppointmentActor,
    note = ""
): Appointment | null {
    const appointments = getAppointments();
    const existing = appointments.find(
        (item) => item.id === appointmentId
    );

    if (!existing) return null;

    if (existing.status === newStatus && !note.trim()) {
        return existing;
    }

    const now = new Date().toISOString();

    const updated: Appointment = {
        ...existing,
        status: newStatus,
        updatedAt: now,
        statusHistory: [
            ...existing.statusHistory,
            {
                id: makeId("HIST"),
                action: "Appointment status updated",
                oldStatus: existing.status,
                newStatus,
                actorId: actor.id,
                actorName: actor.name,
                actorEmail: actor.email,
                actorRole: actor.role,
                note: note.trim() || undefined,
                createdAt: now,
            },
        ],
    };

    saveAppointments(
        appointments.map((item) =>
            item.id === appointmentId ? updated : item
        )
    );

    return updated;
}

export function updateAppointmentDetails(
    appointmentId: string,
    changes: Partial<
        Pick<
            Appointment,
            "date" | "time" | "notes" | "assignedStaff" | "service"
        >
    >,
    actor: AppointmentActor,
    note = "Appointment details updated"
): Appointment | null {
    const appointments = getAppointments();
    const existing = appointments.find(
        (item) => item.id === appointmentId
    );

    if (!existing) return null;

    const now = new Date().toISOString();

    const updated: Appointment = {
        ...existing,
        ...changes,
        updatedAt: now,
        statusHistory: [
            ...existing.statusHistory,
            {
                id: makeId("HIST"),
                action: "Appointment details updated",
                oldStatus: existing.status,
                newStatus: existing.status,
                actorId: actor.id,
                actorName: actor.name,
                actorEmail: actor.email,
                actorRole: actor.role,
                note,
                createdAt: now,
            },
        ],
    };

    saveAppointments(
        appointments.map((item) =>
            item.id === appointmentId ? updated : item
        )
    );

    return updated;
}

export function subscribeToAppointments(
    callback: () => void
): () => void {
    if (typeof window === "undefined") return () => { };

    window.addEventListener(APPOINTMENTS_EVENT, callback);
    window.addEventListener("storage", callback);

    return () => {
        window.removeEventListener(APPOINTMENTS_EVENT, callback);
        window.removeEventListener("storage", callback);
    };
}


