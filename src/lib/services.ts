
"use client";

export type ServiceStatus = "Active" | "Inactive";

export type SalonService = {
    id: string;
    name: string;
    category: string;
    description: string;
    price: number;
    duration: string;
    image: string;
    tag: string;
    status: ServiceStatus;
    createdAt: string;
    updatedAt: string;
};

export const SERVICES_STORAGE_KEY = "nailed-it-services";
export const SERVICES_EVENT = "nailed-it-services-change";

export const DEFAULT_SERVICES: SalonService[] = [
    {
        id: "01",
        name: "Signature Manicure",
        category: "Nail Care",
        description: "A refreshing manicure experience for beautifully groomed nails.",
        price: 799,
        duration: "45–60 min",
        image: "photo-1604654894610-df63bc536371",
        tag: "Bestseller",
        status: "Active",
        createdAt: "2026-12-01T10:00:00.000Z",
        updatedAt: "2026-12-01T10:00:00.000Z",
    },
    {
        id: "02",
        name: "Luxury Nail Extensions",
        category: "Nail Art",
        description: "Beautifully crafted extensions designed for your personal style.",
        price: 1499,
        duration: "90–120 min",
        image: "photo-1610992015732-2449b76344bc",
        tag: "Popular",
        status: "Active",
        createdAt: "2026-12-01T10:00:00.000Z",
        updatedAt: "2026-12-01T10:00:00.000Z",
    },
    {
        id: "03",
        name: "Creative Nail Art",
        category: "Nail Art",
        description: "Custom nail designs that make every set uniquely yours.",
        price: 499,
        duration: "30–60 min",
        image: "photo-1632345031435-8727f6897d53",
        tag: "Custom Design",
        status: "Active",
        createdAt: "2026-12-01T10:00:00.000Z",
        updatedAt: "2026-12-01T10:00:00.000Z",
    },
    {
        id: "04",
        name: "Luxury Pedicure",
        category: "Hand & Foot",
        description: "A relaxing pedicure ritual for softer, refreshed feet.",
        price: 999,
        duration: "50–70 min",
        image: "photo-1519014816548-bf5fe059798b",
        tag: "Relax & Refresh",
        status: "Active",
        createdAt: "2026-12-01T10:00:00.000Z",
        updatedAt: "2026-12-01T10:00:00.000Z",
    },
    {
        id: "05",
        name: "Gel Polish",
        category: "Nail Care",
        description: "A glossy, long-lasting finish for an effortlessly polished look.",
        price: 699,
        duration: "40–50 min",
        image: "photo-1604902396830-aca29e19b067",
        tag: "Long Lasting",
        status: "Active",
        createdAt: "2026-12-01T10:00:00.000Z",
        updatedAt: "2026-12-01T10:00:00.000Z",
    },
    {
        id: "06",
        name: "Bridal Nail Experience",
        category: "Beauty",
        description: "A special nail experience for your most memorable occasions.",
        price: 2499,
        duration: "90–150 min",
        image: "photo-1610992015732-2449b76344bc",
        tag: "Special Occasion",
        status: "Active",
        createdAt: "2026-12-01T10:00:00.000Z",
        updatedAt: "2026-12-01T10:00:00.000Z",
    },
];

function notifyServicesChange() {
    if (typeof window !== "undefined") {
        window.dispatchEvent(new Event(SERVICES_EVENT));
    }
}

export function getServices(): SalonService[] {
    if (typeof window === "undefined") return [];

    try {
        const saved = localStorage.getItem(SERVICES_STORAGE_KEY);

        if (saved === null) {
            localStorage.setItem(
                SERVICES_STORAGE_KEY,
                JSON.stringify(DEFAULT_SERVICES)
            );
            return DEFAULT_SERVICES;
        }

        const parsed: unknown = JSON.parse(saved);
        return Array.isArray(parsed) ? parsed as SalonService[] : [];
    } catch {
        return [];
    }
}

export function saveServices(services: SalonService[]) {
    if (typeof window === "undefined") return;

    localStorage.setItem(SERVICES_STORAGE_KEY, JSON.stringify(services));
    notifyServicesChange();
}

export function addService(
    data: Omit<SalonService, "id" | "createdAt" | "updatedAt">
): SalonService {
    const now = new Date().toISOString();

    const service: SalonService = {
        ...data,
        id: `service-${Date.now()}-${Math.random().toString(36).slice(2, 7)}`,
        createdAt: now,
        updatedAt: now,
    };

    saveServices([service, ...getServices()]);
    return service;
}

export function updateService(
    id: string,
    changes: Partial<Omit<SalonService, "id" | "createdAt">>
): SalonService | null {
    const services = getServices();
    const existing = services.find((item) => item.id === id);

    if (!existing) return null;

    const updated: SalonService = {
        ...existing,
        ...changes,
        updatedAt: new Date().toISOString(),
    };

    saveServices(
        services.map((item) => item.id === id ? updated : item)
    );

    return updated;
}

export function deleteService(id: string) {
    saveServices(getServices().filter((item) => item.id !== id));
}

export function subscribeToServices(callback: () => void) {
    if (typeof window === "undefined") return () => { };

    window.addEventListener(SERVICES_EVENT, callback);
    window.addEventListener("storage", callback);

    return () => {
        window.removeEventListener(SERVICES_EVENT, callback);
        window.removeEventListener("storage", callback);
    };
}
