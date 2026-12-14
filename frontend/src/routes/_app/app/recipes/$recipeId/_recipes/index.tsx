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
import type { PageLink } from "@/components/shell/page-link.ts";

/** The recipe list, where Back and a deleted recipe lead */
const RECIPE_LIST = { to: "/app/recipes", search: { page: 1, search: "" } } satisfies PageLink;

/**
 * Whether a recipe that was shown before can no longer be loaded because it was deleted, here or elsewhere
 *
 * @param error the error loading the recipe failed with
 * @param hadRecipe whether the recipe was loaded before
 */
function isGone(error: unknown, hadRecipe: boolean): boolean {
    return hadRecipe && isApiError(error) && error.status < 500;
}

/** The recipe page for the kitchen: header with Edit and Delete, then tags, recipe ingredients and steps */
export function RecipeDetail() {
    const [t] = useTranslation("recipe");
    const [tg] = useTranslation();

    const [openDelete, setOpenDelete] = React.useState(false);

    const navigate = useNavigate();
    const { recipeId } = Route.useParams();
    const { data: recipe, error } = useGetRecipe(recipeId, {
        query: { throwOnError: (error, query) => !isGone(error, query.state.data !== undefined) },
    });
    const gone = isGone(error, recipe !== undefined);

    React.useEffect(() => {
        if (gone) void navigate(RECIPE_LIST);
    }, [gone, navigate]);

    if (!recipe) {
        return (
            <div className={"flex h-full items-center justify-center"}>
                <Spinner />
            </div>
        );
    }

    return (
        <HeadingLayout
            back={RECIPE_LIST}
            breadcrumbs={[
                { label: tg("menu.recipes"), href: RECIPE_LIST.to, search: RECIPE_LIST.search },
                { label: recipe.name },
            ]}
            heading={recipe.name}
            description={recipe.description}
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
