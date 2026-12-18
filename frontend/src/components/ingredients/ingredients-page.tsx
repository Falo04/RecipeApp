import React from "react";
import { useTranslation } from "react-i18next";
import { CarrotIcon, SearchIcon } from "lucide-react";
import { useGetAllIngredients, useGetAllRecipes } from "@/api/generated/endpoints.ts";
import HeadingLayout from "@/components/layouts/heading-layout.tsx";
import { Empty, EmptyDescription, EmptyHeader, EmptyMedia, EmptyTitle } from "@/components/ui/empty.tsx";
import { Input } from "@/components/ui/input.tsx";
import { filterRecipes, NO_FILTER } from "@/utils/recipe-filter.ts";

/**
 * The Ingredients page: every ingredient in A-Z sections with how many recipes use it, narrowed by a search
 */
export function IngredientsPage() {
    const [t, i18n] = useTranslation("ingredient");
    const [tg] = useTranslation();

    const { data: ingredients = [] } = useGetAllIngredients({ query: { select: (res) => res.list } });
    const { data: recipes = [] } = useGetAllRecipes({ query: { select: (res) => res.list } });
    const [search, setSearch] = React.useState("");

    const recipeCounts = React.useMemo(() => filterRecipes(recipes, NO_FILTER).ingredientCounts, [recipes]);
    const sections = React.useMemo(() => {
        const query = search.trim().toLowerCase();
        const grouped = new Map<string, typeof ingredients>();
        for (const ingredient of [...ingredients]
            .filter((ingredient) => ingredient.name.toLowerCase().includes(query))
            .sort((a, b) => a.name.localeCompare(b.name, i18n.language))) {
            const first = ingredient.name.normalize("NFD").charAt(0).toUpperCase();
            const letter = /[A-Z]/.test(first) ? first : "#";
            grouped.set(letter, [...(grouped.get(letter) ?? []), ingredient]);
        }
        return [...grouped];
    }, [ingredients, search, i18n.language]);

    return (
        <HeadingLayout
            breadcrumbs={[{ label: tg("label.ingredients") }]}
            heading={tg("label.ingredients")}
            headingChildren={
                <span className={"text-muted-foreground text-[13px] tabular-nums"}>
                    {t("label.total", { count: ingredients.length })}
                </span>
            }
        >
            {ingredients.length === 0 ? (
                <Empty className={"border"}>
                    <EmptyHeader>
                        <EmptyMedia variant={"icon"}>
                            <CarrotIcon />
                        </EmptyMedia>
                        <EmptyTitle>{t("heading.no-ingredients")}</EmptyTitle>
                        <EmptyDescription>{t("description.no-ingredients")}</EmptyDescription>
                    </EmptyHeader>
                </Empty>
            ) : (
                <div className={"flex flex-col gap-4"}>
                    <div className={"relative"}>
                        <SearchIcon
                            className={
                                "text-muted-foreground pointer-events-none absolute top-1/2 left-3 size-4 -translate-y-1/2"
                            }
                        />
                        <Input
                            type={"search"}
                            value={search}
                            placeholder={t("label.search")}
                            aria-label={t("label.search")}
                            className={"h-10 rounded-full ps-9"}
                            onChange={(event) => setSearch(event.target.value)}
                        />
                    </div>
                    {sections.length === 0 ? (
                        <p className={"text-muted-foreground py-8 text-center"}>{tg("label.nothing-found")}</p>
                    ) : (
                        sections.map(([letter, entries]) => (
                            <section key={letter} aria-label={letter}>
                                <h2 className={"text-muted-foreground mb-2 px-1 text-xs tabular-nums"}>{letter}</h2>
                                <ul className={"bg-card divide-y overflow-hidden rounded-2xl border"}>
                                    {entries.map((ingredient) => (
                                        <li key={ingredient.uuid} className={"flex min-h-12 items-center gap-3 px-4"}>
                                            <span className={"min-w-0 flex-1 truncate"}>{ingredient.name}</span>
                                            <span className={"text-muted-foreground shrink-0 text-[13px] tabular-nums"}>
                                                {t("label.recipe-count", {
                                                    count: recipeCounts.get(ingredient.uuid) ?? 0,
                                                })}
                                            </span>
                                        </li>
                                    ))}
                                </ul>
                            </section>
                        ))
                    )}
                </div>
            )}
        </HeadingLayout>
    );
}
