import { createLazyFileRoute, Outlet } from "@tanstack/react-router";
import { Suspense, useEffect } from "react";
import { BaseLayout } from "@/components/layouts/base-layout";
import { AppSidebar } from "@/components/shell/app-sidebar.tsx";
import { useGetMe } from "@/api/generated/endpoints";
import WS from "@/api/websockets";
import { Spinner } from "@/components/ui/spinner.tsx";

/**
 * Waits for the logged-in account, keeps the websocket open while it is there and frames every page in the app shell
 */
function AppLayout() {
    const { data: account } = useGetMe();

    useEffect(() => {
        if (!account) return;

        WS.connect();
        return () => WS.disconnect();
    }, [account?.uuid]);

    if (!account) {
        return (
            <div className={"flex h-screen items-center justify-center"}>
                <Spinner />
            </div>
        );
    }

    return (
        <BaseLayout sidebar={<AppSidebar />}>
            <Suspense>
                <Outlet />
            </Suspense>
        </BaseLayout>
    );
}

export const Route = createLazyFileRoute("/_app")({
    component: AppLayout,
});
