import {
    type CreateOrUpdateRecipe,
    type FullIngredient,
    type FullRecipe,
    type SimpleTag,
    TagColors,
    Units,
    useCreateRecipe,
    useCreateTag,
    useGetAllTags,
    useGetMe,
    useUpdateRecipe,
} from "@/api/generated/endpoints";
import { isFormError } from "@/api/form.ts";
import { GreyedOut } from "@/components/greyed-out.tsx";
import HeadingLayout from "@/components/layouts/heading-layout.tsx";
import { Button } from "@/components/ui/button";
import { Spinner } from "@/components/ui/spinner.tsx";
import { ErrorMessage } from "@/components/ui/text.tsx";
import { TAG_DOT } from "@/utils/tag-dot.ts";
import { cn } from "@/utils/utils.ts";
import { useForm } from "@tanstack/react-form";
import { CameraIcon, ClockIcon, Link2Icon, PenLineIcon, PlusIcon, TimerIcon, UsersIcon, XIcon } from "lucide-react";
import React from "react";
import { useTranslation } from "react-i18next";
import { toast } from "sonner";

/** The look of a text field on the form */
const FIELD = "bg-card rounded-lg border outline-none focus-visible:ring-2 focus-visible:ring-ring/30";

/** The look of a section label on the form */
const SECTION_LABEL = "text-muted-foreground mt-8 mb-2 px-1 text-[13px] font-medium";

/**
 * The properties for {@link RecipeForm}
 */
export type RecipeFormProps = {
    /** The recipe to update, creates a new recipe if not set */
    formData?: FullRecipe;
    /** Called with the uuid of the recipe after it was saved */
    navigate: (uuid: string) => void;
};

/**
 * The page to write a new recipe or edit one: name, description, tags, ingredients and steps on one page,
 * saved from the header
 */
