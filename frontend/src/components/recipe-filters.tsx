import React from "react";
import { Link } from "@tanstack/react-router";
import { useTranslation } from "react-i18next";
import type { VariantProps } from "class-variance-authority";
import { SearchIcon, XIcon } from "lucide-react";
import type { SimpleIngredient, SimpleTag } from "@/api/generated/endpoints.ts";
import { Input } from "@/components/ui/input.tsx";
import { Button, buttonVariants } from "@/components/ui/button.tsx";
import { Badge, badgeVariants } from "@/components/ui/badge.tsx";
import { FilterPicker } from "@/components/filter-picker.tsx";
import { APP_NAV } from "@/components/shell/app-nav.ts";
import type { FilteredRecipes, RecipeFilter } from "@/utils/recipe-filter.ts";

/**
 * The properties for {@link RecipeFilters}
 */
export type RecipeFiltersProps = {
    /** The filter in effect */
    filter: RecipeFilter;
    /** Change the filter */
    onChange: (filter: RecipeFilter) => void;
    /** What the filter in effect leaves over */
    result: FilteredRecipes;
    /** Every tag */
    tags: Array<SimpleTag>;
    /** Every ingredient */
    ingredients: Array<SimpleIngredient>;
};

/** The link to the Tags page */
const MANAGE_TAGS = APP_NAV.find((entry) => entry.id === "tags")?.link;

/**
 * The recipe list's filters: a search field that sticks to the top and a scrollable row of pickers, followed by
 * the chosen tags and ingredients as removable chips and "Reset all"
 */
export function RecipeFilters(props: RecipeFiltersProps) {
    const [t] = useTranslation("recipe");
    const [tg] = useTranslation();
    const { filter, onChange, result } = props;

    const [search, setSearch] = React.useState(filter.search);
    const sentSearch = React.useRef(filter.search);
    React.useEffect(() => {
        if (filter.search !== sentSearch.current) {
            sentSearch.current = filter.search;
            setSearch(filter.search);
        }
    }, [filter.search]);

    const toggle = (list: Array<string>, uuid: string) =>
        list.includes(uuid) ? list.filter((entry) => entry !== uuid) : [...list, uuid];
    const toggleTag = (uuid: string) => onChange({ ...filter, tags: toggle(filter.tags, uuid) });
    const toggleIngredient = (uuid: string) => onChange({ ...filter, ingredients: toggle(filter.ingredients, uuid) });

    const chosenTags = props.tags.filter((tag) => filter.tags.includes(tag.uuid));
    const chosenIngredients = props.ingredients.filter((ingredient) => filter.ingredients.includes(ingredient.uuid));
    const anyChosen = chosenTags.length > 0 || chosenIngredients.length > 0;

    return (
        <div
            className={
                "bg-background sticky top-0 z-10 -mx-4 flex flex-col gap-3 px-4 py-2 md:-mx-6 md:px-6 lg:-mx-10 lg:px-10"
            }
        >
            <div className={"relative"}>
                <SearchIcon
                    className={
                        "text-muted-foreground pointer-events-none absolute top-1/2 left-3 size-4 -translate-y-1/2"
                    }
                />
                <Input
                    type={"search"}
                    value={search}
                    placeholder={t("label.search-recipes")}
                    aria-label={t("label.search-recipes")}
                    className={"h-10 rounded-full ps-9"}
                    onChange={(event) => {
                        setSearch(event.target.value);
                        sentSearch.current = event.target.value;
                        onChange({ ...filter, search: event.target.value });
                    }}
                />
            </div>

            <div
                role={"group"}
                aria-label={t("accessibility.filters")}
                className={"-mx-4 flex items-center gap-2 overflow-x-auto px-4 pb-1 md:mx-0 md:flex-wrap md:px-0"}
            >
                <FilterPicker
                    title={t("button.tags")}
                    entries={props.tags}
                    counts={result.tagCounts}
                    selected={filter.tags}
                    resultCount={result.recipes.length}
                    onToggle={toggleTag}
                    footer={
                        MANAGE_TAGS && (
                            <Link {...MANAGE_TAGS} className={buttonVariants({ variant: "link" })}>
                                {t("button.manage-tags")}
                            </Link>
                        )
                    }
                />
                <FilterPicker
                    title={t("button.ingredients")}
                    entries={props.ingredients}
                    counts={result.ingredientCounts}
                    selected={filter.ingredients}
                    resultCount={result.recipes.length}
                    onToggle={toggleIngredient}
                />

                {chosenTags.map((tag) => (
                    <Chip
                        key={tag.uuid}
                        name={tag.name}
                        variant={tag.color.toLowerCase() as VariantProps<typeof badgeVariants>["variant"]}
                        onRemove={() => toggleTag(tag.uuid)}
                        removeLabel={tg("accessibility.remove-entry", { name: tag.name })}
                    />
                ))}
                {chosenIngredients.map((ingredient) => (
                    <Chip
                        key={ingredient.uuid}
                        name={ingredient.name}
                        variant={"secondary"}
                        onRemove={() => toggleIngredient(ingredient.uuid)}
                        removeLabel={tg("accessibility.remove-entry", { name: ingredient.name })}
                    />
                ))}
                {anyChosen && (
                    <Button
                        variant={"ghost"}
                        size={"sm"}
                        className={"shrink-0"}
                        onClick={() => onChange({ ...filter, tags: [], ingredients: [] })}
                    >
                        {t("button.reset-all")}
                    </Button>
                )}
            </div>
        </div>
    );
}

/**
 * A chosen filter value with a button to remove it
 */
function Chip(props: {
    /** The value's name */
    name: string;
    /** Its colour */
    variant: VariantProps<typeof badgeVariants>["variant"];
    /** Remove the value from the filter */
    onRemove: () => void;
    /** Accessible name of the remove button */
    removeLabel: string;
}) {
    return (
        <Badge variant={props.variant} className={"h-7 shrink-0 gap-1 rounded-full ps-3 pe-1 text-sm"}>
            {props.name}
            <button
                type={"button"}
                aria-label={props.removeLabel}
                onClick={props.onRemove}
                className={"rounded-full p-0.5 hover:opacity-70"}
            >
                <XIcon />
            </button>
        </Badge>
    );
}
