import { Link } from "@tanstack/react-router";
import { useTranslation } from "react-i18next";
import { HeartIcon } from "lucide-react";
import type { SimpleRecipeWithTags } from "@/api/generated/endpoints.ts";
import { GreyedOut } from "@/components/greyed-out.tsx";
import { PlateCover } from "@/components/plate-cover.tsx";
import { TAG_DOT } from "@/utils/tag-dot.ts";
import { cn } from "@/utils/utils.ts";

/**
 * The properties for {@link RecipeCard}
 */
export type RecipeCardProps = {
    /** The recipe to show */
    recipe: SimpleRecipeWithTags;
};

/**
 * A recipe in the recipe list: the plate cover, the name and a dot per tag, all linking to the recipe, plus the
 * greyed-out favourite heart on the cover
 */
export function RecipeCard({ recipe }: RecipeCardProps) {
    const [t] = useTranslation("recipe");

    return (
        <div className={"relative w-full"}>
            <Link
                to={"/app/recipes/$recipeId"}
                params={{ recipeId: recipe.uuid }}
                className={"group block rounded-2xl outline-none active:scale-[0.985] motion-safe:transition-transform"}
            >
                <PlateCover
                    className={
                        "group-focus-visible:ring-ring aspect-[4/3] w-full rounded-2xl group-focus-visible:ring-2"
                    }
                />
                <div className={"mt-2 flex items-center gap-3 px-0.5"}>
                    <span className={"text-foreground min-w-0 flex-1 truncate text-sm font-medium"}>{recipe.name}</span>
                    {recipe.tags.length > 0 && (
                        <span className={"flex shrink-0 gap-1"}>
                            {recipe.tags.map((tag) => (
                                <span
                                    key={tag.uuid}
                                    role={"img"}
                                    aria-label={tag.name}
                                    title={tag.name}
                                    className={cn("size-2 rounded-full", TAG_DOT[tag.color])}
                                />
                            ))}
                        </span>
                    )}
                </div>
            </Link>
            <GreyedOut className={"absolute top-2 right-2"}>
                <button
                    type={"button"}
                    aria-label={t("accessibility.add-favourite")}
                    className={"bg-card/90 grid size-8 place-items-center rounded-full border backdrop-blur"}
                >
                    <HeartIcon className={"size-4"} />
                </button>
            </GreyedOut>
        </div>
    );
}
