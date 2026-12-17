import React from "react";
import { Link } from "@tanstack/react-router";
import { useTranslation } from "react-i18next";
import { SearchIcon } from "lucide-react";
import type { SimpleIngredient, SimpleTag } from "@/api/generated/endpoints.ts";
import { Input } from "@/components/ui/input.tsx";
import { Button, buttonVariants } from "@/components/ui/button.tsx";
import { FilterPicker } from "@/components/filter-picker.tsx";
import { RemovableChip } from "@/components/removable-chip.tsx";
import { useSearchFocus } from "@/components/shell/use-search-focus.ts";
import { type FilteredRecipes, NO_FILTER, type RecipeFilter } from "@/utils/recipe-filter.ts";
import { tagVariant } from "@/utils/tag-variant.ts";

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

/**
 * The recipe list's filters: a search field that sticks to the top and a scrollable row of pickers, followed by
 * the chosen tags and ingredients as removable chips and "Reset all"
 */
export function RecipeFilters(props: RecipeFiltersProps) {
    const [t] = useTranslation("recipe");
    const { filter, onChange, result } = props;
    const { tags = [], ingredients = [] } = filter;

    const [search, setSearch] = React.useState(filter.search ?? "");
    const sentSearch = React.useRef(search);
    const searchRef = useSearchFocus();
    React.useEffect(() => {
        const next = filter.search ?? "";
        if (next !== sentSearch.current) {
            sentSearch.current = next;
            setSearch(next);
        }
    }, [filter.search]);

    const toggle = (list: Array<string>, uuid: string) =>
        list.includes(uuid) ? list.filter((entry) => entry !== uuid) : [...list, uuid];
    const toggleTag = (uuid: string) => onChange({ ...filter, tags: toggle(tags, uuid) });
    const toggleIngredient = (uuid: string) => onChange({ ...filter, ingredients: toggle(ingredients, uuid) });

    const chosenTags = props.tags.filter((tag) => tags.includes(tag.uuid));
    const chosenIngredients = props.ingredients.filter((ingredient) => ingredients.includes(ingredient.uuid));
    const anyChosen = chosenTags.length > 0 || chosenIngredients.length > 0;

    return (
        <div
            className={"bg-background sticky top-14 z-10 -mx-4 flex flex-col gap-3 px-4 py-2 md:top-0 md:-mx-8 md:px-8"}
        >
            <div className={"relative"}>
                <SearchIcon
                    className={
                        "text-muted-foreground pointer-events-none absolute top-1/2 left-3 size-4 -translate-y-1/2"
                    }
                />
                <Input
                    ref={searchRef}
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
                    selected={tags}
                    resultCount={result.recipes.length}
                    onToggle={toggleTag}
                    footer={
                        <Link to={"/app/tags"} className={buttonVariants({ variant: "link" })}>
                            {t("button.manage-tags")}
                        </Link>
                    }
                />
                <FilterPicker
                    title={t("button.ingredients")}
                    entries={props.ingredients}
                    counts={result.ingredientCounts}
                    selected={ingredients}
                    resultCount={result.recipes.length}
                    onToggle={toggleIngredient}
                />

                {chosenTags.map((tag) => (
                    <RemovableChip
                        key={tag.uuid}
                        name={tag.name}
                        variant={tagVariant(tag.color)}
                        onRemove={() => toggleTag(tag.uuid)}
                        className={"h-7 shrink-0 rounded-full ps-3 text-sm"}
                    />
                ))}
                {chosenIngredients.map((ingredient) => (
                    <RemovableChip
                        key={ingredient.uuid}
                        name={ingredient.name}
                        onRemove={() => toggleIngredient(ingredient.uuid)}
                        className={"h-7 shrink-0 rounded-full ps-3 text-sm"}
                    />
                ))}
                {anyChosen && (
                    <Button variant={"ghost"} size={"sm"} className={"shrink-0"} onClick={() => onChange(NO_FILTER)}>
                        {t("button.reset-all")}
                    </Button>
                )}
            </div>
        </div>
    );
}
