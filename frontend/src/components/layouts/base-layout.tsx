import type React from "react";
import { SidebarInset, SidebarProvider } from "@/components/ui/sidebar.tsx";
import { BottomTabBar } from "@/components/shell/bottom-tab-bar.tsx";
import { isFullScreenPage } from "@/components/shell/app-nav.ts";
import { cn } from "@/utils/utils.ts";
import { useRouterState } from "@tanstack/react-router";

/**
 * The BaseLayout
 *
 * On desktop the sidebar sits directly on the page background and the content lives in a raised panel next
 * to it. On mobile the sidebar gives way to a bottom tab bar, and the content leaves room for it, except on
 * full-screen pages that bring their own bottom bar.
 */
export function BaseLayout({
    sidebar,
    children,
}: React.PropsWithChildren<{
    sidebar: React.ReactNode;
}>) {
    const fullScreen = useRouterState({ select: (state) => isFullScreenPage(state.location.pathname) });

    return (
        <SidebarProvider>
            {sidebar}

            <SidebarInset>
                <div
                    className={cn(
                        "@container/main flex flex-1 flex-col px-4 pt-4 md:p-6 lg:p-10",
                        fullScreen ? "pb-0" : "pb-[calc(5rem+env(safe-area-inset-bottom))]",
                    )}
                >
                    <div className={"mx-auto flex w-full max-w-6xl flex-1 flex-col"}>{children}</div>
                </div>
            </SidebarInset>

            <BottomTabBar />
        </SidebarProvider>
    );
}
