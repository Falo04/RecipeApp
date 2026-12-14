import type React from "react";
import { SidebarInset, SidebarProvider } from "@/components/ui/sidebar.tsx";
import { BottomTabBar } from "@/components/shell/bottom-tab-bar.tsx";

/**
 * The BaseLayout
 *
 * On desktop the sidebar sits directly on the page background and the content lives in a raised panel next
 * to it. On mobile the sidebar gives way to a bottom tab bar, and the content leaves room for it.
 */
export function BaseLayout({
    sidebar,
    children,
}: React.PropsWithChildren<{
    sidebar: React.ReactNode;
}>) {
    return (
        <SidebarProvider>
            {sidebar}

            <SidebarInset>
                <div className="@container/main flex flex-1 flex-col px-4 pt-4 pb-[calc(5rem+env(safe-area-inset-bottom))] md:p-6 lg:p-10">
                    <div className={"mx-auto flex w-full max-w-6xl flex-1 flex-col"}>{children}</div>
                </div>
            </SidebarInset>

            <BottomTabBar />
        </SidebarProvider>
    );
}
