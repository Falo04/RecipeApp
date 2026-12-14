import React from "react";
import { Link } from "@tanstack/react-router";
import { useTranslation } from "react-i18next";
import type { VariantProps } from "class-variance-authority";
import type { FullRecipe } from "@/api/generated/endpoints.ts";
import { Badge, type badgeVariants } from "@/components/ui/badge.tsx";
import { Subheading } from "@/components/ui/heading.tsx";
import { Text } from "@/components/ui/text.tsx";
import type { PageLink } from "@/components/shell/page-link.ts";
import { cn } from "@/utils/utils.ts";

/**
 * The properties for {@link RecipeDetailContent}
 */
export type RecipeDetailContentProps = {
    /** The recipe to show */
    recipe: FullRecipe;
};

/**
 * The recipe list filtered by one tag
 *
 * @param tagUuid the tag to filter by
 * @returns the link to spread onto a `Link`
 */
export function recipesTagged(tagUuid: string): PageLink {
    return { to: "/app/recipes", search: { tags: [tagUuid] } as unknown as PageLink["search"] };
}

/** The parts of a recipe the mobile switch chooses between */
type Section = "ingredients" | "steps";

/**
 * Everything of a recipe below its header, laid out for the kitchen: its tags, then its recipe ingredients and
 * steps. Mobile shows one of the two at a time behind an Ingredients | Steps switch; desktop shows them side by
 * side with the recipe ingredients staying in view while the steps scroll.
 */
export function RecipeDetailContent(props: RecipeDetailContentProps) {
    const { recipe } = props;
    const [t] = useTranslation("recipe");
    const [section, setSection] = React.useState<Section>("ingredients");
    const id = React.useId();

    const tab = (value: Section, label: string) => (
        <button
            type={"button"}
            role={"tab"}
            id={`${id}-${value}-tab`}
            aria-selected={section === value}
            aria-controls={`${id}-${value}`}
            onClick={() => setSection(value)}
            className={cn(
                "flex-1 rounded-md px-3 py-2 text-base font-medium transition-colors",
                section === value
                    ? "bg-background text-foreground shadow-sm"
                    : "text-muted-foreground hover:text-foreground",
            )}
        >
            {label}
        </button>
    );

    return (
        <div className={"flex flex-col gap-6"}>
            {recipe.tags.length > 0 && (
                <div className={"flex flex-wrap gap-2"}>
                    {recipe.tags.map((tag) => (
                        <Link key={tag.uuid} {...recipesTagged(tag.uuid)}>
                            <Badge variant={tag.color.toLowerCase() as VariantProps<typeof badgeVariants>["variant"]}>
                                {tag.name}
                            </Badge>
                        </Link>
                    ))}
                </div>
            )}

            <div role={"tablist"} className={"bg-muted flex gap-1 rounded-lg p-1 md:hidden"}>
                {tab("ingredients", t("heading.ingredients"))}
                {tab("steps", t("heading.steps"))}
            </div>

            <div className={"md:grid md:grid-cols-[minmax(16rem,1fr)_2fr] md:items-start md:gap-10"}>
                <section
                    role={"tabpanel"}
                    id={`${id}-ingredients`}
                    aria-labelledby={`${id}-ingredients-tab`}
                    className={cn(
                        "flex flex-col gap-3 md:sticky md:top-6",
                        section !== "ingredients" && "max-md:hidden",
                    )}
                >
                    <Subheading level={2} className={"max-md:hidden"}>
                        {t("heading.ingredients")}
                    </Subheading>
                    <RecipeIngredients recipe={recipe} />
                </section>

                <section
                    role={"tabpanel"}
                    id={`${id}-steps`}
                    aria-labelledby={`${id}-steps-tab`}
                    className={cn("flex flex-col gap-3", section !== "steps" && "max-md:hidden")}
                >
                    <Subheading level={2} className={"max-md:hidden"}>
                        {t("heading.steps")}
                    </Subheading>
                    <Steps recipe={recipe} />
                </section>
            </div>
        </div>
    );
}

/**
 * The recipe ingredients as aligned columns: amount and unit, then the name
 */
function RecipeIngredients(props: { recipe: FullRecipe }) {
    const [tg] = useTranslation();

    if (props.recipe.ingredients.length === 0) return <Text>{tg("empty.none")}</Text>;

    return (
        <ul className={"grid grid-cols-[auto_1fr] text-lg leading-relaxed md:text-base"}>
            {props.recipe.ingredients.map((ingredient) => (
                <li
                    key={ingredient.uuid ?? ingredient.name}
                    className={"col-span-2 grid grid-cols-subgrid gap-x-4 border-b py-2.5 last:border-b-0"}
                >
                    <span className={"text-muted-foreground text-right tabular-nums"}>
                        {ingredient.amount} {ingredient.unit}
                    </span>
                    <span className={"text-foreground"}>{ingredient.name}</span>
                </li>
            ))}
        </ul>
    );
}

/**
 * The steps in order, each with its number
 */
function Steps(props: { recipe: FullRecipe }) {
    const [tg] = useTranslation();

    if (props.recipe.steps.length === 0) return <Text>{tg("empty.none")}</Text>;

    const steps = [...props.recipe.steps].sort((a, b) => a.index - b.index);

    return (
        <ol className={"flex flex-col gap-6"}>
            {steps.map((step, idx) => (
                <li key={step.uuid ?? idx} className={"flex items-start gap-4"}>
                    <span
                        className={
                            "bg-primary text-primary-foreground flex size-8 shrink-0 items-center justify-center rounded-full font-serif text-base font-semibold"
                        }
                    >
                        {idx + 1}
                    </span>
                    <p className={"text-foreground flex-1 pt-0.5 text-lg leading-relaxed md:text-base"}>{step.step}</p>
                </li>
            ))}
        </ol>
    );
}
