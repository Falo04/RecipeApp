import {
    type CreateOrUpdateRecipe,
    type FullIngredient,
    type FullRecipe,
    type SimpleTag,
    Units,
} from "@/api/generated/endpoints";
import { Badge, badgeVariants } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Field, FieldGroup, FieldLabel } from "@/components/ui/field.tsx";
import { Input } from "@/components/ui/form";
import { Subheading } from "@/components/ui/heading.tsx";
import { Command, CommandEmpty, CommandGroup, CommandInput, CommandItem, CommandList } from "@/components/ui/command";
import { Popover, PopoverContent, PopoverTrigger } from "@/components/ui/popover";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { Spinner } from "@/components/ui/spinner.tsx";
import { Textarea } from "@/components/ui/textarea";
import { ErrorMessage, Text } from "@/components/ui/text.tsx";
import { isFormError } from "@/api/form.ts";
import { cn } from "@/utils/utils.ts";
import { useForm } from "@tanstack/react-form";
import {
    TagColors,
    useCreateRecipe,
    useCreateTag,
    useGetAllTags,
    useGetMe,
    useUpdateRecipe,
} from "@/api/generated/endpoints";
import type { VariantProps } from "class-variance-authority";
import {
    ChevronLeftIcon,
    ChevronRightIcon,
    CookingPotIcon,
    LucideCarrot,
    type LucideIcon,
    PlusIcon,
    ReceiptTextIcon,
    X,
} from "lucide-react";
import React from "react";
import { useTranslation } from "react-i18next";
import { toast } from "sonner";

/** Hides the spin buttons of number inputs */
const NO_SPINNER =
    "[appearance:textfield] [&::-webkit-inner-spin-button]:appearance-none [&::-webkit-outer-spin-button]:appearance-none";

/** The steps of the form in order: general information, recipe ingredients, steps */
const FORM_STEPS = ["general", "ingredients", "steps"] as const;

/** One step of the form */
type FormStep = (typeof FORM_STEPS)[number];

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
 * Form to create or update a recipe, one step at a time with a save bar that stays at the bottom
 */
