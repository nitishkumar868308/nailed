
import type { ReactNode } from "react";
import CustomerPortalShell from "@/components/dashboard/customer/customer-portal-shell";

export default function CustomerLayout({
    children,
}: {
    children: ReactNode;
}) {
    return (
        <CustomerPortalShell>
            {children}
        </CustomerPortalShell>
    );
}
