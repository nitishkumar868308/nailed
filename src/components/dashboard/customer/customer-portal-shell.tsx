
"use client";

import { useState } from "react";
import type { ReactNode } from "react";
import CustomerSidebar from "./customer-sidebar";
import CustomerHeader from "./customer-header";

export default function CustomerPortalShell({
    children,
}: {
    children: ReactNode;
}) {
    const [sidebarOpen, setSidebarOpen] = useState(false);

    return (
        <div className="min-h-screen bg-[var(--background)] text-[var(--foreground)]">
            <CustomerSidebar
                open={sidebarOpen}
                onClose={() => setSidebarOpen(false)}
            />

            <div className="min-h-screen lg:pl-[270px]">
                <CustomerHeader
                    onMenuClick={() => setSidebarOpen(true)}
                />

                <main className="mx-auto w-full max-w-[1600px] p-4 sm:p-7 lg:p-9">
                    {children}
                </main>
            </div>
        </div>
    );
}