export function RecipeForm(props: RecipeFormProps) {
    const [t] = useTranslation("recipe");
    const [tg] = useTranslation();

    const { data: tags } = useGetAllTags();
    const { data: account } = useGetMe();
    const createRecipe = useCreateRecipe();
    const updateRecipe = useUpdateRecipe();

    const [stepIndex, setStepIndex] = React.useState(0);
    const step = FORM_STEPS[stepIndex];
    const focusOnMount = useFocusOnMount();

    const stepInfo: Record<FormStep, { icon: LucideIcon; title: string; description: string }> = {
        general: { icon: ReceiptTextIcon, title: t("stepper.meta-title"), description: t("stepper.meta-description") },
        ingredients: {
            icon: LucideCarrot,
            title: t("stepper.ingredients-title"),
            description: t("stepper.ingredients-description"),
        },
        steps: { icon: CookingPotIcon, title: t("stepper.steps-title"), description: t("stepper.steps-description") },
    };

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
        onSubmitInvalid: ({ formApi }) => {
            const invalid = Object.entries(formApi.state.fieldMeta)
                .filter(([, meta]) => (meta?.errors.length ?? 0) > 0)
                .map(([name]) => FORM_STEPS.indexOf(stepOfField(name)));
            if (invalid.length > 0) setStepIndex(Math.min(...invalid));
        },
    });

    return (
        <form
            noValidate
            onSubmit={(e) => {
                e.preventDefault();
                void form.handleSubmit();
            }}
            className={"flex w-full flex-col gap-6"}
        >
            <FormStepper
                steps={FORM_STEPS.map((s) => stepInfo[s])}
                current={stepIndex}
                onSelect={setStepIndex}
                label={t("accessibility.form-steps")}
            />

            <FormSection {...stepInfo.general} hidden={step !== "general"}>
                <FieldGroup>
                    <form.Field
                        name="name"
                        validators={{
                            onSubmit: ({ value }) => (value.length === 0 ? t("error.name-required") : undefined),
                            onChange: ({ value }) => (value.length > 255 ? t("error.too-long") : undefined),
                        }}
                    >
                        {(field) => (
                            <Field data-invalid={field.state.meta.errors.length > 0}>
                                <FieldLabel htmlFor="name">{tg("label.name")}</FieldLabel>
                                <Input
                                    id="name"
                                    value={field.state.value}
                                    onChange={(e) => field.handleChange(e.target.value)}
                                    placeholder={t("placeholder.name")}
                                    aria-invalid={field.state.meta.errors.length > 0}
                                />
                                <FieldErrors errors={field.state.meta.errors} />
                            </Field>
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
                            <Field data-invalid={field.state.meta.errors.length > 0}>
                                <FieldLabel htmlFor="description">{tg("label.description")}</FieldLabel>
                                <Textarea
                                    id="description"
                                    value={field.state.value}
                                    onChange={(e) => field.handleChange(e.target.value)}
                                    placeholder={t("placeholder.description")}
                                    className="h-28 resize-none"
                                    aria-invalid={field.state.meta.errors.length > 0}
                                />
                                <FieldErrors errors={field.state.meta.errors} />
                            </Field>
                        )}
                    </form.Field>

                    <form.Field name="tags">
                        {(field) => (
                            <Field>
                                <FieldLabel>{tg("menu.tags")}</FieldLabel>
                                <TagPicker
                                    available={tags?.list ?? []}
                                    selected={field.state.value}
                                    onAdd={(tag) => field.pushValue(tag)}
                                    onRemove={(index) => field.removeValue(index)}
                                />
                            </Field>
                        )}
                    </form.Field>
                </FieldGroup>
            </FormSection>

            <FormSection {...stepInfo.ingredients} hidden={step !== "ingredients"}>
                <form.Field name="ingredients" mode="array">
                    {(ingredients) => (
                        <div className="flex flex-col gap-3">
                            {ingredients.state.value.length > 0 && (
                                <div className="text-muted-foreground hidden gap-2 text-xs font-medium sm:grid sm:grid-cols-[1fr_6rem_9rem_2rem]">
                                    <span>{t("placeholder.name-ingredients")}</span>
                                    <span>{t("placeholder.amount")}</span>
                                    <span>{t("placeholder.unit")}</span>
                                </div>
                            )}
                            {ingredients.state.value.map((_, index) => (
                                <div
                                    key={index}
                                    className="grid grid-cols-[1fr_1fr_2rem] items-start gap-2 max-sm:rounded-lg max-sm:border max-sm:p-3 sm:grid-cols-[1fr_6rem_9rem_2rem]"
                                >
                                    <form.Field
                                        name={`ingredients[${index}].name`}
                                        validators={{
                                            onSubmit: ({ value, fieldApi }) =>
                                                value.length === 0 &&
                                                !isEmptyIngredient(fieldApi.form.getFieldValue(`ingredients[${index}]`))
                                                    ? t("error.ingre-name")
                                                    : undefined,
                                            onChange: ({ value }) =>
                                                value.length > 255 ? t("error.too-long") : undefined,
                                        }}
                                    >
                                        {(f) => (
                                            <div className="col-span-2 flex flex-col gap-1 sm:col-span-1">
                                                <Input
                                                    ref={focusOnMount.ref(f.name)}
                                                    value={f.state.value}
                                                    onChange={(e) => f.handleChange(e.target.value)}
                                                    placeholder={t("placeholder.name-ingredients")}
                                                    aria-label={t("placeholder.name-ingredients")}
                                                    aria-invalid={f.state.meta.errors.length > 0}
                                                />
                                                <FieldErrors errors={f.state.meta.errors} />
                                            </div>
                                        )}
                                    </form.Field>
                                    <Button
                                        type="button"
                                        variant="ghost"
                                        size="icon"
                                        className="sm:order-last"
                                        onClick={() => ingredients.removeValue(index)}
                                    >
                                        <X className="size-4" />
                                        <span className="sr-only">{tg("accessibility.remove")}</span>
                                    </Button>
                                    <form.Field
                                        name={`ingredients[${index}].amount`}
                                        validators={{
                                            onSubmit: ({ value, fieldApi }) =>
                                                !value &&
                                                !isEmptyIngredient(fieldApi.form.getFieldValue(`ingredients[${index}]`))
                                                    ? t("error.ingre-amount")
                                                    : undefined,
                                        }}
                                    >
                                        {(f) => (
                                            <div className="flex flex-col gap-1">
                                                <Input
                                                    type="number"
                                                    inputMode="decimal"
                                                    min={0}
                                                    step="any"
                                                    value={f.state.value || ""}
                                                    onChange={(e) => f.handleChange(Number(e.target.value))}
                                                    placeholder={t("placeholder.amount")}
                                                    aria-label={t("placeholder.amount")}
                                                    className={NO_SPINNER}
                                                    aria-invalid={f.state.meta.errors.length > 0}
                                                />
                                                <FieldErrors errors={f.state.meta.errors} />
                                            </div>
                                        )}
                                    </form.Field>
                                    <form.Field name={`ingredients[${index}].unit`}>
                                        {(f) => (
                                            <Select
                                                value={f.state.value}
                                                onValueChange={(v) => f.handleChange(v as Units)}
                                            >
                                                <SelectTrigger className="w-full" aria-label={t("placeholder.unit")}>
                                                    <SelectValue />
                                                </SelectTrigger>
                                                <SelectContent>
                                                    {Object.values(Units).map((unit) => (
                                                        <SelectItem key={unit} value={unit}>
                                                            {unit}
                                                        </SelectItem>
                                                    ))}
                                                </SelectContent>
                                            </Select>
                                        )}
                                    </form.Field>
                                </div>
                            ))}
                            <Button
                                type="button"
                                variant="outline"
                                className="self-start"
                                onClick={() => {
                                    focusOnMount.request(`ingredients[${ingredients.state.value.length}].name`);
                                    ingredients.pushValue({ name: "", amount: 0, unit: Units.Gram });
                                }}
                            >
                                <PlusIcon className="size-4" />
                                {t("button.add-ingredient")}
                            </Button>
                        </div>
                    )}
                </form.Field>
            </FormSection>

            <FormSection {...stepInfo.steps} hidden={step !== "steps"}>
                <form.Field name="steps" mode="array">
                    {(steps) => (
                        <div className="flex flex-col gap-3">
                            {steps.state.value.map((_, index) => (
                                <div key={index} className="flex items-start gap-3">
                                    <div className="bg-muted text-muted-foreground mt-2 flex size-6 shrink-0 items-center justify-center rounded-full text-xs font-semibold">
                                        {index + 1}
                                    </div>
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
                                            <div className="flex flex-1 flex-col gap-1">
                                                <Textarea
                                                    ref={focusOnMount.ref(f.name)}
                                                    value={f.state.value}
                                                    onChange={(e) => f.handleChange(e.target.value)}
                                                    placeholder={t("placeholder.step")}
                                                    aria-label={t("placeholder.step")}
                                                    className="h-20 resize-none"
                                                    aria-invalid={f.state.meta.errors.length > 0}
                                                />
                                                <FieldErrors errors={f.state.meta.errors} />
                                            </div>
                                        )}
                                    </form.Field>
                                    <Button
                                        type="button"
                                        variant="ghost"
                                        size="icon"
                                        className="mt-1"
                                        onClick={() => steps.removeValue(index)}
                                    >
                                        <X className="size-4" />
                                        <span className="sr-only">{tg("accessibility.remove")}</span>
                                    </Button>
                                </div>
                            ))}
                            <Button
                                type="button"
                                variant="outline"
                                className="self-start"
                                onClick={() => {
                                    focusOnMount.request(`steps[${steps.state.value.length}].step`);
                                    steps.pushValue({ index: steps.state.value.length, step: "" });
                                }}
                            >
                                <PlusIcon className="size-4" />
                                {t("button.add-step")}
                            </Button>
                        </div>
                    )}
                </form.Field>
            </FormSection>

            <div className="bg-background/95 sticky bottom-0 z-20 flex items-center gap-2 border-t py-3 backdrop-blur max-md:-mx-4 max-md:px-4 max-md:pb-[calc(0.75rem+env(safe-area-inset-bottom))]">
                {stepIndex > 0 && (
                    <Button type="button" variant="ghost" size="lg" onClick={() => setStepIndex(stepIndex - 1)}>
                        <ChevronLeftIcon />
                        {t("button.back")}
                    </Button>
                )}
                <div className="flex-1" />
                {stepIndex < FORM_STEPS.length - 1 && (
                    <Button type="button" variant="outline" size="lg" onClick={() => setStepIndex(stepIndex + 1)}>
                        {t("button.next")}
                        <ChevronRightIcon />
                    </Button>
                )}
                <form.Subscribe selector={(state) => state.isSubmitting}>
                    {(isSubmitting) => (
                        <Button type="submit" size="lg" disabled={isSubmitting}>
                            {isSubmitting && <Spinner />}
                            {props.formData ? t("button.update") : t("button.create")}
                        </Button>
                    )}
                </form.Subscribe>
            </div>
        </form>
    );
}

