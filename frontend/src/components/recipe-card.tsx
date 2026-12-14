import { Link } from "@tanstack/react-router";
import type { SimpleRecipeWithTags } from "@/api/generated/endpoints.ts";
import { Badge, badgeVariants } from "@/components/ui/badge.tsx";
import { Text } from "@/components/ui/text.tsx";
import { Subheading } from "@/components/ui/heading.tsx";
import { tagVariant } from "@/utils/tag-variant.ts";
import { cn } from "@/utils/utils.ts";

/**
 * The properties for {@link RecipeCard}
 */
export type RecipeCardProps = {
    /** The recipe to show */
    recipe: SimpleRecipeWithTags;
};

/**
 * A recipe in the recipe list: a picture area, the name, the clamped description and the tags; the whole card
 * links to the recipe
 *
 * Until recipes have images the picture area shows the recipe's initial on its first tag's colour.
 */
export function RecipeCard({ recipe }: RecipeCardProps) {
    return (
        <Link
            to={"/app/recipes/$recipeId"}
            params={{ recipeId: recipe.uuid }}
            className={
                "group bg-card text-card-foreground ring-foreground/10 hover:ring-primary/40 focus-visible:ring-ring flex w-full flex-col overflow-hidden rounded-xl ring-1 transition-shadow outline-none hover:shadow-md focus-visible:ring-2"
            }
        >
            <div
                aria-hidden
                className={cn(
                    badgeVariants({ variant: tagVariant(recipe.tags[0]?.color ?? "zinc") }),
                    "flex h-28 w-full rounded-none border-0 font-serif text-5xl font-semibold",
                )}
            >
                {recipe.name.trim().charAt(0).toUpperCase()}
            </div>
            <div className={"flex flex-1 flex-col gap-2 p-4"}>
                <Subheading>{recipe.name}</Subheading>
                {recipe.description && <Text className={"line-clamp-2"}>{recipe.description}</Text>}
                {recipe.tags.length > 0 && (
                    <div className={"mt-auto flex flex-wrap gap-1 pt-1"}>
                        {recipe.tags.map((tag) => (
                            <Badge key={tag.uuid} variant={tagVariant(tag.color)}>
                                {tag.name}
                            </Badge>
                        ))}
                    </div>
                )}
            </div>
        </Link>
    );
}
