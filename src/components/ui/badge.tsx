
import { cn } from "@/lib/utils";

type BadgeVariant =
    | "success"
    | "warning"
    | "danger"
    | "info"
    | "neutral"
    | "gold";

const styles: Record<BadgeVariant, string> = {
    success: "bg-emerald-500/10 text-emerald-400 border-emerald-500/20",
    warning: "bg-amber-500/10 text-amber-400 border-amber-500/20",
    danger: "bg-red-500/10 text-red-400 border-red-500/20",
    info: "bg-blue-500/10 text-blue-400 border-blue-500/20",
    neutral: "bg-white/5 text-[var(--muted)] border-[var(--border)]",
    gold: "bg-[#C6A56B]/10 text-[#C6A56B] border-[#C6A56B]/30",
};

export function Badge({
    children,
    variant = "neutral",
    className,
}: {
    children: React.ReactNode;
    variant?: BadgeVariant;
    className?: string;
}) {
    return (
        <span
            className={cn(
                "inline-flex items-center rounded-full border px-3 py-1 text-[10px] font-semibold uppercase tracking-wider",
                styles[variant],
                className
            )}
        >
            {children}
        </span>
    );
}