export function RecipeForm(props: RecipeFormProps) {
    const [t] = useTranslation("recipe");
    const [tg] = useTranslation();

    const { data: tags } = useGetAllTags();
    const { data: account } = useGetMe();
    const createRecipe = useCreateRecipe();
    const updateRecipe = useUpdateRecipe();

    const focusNext = React.useRef<string | null>(null);

    const form = useForm({
        defaultValues: {
            name: props.formData?.name ?? "",
            description: props.formData?.description ?? "",
            ingredients: props.formData?.ingredients ?? [{ name: "", amount: 0, unit: Units.Gram }],
            steps: props.formData?.steps ?? [{ index: 0, step: "" }],
            tags: props.formData?.tags ?? [],
        },
        validators: {
            onSubmitAsync: async ({ value }) => {
                const payload: CreateOrUpdateRecipe = {
                    user: account?.uuid,
                    tags: value.tags.map((tag) => tag.uuid),
                    name: value.name,
                    description: value.description,
                    ingredients: value.ingredients.filter((ingredient) => !isEmptyIngredient(ingredient)),
                    steps: value.steps.map((s, idx) => ({ uuid: s.uuid, index: idx, step: s.step })),
                };

                const res = props.formData
                    ? await updateRecipe.mutateAsync({ recipeUuid: props.formData.uuid, data: payload })
                    : await createRecipe.mutateAsync({ data: payload });

                if (isFormError(res)) {
                    return {
                        fields: {
                            name: res.error.name_already_exists ? t("error.name-already-exists") : undefined,
                        },
                    };
                }

                if (props.formData) {
                    toast.success(t("toast.updated-success"));
                    props.navigate(props.formData.uuid);
                } else {
                    toast.success(t("toast.created-success"));
                    props.navigate(res.uuid);
                }
            },
        },
    });

    const recipesLink = { to: "/app/recipes", search: {} } as const;
    const heading = props.formData ? t("heading.update") : t("heading.create");

    return (
        <form
            noValidate
            onSubmit={(e) => {
                e.preventDefault();
                void form.handleSubmit();
            }}
            className={"w-full"}
        >
            <HeadingLayout
                className={"mx-auto max-w-2xl"}
                heading={heading}
                back={
                    props.formData
                        ? { to: "/app/recipes/$recipeId", params: { recipeId: props.formData.uuid } }
                        : recipesLink
                }
                breadcrumbs={
                    props.formData
                        ? [
                              { label: tg("menu.recipes"), link: recipesLink },
                              {
                                  label: props.formData.name,
                                  link: { to: "/app/recipes/$recipeId", params: { recipeId: props.formData.uuid } },
                              },
                              { label: t("button.edit") },
                          ]
                        : [{ label: tg("menu.recipes"), link: recipesLink }, { label: heading }]
                }
                headingChildren={
                    <form.Subscribe selector={(state) => state.isSubmitting}>
                        {(isSubmitting) => (
                            <Button type="submit" size="lg" disabled={isSubmitting}>
                                {isSubmitting && <Spinner />}
                                {t("button.save")}
                            </Button>
                        )}
                    </form.Subscribe>
                }
            >
                <div className={"bg-muted grid grid-cols-2 gap-1 rounded-[14px] p-1"}>
                    <span
                        className={
                            "bg-card text-foreground flex h-10 items-center justify-center gap-2 rounded-lg text-[13px] font-medium shadow-sm"
                        }
                    >
                        <PenLineIcon className={"size-4"} />
                        {t("label.write-it")}
                    </span>
                    <GreyedOut className={"flex w-full"}>
                        <button
                            type={"button"}
                            className={
                                "text-muted-foreground flex h-10 w-full items-center justify-center gap-2 rounded-lg text-[13px] font-medium"
                            }
                        >
                            <Link2Icon className={"size-4"} />
                            {t("button.import-link")}
                        </button>
                    </GreyedOut>
                </div>

                <div className={"flex flex-col gap-3"}>
                    <GreyedOut className={"flex w-full"}>
                        <button
                            type={"button"}
                            className={
                                "text-muted-foreground grid h-36 w-full place-items-center rounded-2xl border border-dashed"
                            }
                        >
                            <span className={"flex flex-col items-center gap-1 text-[13px]"}>
                                <CameraIcon className={"size-6"} />
                                {t("button.add-photo")}
                            </span>
                        </button>
                    </GreyedOut>

                    <form.Field
                        name="name"
                        validators={{
                            onSubmit: ({ value }) => (value.length === 0 ? t("error.name-required") : undefined),
                            onChange: ({ value }) => (value.length > 255 ? t("error.too-long") : undefined),
                        }}
                    >
                        {(field) => (
                            <div className={"flex flex-col gap-1"}>
                                <input
                                    value={field.state.value}
                                    onChange={(e) => field.handleChange(e.target.value)}
                                    placeholder={tg("label.name")}
                                    aria-label={tg("label.name")}
                                    aria-invalid={field.state.meta.errors.length > 0}
                                    className={cn(FIELD, "h-12 w-full px-3 text-[15px] font-medium")}
                                />
                                <FieldErrors errors={field.state.meta.errors} />
                            </div>
                        )}
                    </form.Field>

                    <form.Field
                        name="description"
                        validators={{
                            onSubmit: ({ value }) => (value.length === 0 ? t("error.description-required") : undefined),
                            onChange: ({ value }) => (value.length > 255 ? t("error.too-long") : undefined),
                        }}
                    >
                        {(field) => (
                            <div className={"flex flex-col gap-1"}>
                                <textarea
                                    rows={3}
                                    value={field.state.value}
                                    onChange={(e) => field.handleChange(e.target.value)}
                                    placeholder={t("placeholder.description")}
                                    aria-label={tg("label.description")}
                                    aria-invalid={field.state.meta.errors.length > 0}
                                    className={cn(FIELD, "w-full resize-none p-3")}
                                />
                                <FieldErrors errors={field.state.meta.errors} />
                            </div>
                        )}
                    </form.Field>

                    <div className={"grid grid-cols-3 gap-3"}>
                        {(
                            [
                                [TimerIcon, t("label.prep-min")],
                                [ClockIcon, t("label.cook-min")],
                                [UsersIcon, t("label.servings")],
                            ] as const
                        ).map(([Icon, label]) => (
                            <GreyedOut key={label} className={"flex w-full"}>
                                <div className={cn(FIELD, "flex h-12 w-full items-center gap-2 px-3")}>
                                    <Icon className={"text-muted-foreground size-4 shrink-0"} />
                                    <span className={"text-muted-foreground truncate"}>{label}</span>
                                </div>
                            </GreyedOut>
                        ))}
                    </div>

                    <GreyedOut className={"flex w-full"}>
                        <div className={"bg-muted grid w-full grid-cols-3 gap-1 rounded-[14px] p-1"}>
                            {[t("button.easy"), t("button.medium"), t("button.hard")].map((difficulty, index) => (
                                <span
                                    key={difficulty}
                                    className={cn(
                                        "flex h-9 items-center justify-center rounded-lg text-[13px] font-medium",
                                        index === 0 ? "bg-card text-foreground shadow-sm" : "text-muted-foreground",
                                    )}
                                >
                                    {difficulty}
                                </span>
                            ))}
                        </div>
                    </GreyedOut>
                </div>

                <section>
                    <h2 className={SECTION_LABEL}>{tg("menu.tags")}</h2>
                    <form.Field name="tags">
                        {(field) => (
                            <TagChooser
                                available={tags?.list ?? []}
                                selected={field.state.value}
                                onChange={(selected) => field.handleChange(selected)}
                            />
                        )}
                    </form.Field>
                </section>

                <section>
                    <h2 className={SECTION_LABEL}>{t("heading.ingredients")}</h2>
                    <form.Field name="ingredients" mode="array">
                        {(ingredients) => (
                            <div className={"bg-card overflow-hidden rounded-2xl border shadow-sm"}>
                                {ingredients.state.value.map((_, index) => (
                                    <div key={index} className={cn("flex flex-col px-3", index > 0 && "border-t")}>
                                        <div className={"flex items-center gap-2"}>
                                            <form.Field
                                                name={`ingredients[${index}].name`}
                                                validators={{
                                                    onSubmit: ({ value, fieldApi }) =>
                                                        value.length === 0 &&
                                                        !isEmptyIngredient(
                                                            fieldApi.form.getFieldValue(`ingredients[${index}]`),
                                                        )
                                                            ? t("error.ingre-name")
                                                            : undefined,
                                                    onChange: ({ value }) =>
                                                        value.length > 255 ? t("error.too-long") : undefined,
                                                }}
                                            >
                                                {(f) => (
                                                    <input
                                                        ref={(element) => {
                                                            if (element && focusNext.current === f.name) {
                                                                focusNext.current = null;
                                                                element.focus();
                                                            }
                                                        }}
                                                        value={f.state.value}
                                                        onChange={(e) => f.handleChange(e.target.value)}
                                                        placeholder={t("placeholder.name-ingredients")}
                                                        aria-label={t("placeholder.name-ingredients")}
                                                        aria-invalid={f.state.meta.errors.length > 0}
                                                        className={
                                                            "placeholder:text-muted-foreground h-12 min-w-0 flex-1 bg-transparent outline-none"
                                                        }
                                                    />
                                                )}
                                            </form.Field>
                                            <form.Field
                                                name={`ingredients[${index}].amount`}
                                                validators={{
                                                    onSubmit: ({ value, fieldApi }) =>
                                                        !value &&
                                                        !isEmptyIngredient(
                                                            fieldApi.form.getFieldValue(`ingredients[${index}]`),
                                                        )
                                                            ? t("error.ingre-amount")
                                                            : undefined,
                                                }}
                                            >
                                                {(f) => (
                                                    <input
                                                        inputMode={"numeric"}
                                                        value={f.state.value || ""}
                                                        onChange={(e) =>
                                                            f.handleChange(Number.parseInt(e.target.value, 10) || 0)
                                                        }
                                                        placeholder={t("placeholder.amount")}
                                                        aria-label={t("placeholder.amount")}
                                                        aria-invalid={f.state.meta.errors.length > 0}
                                                        className={
                                                            "placeholder:text-muted-foreground h-12 w-16 bg-transparent text-right tabular-nums outline-none"
                                                        }
                                                    />
                                                )}
                                            </form.Field>
                                            <form.Field name={`ingredients[${index}].unit`}>
                                                {(f) => (
                                                    <select
                                                        value={f.state.value}
                                                        onChange={(e) => f.handleChange(e.target.value as Units)}
                                                        aria-label={t("placeholder.unit")}
                                                        className={"h-12 w-28 bg-transparent outline-none"}
                                                    >
                                                        {Object.values(Units).map((unit) => (
                                                            <option key={unit} value={unit}>
                                                                {unit}
                                                            </option>
                                                        ))}
                                                    </select>
                                                )}
                                            </form.Field>
                                            <button
                                                type={"button"}
                                                aria-label={t("accessibility.remove-ingredient")}
                                                onClick={() => ingredients.removeValue(index)}
                                                className={
                                                    "text-muted-foreground hover:bg-muted grid size-8 shrink-0 place-items-center rounded-full"
                                                }
                                            >
                                                <XIcon className={"size-[15px]"} />
                                            </button>
                                        </div>
                                        <form.Subscribe
                                            selector={(state) => [
                                                ...(state.fieldMeta[`ingredients[${index}].name`]?.errors ?? []),
                                                ...(state.fieldMeta[`ingredients[${index}].amount`]?.errors ?? []),
                                            ]}
                                        >
                                            {(errors) =>
                                                errors.length > 0 && (
                                                    <div className={"pb-2"}>
                                                        <FieldErrors errors={errors} />
                                                    </div>
                                                )
                                            }
                                        </form.Subscribe>
                                    </div>
                                ))}
                                <button
                                    type={"button"}
                                    onClick={() => {
                                        focusNext.current = `ingredients[${ingredients.state.value.length}].name`;
                                        ingredients.pushValue({ name: "", amount: 0, unit: Units.Gram });
                                    }}
                                    className={cn(
                                        "text-muted-foreground hover:bg-muted flex h-12 w-full items-center gap-2 px-3 text-[13px] font-medium",
                                        ingredients.state.value.length > 0 && "border-t",
                                    )}
                                >
                                    <PlusIcon className={"size-[15px]"} />
                                    {t("button.add-ingredient")}
                                </button>
                            </div>
                        )}
                    </form.Field>
                </section>

                <section>
                    <h2 className={SECTION_LABEL}>{t("heading.steps")}</h2>
                    <form.Field name="steps" mode="array">
                        {(steps) => (
                            <div className={"flex flex-col gap-2"}>
                                <ol className={"flex flex-col gap-2"}>
                                    {steps.state.value.map((_, index) => (
                                        <li
                                            key={index}
                                            className={"bg-card flex gap-4 rounded-2xl border p-4 shadow-sm"}
                                        >
                                            <span
                                                className={
                                                    "text-primary w-5 shrink-0 font-serif text-xl leading-6 font-medium tabular-nums"
                                                }
                                            >
                                                {index + 1}
                                            </span>
                                            <form.Field
                                                name={`steps[${index}].step`}
                                                validators={{
                                                    onSubmit: ({ value }) =>
                                                        value.length === 0 ? t("error.step-length-zero") : undefined,
                                                    onChange: ({ value }) =>
                                                        value.length > 255 ? t("error.step-length-255") : undefined,
                                                }}
                                            >
                                                {(f) => (
                                                    <div className={"flex flex-1 flex-col gap-1"}>
                                                        <textarea
                                                            ref={(element) => {
                                                                if (element && focusNext.current === f.name) {
                                                                    focusNext.current = null;
                                                                    element.focus();
                                                                }
                                                            }}
                                                            rows={2}
                                                            value={f.state.value}
                                                            onChange={(e) => f.handleChange(e.target.value)}
                                                            placeholder={t("placeholder.step-describe")}
                                                            aria-label={t("placeholder.step")}
                                                            aria-invalid={f.state.meta.errors.length > 0}
                                                            className={
                                                                "placeholder:text-muted-foreground resize-none bg-transparent leading-6 outline-none"
                                                            }
                                                        />
                                                        <FieldErrors errors={f.state.meta.errors} />
                                                    </div>
                                                )}
                                            </form.Field>
                                            <button
                                                type={"button"}
                                                aria-label={t("accessibility.remove-step")}
                                                onClick={() => steps.removeValue(index)}
                                                className={
                                                    "text-muted-foreground hover:bg-muted grid size-8 shrink-0 place-items-center rounded-full"
                                                }
                                            >
                                                <XIcon className={"size-[15px]"} />
                                            </button>
                                        </li>
                                    ))}
                                </ol>
                                <button
                                    type={"button"}
                                    onClick={() => {
                                        focusNext.current = `steps[${steps.state.value.length}].step`;
                                        steps.pushValue({ index: steps.state.value.length, step: "" });
                                    }}
                                    className={
                                        "text-muted-foreground hover:bg-muted flex h-12 w-full items-center justify-center gap-2 rounded-2xl border border-dashed text-[13px] font-medium"
                                    }
                                >
                                    <PlusIcon className={"size-[15px]"} />
                                    {t("button.add-step")}
                                </button>
                            </div>
                        )}
                    </form.Field>
                </section>
            </HeadingLayout>
        </form>
    );
}

