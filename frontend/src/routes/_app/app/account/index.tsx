import { createFileRoute } from "@tanstack/react-router";
import { appTheme } from "@/app-theme.ts";
import { AccountPage } from "@/components/account/account-page.tsx";

/**
 * The account page, switching the app's theme
 */
function Account() {
    return <AccountPage theme={appTheme} />;
}

export const Route = createFileRoute("/_app/app/account/")({
    component: Account,
});
