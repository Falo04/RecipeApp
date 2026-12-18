import { RecipeForm } from "@/components/recipe-form";
import { createFileRoute, useNavigate } from "@tanstack/react-router";

/**
 * The page to write a new recipe
 */
export function CreateRecipe() {
    const navigate = useNavigate();

    return <RecipeForm navigate={(uuid) => navigate({ to: "/app/recipes/$recipeId", params: { recipeId: uuid } })} />;
}

export const Route = createFileRoute("/_app/app/recipes/create")({
    component: CreateRecipe,
});
