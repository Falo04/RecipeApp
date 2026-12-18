import React from "react";
import { useTranslation } from "react-i18next";
import { useRouterState } from "@tanstack/react-router";
import { ChevronDownIcon, HeartIcon, SearchIcon } from "lucide-react";
import type { SimpleIngredient, SimpleTag } from "@/api/generated/endpoints.ts";
import { Input } from "@/components/ui/input.tsx";
import { Button } from "@/components/ui/button.tsx";
import { FilterPickerPanel } from "@/components/filter-picker.tsx";
import { GreyedOut } from "@/components/greyed-out.tsx";
import { RemovableChip } from "@/components/removable-chip.tsx";
import { type FilteredRecipes, NO_FILTER, type RecipeFilter } from "@/utils/recipe-filter.ts";
import { TAG_DOT } from "@/utils/tag-dot.ts";
import { cn } from "@/utils/utils.ts";

declare module "@tanstack/react-router" {
    interface HistoryState {
        /** Set by the shell's search button: the recipe list focuses its search field */
        focusSearch?: boolean;
    }
}

/** Classes of every filter chip */
const CHIP =
    "flex h-8 shrink-0 items-center gap-2 rounded-full border px-3.5 text-[13px] font-medium transition-colors";
/** Classes of a chosen filter chip */
const CHIP_ON = "bg-primary/10 text-primary border-transparent";
/** Classes of a filter chip not chosen */
const CHIP_OFF = "bg-card hover:bg-accent";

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
 * The recipe list's filters: a search field, a row of tag chips with a chip that opens the ingredient picker
 * inline below it, the chosen ingredients as removable chips with "Reset all", and the greyed-out chips of filters
 * that come later
 */
export function RecipeFilters(props: RecipeFiltersProps) {
    const [t] = useTranslation("recipe");
    const { filter, onChange, result } = props;
    const { tags = [], ingredients = [] } = filter;

    const [search, setSearch] = React.useState(filter.search ?? "");
    const sentSearch = React.useRef(search);
    const searchRef = React.useRef<HTMLInputElement>(null);
    const focusSearchRequest = useRouterState({
        select: (state) => (state.location.state.focusSearch ? state.location.state.__TSR_key : undefined),
    });
    React.useEffect(() => {
        if (focusSearchRequest !== undefined) searchRef.current?.focus();
    }, [focusSearchRequest]);
    React.useEffect(() => {
        const next = filter.search ?? "";
        if (next !== sentSearch.current) {
            sentSearch.current = next;
            setSearch(next);
        }
    }, [filter.search]);

    const toggle = (list: Array<string>, uuid: string) =>
        list.includes(uuid) ? list.filter((entry) => entry !== uuid) : [...list, uuid];
    const toggleIngredient = (uuid: string) => onChange({ ...filter, ingredients: toggle(ingredients, uuid) });

    const [pickerOpen, setPickerOpen] = React.useState(false);
    const chosenIngredients = props.ingredients.filter((ingredient) => ingredients.includes(ingredient.uuid));

    return (
        <div className={"flex flex-col gap-3"}>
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
                    className={"bg-card h-11 ps-9 shadow-xs"}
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
                <button
                    type={"button"}
                    aria-pressed={tags.length === 0}
                    onClick={() => onChange({ ...filter, tags: [] })}
                    className={cn(CHIP, tags.length === 0 ? CHIP_ON : CHIP_OFF)}
                >
                    {t("button.all")}
                </button>
                {props.tags.map((tag) => (
                    <button
                        key={tag.uuid}
                        type={"button"}
                        aria-pressed={tags.includes(tag.uuid)}
                        onClick={() => onChange({ ...filter, tags: toggle(tags, tag.uuid) })}
                        className={cn(CHIP, tags.includes(tag.uuid) ? CHIP_ON : CHIP_OFF)}
                    >
                        <span aria-hidden className={cn("size-2 rounded-full", TAG_DOT[tag.color])} />
                        {tag.name}
                    </button>
                ))}
                <button
                    type={"button"}
                    aria-expanded={pickerOpen}
                    onClick={() => setPickerOpen(!pickerOpen)}
                    className={cn(CHIP, ingredients.length > 0 ? CHIP_ON : CHIP_OFF)}
                >
                    {t("button.ingredients")}
                    {ingredients.length > 0 && <span className={"tabular-nums"}>{ingredients.length}</span>}
                    <ChevronDownIcon
                        className={cn(
                            "size-3.5 transition-transform motion-reduce:transition-none",
                            pickerOpen && "rotate-180",
                        )}
                    />
                </button>
            </div>

            {pickerOpen ? (
                <div className={"bg-card flex h-96 flex-col rounded-xl border p-3 shadow-xs"}>
                    <FilterPickerPanel
                        title={t("button.ingredients")}
                        entries={props.ingredients}
                        counts={result.ingredientCounts}
                        selected={ingredients}
                        resultCount={result.recipes.length}
                        onToggle={toggleIngredient}
                        onDone={() => setPickerOpen(false)}
                    />
                </div>
            ) : (
                (tags.length > 0 || ingredients.length > 0) && (
                    <div className={"flex flex-wrap items-center gap-2"}>
                        {chosenIngredients.map((ingredient) => (
                            <RemovableChip
                                key={ingredient.uuid}
                                name={ingredient.name}
                                onRemove={() => toggleIngredient(ingredient.uuid)}
                                className={"h-7 rounded-full ps-3 text-sm"}
                            />
                        ))}
                        <Button variant={"ghost"} size={"sm"} onClick={() => onChange(NO_FILTER)}>
                            {t("button.reset-all")}
                        </Button>
                    </div>
                )
            )}

            <div className={"-mx-4 flex items-center gap-2 overflow-x-auto px-4 pb-1 md:mx-0 md:flex-wrap md:px-0"}>
                <GreyedOut>
                    <button type={"button"} className={cn(CHIP, CHIP_OFF)}>
                        <HeartIcon className={"size-3.5"} />
                        {t("button.favourites")}
                    </button>
                </GreyedOut>
                <span aria-hidden className={"bg-border h-5 w-px shrink-0"} />
                {[t("button.max-30-min"), t("button.max-1-h")].map((label) => (
                    <GreyedOut key={label}>
                        <button type={"button"} className={cn(CHIP, CHIP_OFF)}>
                            {label}
                        </button>
                    </GreyedOut>
                ))}
                <span aria-hidden className={"bg-border h-5 w-px shrink-0"} />
                {[t("button.easy"), t("button.medium"), t("button.hard")].map((label) => (
                    <GreyedOut key={label}>
                        <button type={"button"} className={cn(CHIP, CHIP_OFF)}>
                            {label}
                        </button>
                    </GreyedOut>
                ))}
            </div>
        </div>
    );
}