/**
 * Renders the validation errors of a field
 */
function FieldErrors(props: { errors: Array<string | undefined> }) {
    return props.errors.map((err) => err && <ErrorMessage key={err}>{err}</ErrorMessage>);
}

/**
 * The properties for {@link TagChooser}
 */
type TagChooserProps = {
    /** All tags that can be selected */
    available: Array<SimpleTag>;
    /** The currently selected tags */
    selected: Array<SimpleTag>;
    /** Called with the new selection */
    onChange: (selected: Array<SimpleTag>) => void;
};

/**
 * Every tag as a chip that toggles it, and "New tag" that opens a name and colour editor in place to create one
 */
function TagChooser(props: TagChooserProps) {
    const [t] = useTranslation("recipe");
    const [tg] = useTranslation();
    const createTag = useCreateTag();

    const [newTag, setNewTag] = React.useState<{ name: string; color: TagColors } | null>(null);

    const shown = [
        ...props.available,
        ...props.selected.filter((tag) => !props.available.some((a) => a.uuid === tag.uuid)),
    ];
    const typedName = newTag?.name.trim() ?? "";
    const nameTaken = shown.some((tag) => tag.name.toLowerCase() === typedName.toLowerCase());

    const create = async () => {
        if (!newTag || typedName.length === 0 || nameTaken) return;
        const res = await createTag.mutateAsync({ data: { name: typedName, color: newTag.color } });
        if (isFormError(res)) {
            toast.error(t("error.tag-name-already-exists"));
            return;
        }
        props.onChange([...props.selected, { uuid: res.uuid, name: typedName, color: newTag.color }]);
        setNewTag(null);
    };

    return (
        <div className={"flex flex-col gap-3"}>
            <div className={"flex flex-wrap gap-2"}>
                {shown.map((tag) => {
                    const on = props.selected.some((s) => s.uuid === tag.uuid);
                    return (
                        <button
                            key={tag.uuid}
                            type={"button"}
                            aria-pressed={on}
                            onClick={() =>
                                props.onChange(
                                    on ? props.selected.filter((s) => s.uuid !== tag.uuid) : [...props.selected, tag],
                                )
                            }
                            className={cn(
                                "flex h-8 items-center gap-2 rounded-full border px-3 text-[13px] font-medium",
                                on ? "bg-primary/15 text-primary border-transparent" : "bg-card hover:bg-muted",
                            )}
                        >
                            <span className={cn("size-2 rounded-full", TAG_DOT[tag.color])} />
                            {tag.name}
                        </button>
                    );
                })}
                {newTag === null && (
                    <button
                        type={"button"}
                        onClick={() => setNewTag({ name: "", color: TagColors.Red })}
                        className={
                            "text-muted-foreground hover:bg-muted flex h-8 items-center gap-1.5 rounded-full border border-dashed px-3 text-[13px] font-medium"
                        }
                    >
                        <PlusIcon className={"size-3.5"} />
                        {t("button.new-tag")}
                    </button>
                )}
            </div>
            {newTag !== null && (
                <div className={"bg-card flex flex-col gap-3 rounded-2xl border p-4 shadow-sm"}>
                    <input
                        autoFocus
                        value={newTag.name}
                        onChange={(e) => setNewTag({ ...newTag, name: e.target.value })}
                        onKeyDown={(e) => {
                            if (e.key !== "Enter") return;
                            e.preventDefault();
                            void create();
                        }}
                        placeholder={t("label.tag-name")}
                        aria-label={t("label.tag-name")}
                        aria-invalid={nameTaken}
                        className={cn(FIELD, "h-11 w-full px-3")}
                    />
                    {nameTaken && <ErrorMessage>{t("error.tag-name-already-exists")}</ErrorMessage>}
                    <div role={"radiogroup"} aria-label={tg("label.color")} className={"flex flex-wrap gap-2"}>
                        {Object.values(TagColors).map((color) => (
                            <button
                                key={color}
                                type={"button"}
                                role={"radio"}
                                aria-checked={newTag.color === color}
                                aria-label={color}
                                title={color}
                                onClick={() => setNewTag({ ...newTag, color })}
                                className={cn(
                                    "grid size-8 place-items-center rounded-full border",
                                    newTag.color === color ? "border-foreground" : "border-transparent",
                                )}
                            >
                                <span className={cn("size-4 rounded-full", TAG_DOT[color])} />
                            </button>
                        ))}
                    </div>
                    <div className={"flex justify-end gap-2"}>
                        <Button type="button" variant="ghost" onClick={() => setNewTag(null)}>
                            {t("button.cancel")}
                        </Button>
                        <Button
                            type="button"
                            disabled={typedName.length === 0 || nameTaken || createTag.isPending}
                            onClick={() => void create()}
                        >
                            {createTag.isPending && <Spinner />}
                            {t("button.create-tag")}
                        </Button>
                    </div>
                </div>
            )}
        </div>
    );
}

/** Whether an ingredient row was left blank, such rows are dropped on save */
function isEmptyIngredient(ingredient: Pick<FullIngredient, "name" | "amount">) {
    return ingredient.name.trim().length === 0 && !ingredient.amount;
}