/** The step of the form a field is entered on, by the field's name */
function stepOfField(name: string): FormStep {
    if (name.startsWith("ingredients")) return "ingredients";
    if (name.startsWith("steps")) return "steps";
    return "general";
}

/**
 * The properties for {@link FormStepper}
 */
type FormStepperProps = {
    /** Icon and title of every step in order */
    steps: Array<{ icon: LucideIcon; title: string }>;
    /** Index of the step that is shown */
    current: number;
    /** Called with the index of a step to jump to */
    onSelect: (index: number) => void;
    /** Accessible name of the step list */
    label: string;
};

/**
 * Progress through the steps of the form, every step can be jumped to directly
 */
function FormStepper(props: FormStepperProps) {
    return (
        <nav aria-label={props.label}>
            <ol className="grid grid-cols-3 gap-2">
                {props.steps.map((step, index) => {
                    const Icon = step.icon;
                    const isCurrent = index === props.current;
                    return (
                        <li key={index}>
                            <button
                                type="button"
                                onClick={() => props.onSelect(index)}
                                aria-current={isCurrent ? "step" : undefined}
                                className="group flex w-full flex-col gap-2 text-left"
                            >
                                <span
                                    className={cn(
                                        "bg-border h-1 rounded-full transition-colors",
                                        index <= props.current && "bg-primary",
                                    )}
                                />
                                <span
                                    className={cn(
                                        "text-muted-foreground flex min-w-0 items-center gap-1.5 text-xs font-medium sm:text-sm",
                                        isCurrent && "text-foreground",
                                    )}
                                >
                                    <Icon className="size-4 shrink-0" />
                                    <span className="truncate">{step.title}</span>
                                </span>
                            </button>
                        </li>
                    );
                })}
            </ol>
        </nav>
    );
}

