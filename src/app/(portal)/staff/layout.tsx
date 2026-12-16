
import type { ReactNode } from "react";
import { DashboardShell } from "@/components/dashboard/dashboard-shell";

export default function StaffLayout({
    children,
}: {
    children: ReactNode;
}) {
    return (
        <DashboardShell role="staff">
            {children}
        </DashboardShell>
    );
}
