import React from "react";
import { Link, useNavigate } from "@tanstack/react-router";
import { useTranslation } from "react-i18next";
import { toast } from "sonner";
import {
    ArrowLeftIcon,
    CalendarPlusIcon,
    CameraIcon,
    CheckCheckIcon,
    ChefHatIcon,
    HeartIcon,
    PencilIcon,
    ShoppingCartIcon,
    StarIcon,
    Trash2Icon,
} from "lucide-react";
import { type FullRecipe, useDeleteRecipe } from "@/api/generated/endpoints.ts";
import { GreyedOut } from "@/components/greyed-out.tsx";
import { PlateCover } from "@/components/plate-cover.tsx";
import { usePageHeader } from "@/components/shell/use-page-header.ts";
import { Button } from "@/components/ui/button.tsx";
import { Text } from "@/components/ui/text.tsx";
import { TAG_DOT } from "@/utils/tag-dot.ts";

/**
 * The properties for {@link RecipeDetail}
 */
export type RecipeDetailProps = {
    /** The recipe to show */
    recipe: FullRecipe;
};

/**
 * The recipe page for the kitchen: cover with Back and Edit, tags, name, description and author, then the recipe
 * ingredients next to the steps and Delete with an inline confirmation. Features that come later are greyed out.
 */
export function RecipeDetail(props: RecipeDetailProps) {
    const { recipe } = props;
    const [t] = useTranslation("recipe");
    const [tg] = useTranslation();
    const navigate = useNavigate();
    const deleteRecipe = useDeleteRecipe();
    const [confirmDelete, setConfirmDelete] = React.useState(false);

    usePageHeader([{ label: tg("menu.recipes"), link: { to: "/app/recipes", search: {} } }, { label: recipe.name }]);

    const overlay =
        "bg-background/80 text-foreground grid size-10 place-items-center rounded-full border backdrop-blur-md transition-transform active:scale-[0.97] motion-reduce:transition-none motion-reduce:active:scale-100";
    const secondaryAction =
        "bg-card hover:bg-muted flex h-12 items-center justify-center gap-2 rounded-lg border text-[13px] font-medium";
    const sectionCard = "bg-card rounded-2xl border shadow-xs";
    const steps = [...recipe.steps].sort((a, b) => a.index - b.index);

    return (
        <div className={"mx-auto w-full max-w-5xl"}>
            <div className={"relative"}>
                <PlateCover className={"h-56 rounded-2xl sm:h-72"} />
                <Link
                    to={"/app/recipes"}
                    search={{}}
                    aria-label={tg("accessibility.back")}
                    className={`${overlay} absolute top-3 left-3`}
                >
                    <ArrowLeftIcon className={"size-[18px]"} />
                </Link>
                <div className={"absolute top-3 right-3 flex gap-2"}>
                    <GreyedOut>
                        <button type={"button"} aria-label={t("accessibility.favourite")} className={overlay}>
                            <HeartIcon className={"size-[18px]"} />
                        </button>
                    </GreyedOut>
                    <Link
                        to={"/app/recipes/$recipeId/update"}
                        params={{ recipeId: recipe.uuid }}
                        aria-label={t("button.edit")}
                        className={overlay}
                    >
                        <PencilIcon className={"size-[18px]"} />
                    </Link>
                </div>
                <GreyedOut className={"absolute right-3 bottom-3"}>
                    <button
                        type={"button"}
                        className={
                            "bg-background/80 flex h-8 items-center gap-2 rounded-lg border px-3 text-[12px] font-medium backdrop-blur-md"
                        }
                    >
                        <CameraIcon className={"size-4"} />
                        {t("button.change-photo")}
                    </button>
                </GreyedOut>
            </div>

            <div className={"mt-4"}>
                {recipe.tags.length > 0 && (
                    <div className={"flex flex-wrap gap-x-4 gap-y-1 text-[13px]"}>
                        {recipe.tags.map((tag) => (
                            <Link
                                key={tag.uuid}
                                to={"/app/recipes"}
                                search={{ tags: [tag.uuid] }}
                                className={"text-muted-foreground hover:text-foreground flex items-center gap-2"}
                            >
                                <span className={`size-2 rounded-full ${TAG_DOT[tag.color]}`} />
                                {tag.name}
                            </Link>
                        ))}
                    </div>
                )}
                <h1 className={"mt-2 font-serif text-[32px] leading-[1.15] font-medium"}>{recipe.name}</h1>
                {recipe.description && <Text className={"mt-2 max-w-xl text-[15px]"}>{recipe.description}</Text>}
                <Text className={"mt-1 text-[13px]"}>{t("label.author", { name: recipe.user.name })}</Text>
                <GreyedOut className={"mt-2"}>
                    <div
                        aria-label={t("accessibility.rating")}
                        className={"flex flex-wrap items-center gap-x-3 gap-y-1"}
                    >
                        <span className={"flex gap-1"}>
                            {[1, 2, 3, 4, 5].map((star) => (
                                <StarIcon key={star} className={"text-muted-foreground/40 size-[18px]"} />
                            ))}
                        </span>
                        <span className={"text-muted-foreground text-[13px]"}>{`${t("label.last-cooked")} –`}</span>
                    </div>
                </GreyedOut>

                <GreyedOut className={"mt-6 flex w-full"}>
                    <div
                        className={
                            "bg-border grid w-full grid-cols-2 gap-px overflow-hidden rounded-2xl border shadow-xs sm:grid-cols-4"
                        }
                    >
                        {[t("label.prep"), t("label.cook"), t("label.servings"), t("label.difficulty")].map((label) => (
                            <div key={label} className={"bg-card px-4 py-3"}>
                                <div className={"text-muted-foreground text-[12px]"}>{label}</div>
                                <div className={"mt-1 text-[17px] font-medium tabular-nums"}>–</div>
                            </div>
                        ))}
                    </div>
                </GreyedOut>

                <div className={"mt-3 grid grid-cols-2 gap-2 sm:grid-cols-4"}>
                    <GreyedOut className={"col-span-2 flex sm:col-span-1"}>
                        <button
                            type={"button"}
                            className={
                                "bg-primary text-primary-foreground flex h-12 w-full items-center justify-center gap-2 rounded-lg font-medium"
                            }
                        >
                            <ChefHatIcon className={"size-[18px]"} />
                            {t("button.start-cooking")}
                        </button>
                    </GreyedOut>
                    <GreyedOut className={"flex"}>
                        <button type={"button"} className={`${secondaryAction} w-full`}>
                            <CalendarPlusIcon className={"size-4"} />
                            {t("button.plan")}
                        </button>
                    </GreyedOut>
                    <GreyedOut className={"flex"}>
                        <button type={"button"} className={`${secondaryAction} w-full`}>
                            <ShoppingCartIcon className={"size-4"} />
                            {t("button.shopping-list")}
                        </button>
                    </GreyedOut>
                    <GreyedOut className={"col-span-2 flex sm:col-span-1"}>
                        <button type={"button"} className={`${secondaryAction} w-full`}>
                            <CheckCheckIcon className={"size-4"} />
                            {t("button.cooked-this")}
                        </button>
                    </GreyedOut>
                </div>
            </div>

            <div className={"mt-6 grid gap-6 lg:grid-cols-[340px_1fr] lg:items-start"}>
                <section
                    aria-labelledby={`${recipe.uuid}-ingredients`}
                    className={`${sectionCard} p-5 lg:sticky lg:top-20`}
                >
                    <div className={"mb-2 flex items-baseline justify-between"}>
                        <h2 id={`${recipe.uuid}-ingredients`} className={"text-[16px] font-medium"}>
                            {t("heading.ingredients")}
                        </h2>
                        <GreyedOut>
                            <span className={"text-muted-foreground text-[12px] tabular-nums"}>
                                {`0/${recipe.ingredients.length}`}
                            </span>
                        </GreyedOut>
                    </div>
                    {recipe.ingredients.length === 0 ? (
                        <Text>{tg("label.none")}</Text>
                    ) : (
                        <ul className={"divide-y"}>
                            {recipe.ingredients.map((ingredient) => (
                                <li
                                    key={ingredient.uuid ?? ingredient.name}
                                    className={"flex min-h-11 items-center gap-3"}
                                >
                                    <GreyedOut>
                                        <input
                                            type={"checkbox"}
                                            aria-label={t("accessibility.have-ingredient", { name: ingredient.name })}
                                            className={"size-5 shrink-0 appearance-none rounded-md border"}
                                        />
                                    </GreyedOut>
                                    <span className={"flex-1"}>{ingredient.name}</span>
                                    <span className={"text-[14px] tabular-nums"}>
                                        {ingredient.amount}
                                        <span className={"text-muted-foreground ml-1 inline-block w-12 text-[13px]"}>
                                            {` ${ingredient.unit}`}
                                        </span>
                                    </span>
                                </li>
                            ))}
                        </ul>
                    )}
                </section>

                <section aria-labelledby={`${recipe.uuid}-steps`}>
                    <h2 id={`${recipe.uuid}-steps`} className={"mb-3 text-[16px] font-medium"}>
                        {t("heading.steps")}
                    </h2>
                    {steps.length === 0 ? (
                        <Text>{tg("label.none")}</Text>
                    ) : (
                        <ol className={"space-y-2"}>
                            {steps.map((step, idx) => (
                                <li key={step.uuid ?? idx} className={`${sectionCard} flex gap-4 p-5`}>
                                    <span
                                        className={
                                            "text-primary w-5 shrink-0 font-serif text-[20px] leading-[24px] font-medium tabular-nums"
                                        }
                                    >
                                        {idx + 1}
                                    </span>
                                    <span className={"text-[15px] leading-[24px]"}>{step.step}</span>
                                </li>
                            ))}
                        </ol>
                    )}
                </section>
            </div>

            <div className={"mt-8 flex justify-center gap-2"}>
                {confirmDelete ? (
                    <>
                        <Button
                            variant={"destructive"}
                            size={"lg"}
                            disabled={deleteRecipe.isPending}
                            onClick={() =>
                                deleteRecipe.mutate(
                                    { recipeUuid: recipe.uuid },
                                    {
                                        onSuccess: async () => {
                                            toast.success(t("toast.deleted-success"));
                                            await navigate({ to: "/app/recipes" });
                                        },
                                    },
                                )
                            }
                        >
                            <Trash2Icon />
                            {tg("button.delete-confirm")}
                        </Button>
                        <Button variant={"outline"} size={"lg"} onClick={() => setConfirmDelete(false)}>
                            {tg("button.cancel")}
                        </Button>
                    </>
                ) : (
                    <Button variant={"ghost"} size={"lg"} onClick={() => setConfirmDelete(true)}>
                        <Trash2Icon />
                        {tg("button.delete")}
                    </Button>
                )}
            </div>
        </div>
    );
}
