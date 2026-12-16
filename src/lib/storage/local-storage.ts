
const PREFIX = "nailed-it-";

export function getLocalData<T>(key: string, fallback: T): T {
    if (typeof window === "undefined") return fallback;

    try {
        const stored = localStorage.getItem(`${PREFIX}${key}`);

        return stored ? (JSON.parse(stored) as T) : fallback;
    } catch {
        return fallback;
    }
}

export function setLocalData<T>(key: string, value: T): void {
    if (typeof window === "undefined") return;

    localStorage.setItem(
        `${PREFIX}${key}`,
        JSON.stringify(value)
    );
}

export function removeLocalData(key: string): void {
    if (typeof window === "undefined") return;

    localStorage.removeItem(`${PREFIX}${key}`);
}
