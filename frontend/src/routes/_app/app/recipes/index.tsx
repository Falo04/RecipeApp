import React from "react";
import { createFileRoute, Link, useNavigate } from "@tanstack/react-router";
import { useTranslation } from "react-i18next";
import { CookingPotIcon, PlusIcon, SearchXIcon } from "lucide-react";
import HeadingLayout from "@/components/layouts/heading-layout";
import { Button, buttonVariants } from "@/components/ui/button";
import { Empty, EmptyContent, EmptyDescription, EmptyHeader, EmptyMedia, EmptyTitle } from "@/components/ui/empty.tsx";
import { RecipeCard } from "@/components/recipe-card.tsx";
import { RecipeFilters } from "@/components/recipe-filters.tsx";
import { useGetAllIngredients, useGetAllRecipes, useGetAllTags } from "@/api/generated/endpoints";
import { filterRecipes, NO_FILTER, type RecipeFilter } from "@/utils/recipe-filter.ts";
import { parseRecipeListSearch } from "@/utils/recipe-list-link.ts";

/**
 * The recipe list: every recipe as a card, narrowed by the search, tag and ingredient filters in the URL
 */
export function RecipeList() {
    const [t] = useTranslation("recipe");
    const [tg] = useTranslation();
    const navigate = useNavigate();

    const search = Route.useSearch();
    const filter = React.useMemo<RecipeFilter>(
        () => ({ search: search.search ?? "", tags: search.tags ?? [], ingredients: search.ingredients ?? [] }),
        [search],
    );

    const { data: recipes = [] } = useGetAllRecipes({ query: { select: (res) => res.list } });
    const { data: tags = [] } = useGetAllTags({ query: { select: (res) => res.list } });
    const { data: ingredients = [] } = useGetAllIngredients({ query: { select: (res) => res.list } });

    const result = React.useMemo(() => filterRecipes(recipes, filter), [recipes, filter]);

    const setFilter = (next: RecipeFilter) =>
        navigate({ to: "/app/recipes", search: parseRecipeListSearch(next), replace: true });

    return (
        <HeadingLayout
            breadcrumbs={[{ label: tg("menu.recipes") }]}
            heading={t("heading.overview-title")}
            headingChildren={
                <Link to={"/app/recipes/create"} className={buttonVariants()}>
                    <PlusIcon />
                    <span className={"max-md:hidden"}>{t("button.create")}</span>
                    <span className={"md:hidden"}>{t("button.create-short")}</span>
                </Link>
            }
        >
            {recipes.length === 0 ? (
                <Empty className={"border"}>
                    <EmptyHeader>
                        <EmptyMedia variant={"icon"}>
                            <CookingPotIcon />
                        </EmptyMedia>
                        <EmptyTitle>{t("empty.no-recipes")}</EmptyTitle>
                        <EmptyDescription>{t("empty.no-recipes-description")}</EmptyDescription>
                    </EmptyHeader>
                    <EmptyContent>
                        <Link to={"/app/recipes/create"} className={buttonVariants()}>
                            <PlusIcon />
                            {t("button.create")}
                        </Link>
                    </EmptyContent>
                </Empty>
            ) : (
                <div className={"flex flex-col gap-4"}>
                    <RecipeFilters
                        filter={filter}
                        onChange={setFilter}
                        result={result}
                        tags={tags}
                        ingredients={ingredients}
                    />
                    {result.recipes.length === 0 ? (
                        <Empty className={"border"}>
                            <EmptyHeader>
                                <EmptyMedia variant={"icon"}>
                                    <SearchXIcon />
                                </EmptyMedia>
                                <EmptyTitle>{t("heading.no-matches")}</EmptyTitle>
                                <EmptyDescription>{t("description.no-matches")}</EmptyDescription>
                            </EmptyHeader>
                            <EmptyContent>
                                <Button variant={"outline"} onClick={() => setFilter(NO_FILTER)}>
                                    {t("button.reset-filters")}
                                </Button>
                            </EmptyContent>
                        </Empty>
                    ) : (
                        <ul className={"grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-3"}>
                            {result.recipes.map((recipe) => (
                                <li key={recipe.uuid} className={"flex"}>
                                    <RecipeCard recipe={recipe} />
                                </li>
                            ))}
                        </ul>
                    )}
                </div>
            )}
        </HeadingLayout>
    );
}

export const Route = createFileRoute("/_app/app/recipes/")({
    component: RecipeList,
    validateSearch: parseRecipeListSearch,
});
