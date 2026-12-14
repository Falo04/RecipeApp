import { createFileRoute } from "@tanstack/react-router";
import { AccountPage } from "@/components/account/account-page.tsx";

export const Route = createFileRoute("/_app/app/account/")({
    component: AccountPage,
});
