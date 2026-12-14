import { createFileRoute, useNavigate } from "@tanstack/react-router";
import { useTranslation } from "react-i18next";
import React, { Suspense } from "react";
import { MoreHorizontalIcon, PenBoxIcon, Trash2Icon } from "lucide-react";
import { useGetRecipe } from "@/api/generated/endpoints";
import { isApiError } from "@/api/error.ts";
import { Spinner } from "@/components/ui/spinner.tsx";
import HeadingLayout from "@/components/layouts/heading-layout.tsx";
import { Button } from "@/components/ui/button.tsx";
import {
    DropdownMenu,
    DropdownMenuContent,
    DropdownMenuItem,
    DropdownMenuTrigger,
} from "@/components/ui/dropdown-menu.tsx";
import { DeleteRecipeDialog } from "@/components/dialogs/delete-recipe.tsx";
import { RecipeDetailContent } from "@/components/recipe-detail.tsx";

/** The recipe page for the kitchen: header with Edit and Delete, then tags, recipe ingredients and steps */
export function RecipeDetail() {
    const [t] = useTranslation("recipe");
    const [tg] = useTranslation();

    const [openDelete, setOpenDelete] = React.useState(false);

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

    return (
        <HeadingLayout
            back={{ to: "/app/recipes", search: {} }}
            breadcrumbs={[
                { label: tg("menu.recipes"), link: { to: "/app/recipes", search: {} } },
                { label: recipe.name },
            ]}
            heading={recipe.name}
            headingChildren={
                <DropdownMenu modal={false}>
                    <DropdownMenuTrigger render={<Button variant={"ghost"} size={"icon"} />}>
                        <span className={"sr-only"}>{tg("accessibility.open-menu")}</span>
                        <MoreHorizontalIcon className={"w-5"} />
                    </DropdownMenuTrigger>
                    <DropdownMenuContent align={"end"}>
                        <DropdownMenuItem
                            onClick={async () => {
                                await navigate({
                                    to: "/app/recipes/$recipeId/update",
                                    params: { recipeId: recipe.uuid },
                                });
                            }}
                        >
                            <PenBoxIcon className={"me-2.5 size-4"} />
                            {t("button.edit")}
                        </DropdownMenuItem>
                        <DropdownMenuItem onClick={() => setOpenDelete(true)}>
                            <Trash2Icon className={"me-2.5 size-4"} />
                            {t("button.delete")}
                        </DropdownMenuItem>
                    </DropdownMenuContent>
                </DropdownMenu>
            }
        >
            <RecipeDetailContent recipe={recipe} />

            {openDelete && (
                <Suspense>
                    <DeleteRecipeDialog recipe_uuid={recipe.uuid} onClose={() => setOpenDelete(false)} />
                </Suspense>
            )}
        </HeadingLayout>
    );
}

export const Route = createFileRoute("/_app/app/recipes/$recipeId/_recipes/")({
    component: RecipeDetail,
});