/**
 * The properties for {@link FormSection}
 */
type FormSectionProps = {
    /** Icon shown next to the title */
    icon: LucideIcon;
    /** Title of the section */
    title: string;
    /** Short explanation of the section */
    description: string;
    /** Whether the section is hidden, it stays mounted so its fields keep validating */
    hidden: boolean;
    /** The fields of the section */
    children: React.ReactNode;
};

/**
 * One step of the form: its title and explanation above its fields
 */
function FormSection(props: FormSectionProps) {
    const Icon = props.icon;
    return (
        <section hidden={props.hidden} className="flex flex-col gap-4">
            <div className="flex flex-col gap-1">
                <div className="flex items-center gap-2">
                    <Icon className="text-muted-foreground size-4 shrink-0" />
                    <Subheading level={2}>{props.title}</Subheading>
                </div>
                <Text className="text-sm/6 sm:text-sm/6">{props.description}</Text>
            </div>
            <div className="min-w-0">{props.children}</div>
        </section>
    );
}

/**
 * Renders the validation errors of a field
 */
function FieldErrors(props: { errors: Array<string | undefined> }) {
    return props.errors.map((err) => err && <ErrorMessage key={err}>{err}</ErrorMessage>);
}

/**
 * The properties for {@link TagPicker}
 */
type TagPickerProps = {
    /** All tags that can be selected */
    available: Array<SimpleTag>;
    /** The currently selected tags */
    selected: Array<SimpleTag>;
    /** Called when a tag is selected */
    onAdd: (tag: SimpleTag) => void;
    /** Called with the index of the selected tag that should be removed */
    onRemove: (index: number) => void;
};

/**
 * Shows the selected tags as badges with a searchable popover to add more, a name that matches no tag can be
 * created as a new tag right there
 */
