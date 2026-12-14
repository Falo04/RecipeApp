import { createFileRoute } from "@tanstack/react-router";
import { TagsPage } from "@/components/tags/tags-page.tsx";

export const Route = createFileRoute("/_app/app/tags/")({
    component: TagsPage,
});
