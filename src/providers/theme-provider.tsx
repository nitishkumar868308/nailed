
"use client";

import { ThemeProvider as NextThemeProvider } from "next-themes";
import { ReactNode } from "react";

interface Props {
    children: ReactNode;
}

export default function ThemeProvider({ children }: Props) {
    return (
        <NextThemeProvider
            attribute="class"
            defaultTheme="dark"
            enableSystem={false}
            storageKey="nailed-it-theme"
            disableTransitionOnChange={false}
        >
            {children}
        </NextThemeProvider>
    );
}