function TagPicker(props: TagPickerProps) {
    const [t] = useTranslation("recipe");
    const createTag = useCreateTag();

    const [open, setOpen] = React.useState(false);
    const [search, setSearch] = React.useState("");
    const [newTagName, setNewTagName] = React.useState<string | null>(null);

    const selectable = props.available.filter((tag) => !props.selected.some((s) => s.uuid === tag.uuid));
    const typedName = search.trim();
    const canCreate =
        typedName.length > 0 && !props.available.some((tag) => tag.name.toLowerCase() === typedName.toLowerCase());

    const changeOpen = (isOpen: boolean) => {
        setOpen(isOpen);
        if (!isOpen) {
            setSearch("");
            setNewTagName(null);
        }
    };

    const create = async (name: string, color: TagColors) => {
        const res = await createTag.mutateAsync({ data: { name, color } });
        if (isFormError(res)) {
            toast.error(t("error.tag-name-already-exists"));
            return;
        }
        props.onAdd({ uuid: res.uuid, name, color });
        changeOpen(false);
    };

    return (
        <div className="flex flex-wrap items-center gap-2">
            {props.selected.map((tag, index) => (
                <Badge key={tag.uuid} variant={tagVariant(tag)}>
                    {tag.name}
                    <button
                        type="button"
                        className="hover:opacity-70"
                        aria-label={t("accessibility.remove-tag", { name: tag.name })}
                        onClick={() => props.onRemove(index)}
                    >
                        <X className="size-3" />
                    </button>
                </Badge>
            ))}
            <Popover open={open} onOpenChange={changeOpen}>
                <PopoverTrigger render={<Button type="button" variant="outline" size="sm" aria-expanded={open} />}>
                    <PlusIcon className="size-3.5" />
                    {t("button.add-tags")}
                </PopoverTrigger>
                <PopoverContent align="start" className="p-0">
                    {newTagName === null ? (
                        <Command>
                            <CommandInput
                                value={search}
                                onValueChange={setSearch}
                                placeholder={t("placeholder.select-tags")}
                            />
                            <CommandList>
                                {!canCreate && <CommandEmpty>{t("placeholder.tags-empty")}</CommandEmpty>}
                                <CommandGroup>
                                    {selectable.map((tag) => (
                                        <CommandItem
                                            key={tag.uuid}
                                            value={tag.name}
                                            onSelect={() => {
                                                props.onAdd(tag);
                                                changeOpen(false);
                                            }}
                                        >
                                            <Badge variant={tagVariant(tag)}>{tag.name}</Badge>
                                        </CommandItem>
                                    ))}
                                </CommandGroup>
                                {canCreate && (
                                    <CommandGroup forceMount>
                                        <CommandItem
                                            forceMount
                                            value={`create-tag ${typedName}`}
                                            onSelect={() => setNewTagName(typedName)}
                                        >
                                            <PlusIcon className="size-4" />
                                            {t("button.create-tag", { name: typedName })}
                                        </CommandItem>
                                    </CommandGroup>
                                )}
                            </CommandList>
                        </Command>
                    ) : (
                        <div className="flex flex-col gap-3 p-3">
                            <Text className="text-sm/6 sm:text-sm/6">
                                {t("label.choose-tag-color", { name: newTagName })}
                            </Text>
                            <div className="grid grid-cols-3 gap-1">
                                {Object.values(TagColors).map((color) => (
                                    <button
                                        key={color}
                                        type="button"
                                        disabled={createTag.isPending}
                                        onClick={() => create(newTagName, color)}
                                        className="hover:bg-muted flex justify-center rounded-md p-1.5 disabled:opacity-50"
                                    >
                                        <Badge variant={tagVariant({ color })}>{color}</Badge>
                                    </button>
                                ))}
                            </div>
                            <Button
                                type="button"
                                variant="ghost"
                                size="sm"
                                className="self-start"
                                onClick={() => setNewTagName(null)}
                            >
                                <ChevronLeftIcon />
                                {t("button.back")}
                            </Button>
                        </div>
                    )}
                </PopoverContent>
            </Popover>
        </div>
    );
}

/**
 * Moves the focus to a field once it mounts, so a freshly added row can be typed into right away
 *
 * @returns `request` to mark the name of the field to focus next, `ref` to attach to a field by its name
 */
function useFocusOnMount() {
    const pending = React.useRef<string | null>(null);

    return {
        request: (name: string) => {
            pending.current = name;
        },
        ref: (name: string) => (element: HTMLElement | null) => {
            if (element && pending.current === name) {
                pending.current = null;
                element.focus();
            }
        },
    };
}

/** Whether an ingredient row was left blank, such rows are dropped on save */
function isEmptyIngredient(ingredient: Pick<FullIngredient, "name" | "amount">) {
    return ingredient.name.trim().length === 0 && !ingredient.amount;
}

/** The badge variant matching the color of a tag */
function tagVariant(tag: Pick<SimpleTag, "color">) {
    return tag.color.toLowerCase() as VariantProps<typeof badgeVariants>["variant"];
}
