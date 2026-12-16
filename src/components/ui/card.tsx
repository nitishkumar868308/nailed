
import * as React from "react";
import { cn } from "@/lib/utils";

interface CardProps extends React.HTMLAttributes<HTMLDivElement> {
    hover?: boolean;
}

export function Card({
    children,
    className,
    hover = false,
    ...props
}: CardProps) {
    return (
        <div
            className={cn(
                "rounded-sm border border-[var(--border)] bg-[var(--surface)]",
                hover && "transition-all duration-300 hover:-translate-y-1 hover:border-[#C6A56B]/60",
                className
            )}
            {...props}
        >
            {children}
        </div>
    );
}

export function CardHeader({
    children,
    className,
    ...props
}: React.HTMLAttributes<HTMLDivElement>) {
    return (
        <div
            className={cn("border-b border-[var(--border)] p-5", className)}
            {...props}
        >
            {children}
        </div>
    );
}

export function CardContent({
    children,
    className,
    ...props
}: React.HTMLAttributes<HTMLDivElement>) {
    return (
        <div className={cn("p-5", className)} {...props}>
            {children}
        </div>
    );
}
