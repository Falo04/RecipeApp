import React from "react";
import { createFileRoute, Link, useNavigate } from "@tanstack/react-router";
import { useTranslation } from "react-i18next";
import { ChevronRightIcon, CookingPotIcon, PlusIcon, SearchXIcon } from "lucide-react";
import HeadingLayout from "@/components/layouts/heading-layout";
import { Button, buttonVariants } from "@/components/ui/button";
import { Empty, EmptyContent, EmptyDescription, EmptyHeader, EmptyMedia, EmptyTitle } from "@/components/ui/empty.tsx";
import { Subheading } from "@/components/ui/heading.tsx";
import { Text } from "@/components/ui/text.tsx";
import { GreyedOut } from "@/components/greyed-out.tsx";
import { PlateCover } from "@/components/plate-cover.tsx";
import { RecipeCard } from "@/components/recipe-card.tsx";
import { RecipeFilters } from "@/components/recipe-filters.tsx";
import { useGetAllIngredients, useGetAllRecipes, useGetAllTags } from "@/api/generated/endpoints";
import { filterRecipes, NO_FILTER, parseRecipeListSearch, type RecipeFilter } from "@/utils/recipe-filter.ts";

/**
 * The recipe list: every recipe as a card, narrowed by the search, tag and ingredient filters in the URL
 */
export function RecipeList() {
    const [t] = useTranslation("recipe");
    const [tg] = useTranslation();
    const navigate = useNavigate();

    const filter = Route.useSearch();

    const { data: recipes = [] } = useGetAllRecipes({ query: { select: (res) => res.list } });
    const { data: tags = [] } = useGetAllTags({ query: { select: (res) => res.list } });
    const { data: ingredients = [] } = useGetAllIngredients({ query: { select: (res) => res.list } });

    const result = React.useMemo(() => filterRecipes(recipes, filter), [recipes, filter]);

    const singleTag = filter.tags?.length === 1 ? tags.find((tag) => tag.uuid === filter.tags?.[0]) : undefined;
    const filtering = filter.search !== undefined || filter.tags !== undefined || filter.ingredients !== undefined;

    const setFilter = (next: RecipeFilter) =>
        navigate({ to: "/app/recipes", search: parseRecipeListSearch(next), replace: true });

    return (
        <HeadingLayout
            breadcrumbs={
                singleTag
                    ? [{ label: tg("menu.recipes"), link: { to: "/app/recipes" } }, { label: singleTag.name }]
                    : [{ label: tg("menu.recipes") }]
            }
            heading={t("heading.overview-title")}
            headingChildren={
                <Text className={"tabular-nums"}>
                    {t("label.count-of-total", { count: result.recipes.length, total: recipes.length })}
                </Text>
            }
        >
            {recipes.length === 0 ? (
                <Empty className={"border"}>
                    <EmptyHeader>
                        <EmptyMedia variant={"icon"}>
                            <CookingPotIcon />
                        </EmptyMedia>
                        <EmptyTitle>{t("heading.no-recipes")}</EmptyTitle>
                        <EmptyDescription>{t("description.no-recipes")}</EmptyDescription>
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
                    {!filtering && (
                        <GreyedOut className={"mt-2 flex w-full"}>
                            <button
                                type={"button"}
                                className={"bg-card flex w-full items-center gap-4 rounded-2xl border p-3 text-left"}
                            >
                                <PlateCover className={"size-16 shrink-0 rounded-lg"} />
                                <span className={"flex min-w-0 flex-1 flex-col"}>
                                    <span className={"text-muted-foreground text-xs"}>{t("label.not-sure")}</span>
                                    <span className={"text-foreground truncate font-medium"}>
                                        {t("label.get-an-idea")}
                                    </span>
                                </span>
                                <ChevronRightIcon className={"text-muted-foreground size-[18px]"} />
                            </button>
                        </GreyedOut>
                    )}
                    {!filtering && <Subheading className={"mt-4"}>{t("heading.all-recipes")}</Subheading>}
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
                        <ul className={"grid grid-cols-2 gap-x-4 gap-y-6 sm:grid-cols-3 xl:grid-cols-4"}>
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
