import { RecipeForm } from "@/components/recipe-form";
import { createFileRoute, useNavigate } from "@tanstack/react-router";
import { useTranslation } from "react-i18next";
import HeadingLayout from "@/components/layouts/heading-layout.tsx";

/**
 * The properties for {@link CreateRecipe}
 */
export type CreateRecipeProps = object;

/**
 * Renders a recipe creation form within a submenu layout.
 */
export function CreateRecipe() {
    const [t] = useTranslation("recipe");
    const [tg] = useTranslation();

    const navigate = useNavigate();

    return (
        <HeadingLayout
            back={{ to: "/app/recipes", search: { page: 1, search: "" } }}
            breadcrumbs={[
                { label: tg("menu.recipes"), href: "/app/recipes", search: { page: 1, search: "" } },
                { label: t("heading.create") },
            ]}
            heading={t("heading.create")}
            description={t("heading.create-description")}
        >
            <RecipeForm navigate={(uuid) => navigate({ to: "/app/recipes/$recipeId", params: { recipeId: uuid } })} />
        </HeadingLayout>
    );
}

export const Route = createFileRoute("/_app/app/recipes/create")({
    component: CreateRecipe,
});
