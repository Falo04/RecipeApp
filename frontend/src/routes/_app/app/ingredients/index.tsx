import { createFileRoute } from "@tanstack/react-router";
import { IngredientsPage } from "@/components/ingredients/ingredients-page.tsx";

export const Route = createFileRoute("/_app/app/ingredients/")({
    component: IngredientsPage,
});
