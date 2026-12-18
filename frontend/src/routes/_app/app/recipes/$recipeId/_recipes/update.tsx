import { createFileRoute, useNavigate } from "@tanstack/react-router";
import { RecipeForm } from "@/components/recipe-form";
import { useGetRecipe } from "@/api/generated/endpoints";
import { Spinner } from "@/components/ui/spinner.tsx";

/**
 * The page to edit a recipe
 */
export function UpdateRecipe() {
    const { recipeId } = Route.useParams();
    const { data: recipe } = useGetRecipe(recipeId);
    const navigate = useNavigate();

    if (!recipe) {
        return (
            <div className={"flex h-full items-center justify-center"}>
                <Spinner />
            </div>
        );
    }

    return (
        <RecipeForm
            formData={recipe}
            navigate={(uuid) => navigate({ to: "/app/recipes/$recipeId", params: { recipeId: uuid } })}
        />
    );
}

export const Route = createFileRoute("/_app/app/recipes/$recipeId/_recipes/update")({
    component: UpdateRecipe,
});
