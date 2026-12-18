import { createFileRoute, useNavigate } from "@tanstack/react-router";
import React from "react";
import { useGetRecipe } from "@/api/generated/endpoints";
import { isApiError } from "@/api/error.ts";
import { Spinner } from "@/components/ui/spinner.tsx";
import { RecipeDetail } from "@/components/recipe-detail.tsx";

/** Load the recipe of the path and show it; an unknown recipe leads back to the recipe list */
function RecipeDetailRoute() {
    const navigate = useNavigate();
    const { recipeId } = Route.useParams();
    const { data: recipe, error } = useGetRecipe(recipeId, {
        query: {
            throwOnError: (error, query) => query.state.data === undefined || !isApiError(error) || error.status >= 500,
        },
    });

    React.useEffect(() => {
        if (error) void navigate({ to: "/app/recipes" });
    }, [error, navigate]);

    if (!recipe) {
        return (
            <div className={"flex h-full items-center justify-center"}>
                <Spinner />
            </div>
        );
    }

    return <RecipeDetail recipe={recipe} />;
}

export const Route = createFileRoute("/_app/app/recipes/$recipeId/_recipes/")({
    component: RecipeDetailRoute,
});
