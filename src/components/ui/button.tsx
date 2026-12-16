
import * as React from "react";
import { cn } from "@/lib/utils";

type ButtonVariant =
    | "primary"
    | "secondary"
    | "outline"
    | "ghost"
    | "danger";

type ButtonSize = "sm" | "md" | "lg";

interface ButtonProps
    extends React.ButtonHTMLAttributes<HTMLButtonElement> {
    variant?: ButtonVariant;
    size?: ButtonSize;
    fullWidth?: boolean;
}

const variants: Record<ButtonVariant, string> = {
    primary:
        "bg-[#C6A56B] text-[#111] hover:bg-[#D9A7A7]",
    secondary:
        "bg-[#D9A7A7] text-[#191919] hover:bg-[#e5baba]",
    outline:
        "border border-[var(--border)] bg-transparent text-[var(--foreground)] hover:border-[#C6A56B] hover:text-[#C6A56B]",
    ghost:
        "bg-transparent text-[var(--foreground)] hover:bg-[var(--surface-secondary)]",
    danger:
        "bg-red-600 text-white hover:bg-red-700",
};

const sizes: Record<ButtonSize, string> = {
    sm: "px-3 py-2 text-xs",
    md: "px-5 py-3 text-sm",
    lg: "px-7 py-4 text-sm",
};

export function Button({
    children,
    variant = "primary",
    size = "md",
    fullWidth = false,
    className,
    type = "button",
    ...props
}: ButtonProps) {
    return (
        <button
            type={type}
            className={cn(
                "inline-flex items-center justify-center gap-2 rounded-sm font-semibold tracking-wide transition-all duration-300 disabled:pointer-events-none disabled:opacity-50",
                "focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#C6A56B] focus-visible:ring-offset-2 focus-visible:ring-offset-[var(--background)]",
                variants[variant],
                sizes[size],
                fullWidth && "w-full",
                className
            )}
            {...props}
        >
            {children}
        </button>
    );
}
