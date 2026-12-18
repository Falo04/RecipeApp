import React from "react";
import { Link } from "@tanstack/react-router";
import { useTranslation } from "react-i18next";
import { toast } from "sonner";
import { clsx } from "clsx";
import { ChevronRightIcon, PencilIcon, PlusIcon, TagIcon } from "lucide-react";
import {
    type SimpleTag,
    TagColors,
    useCreateTag,
    useDeleteTag,
    useGetAllRecipes,
    useGetAllTags,
    useUpdateTag,
} from "@/api/generated/endpoints.ts";
import { isFormError } from "@/api/form.ts";
import HeadingLayout from "@/components/layouts/heading-layout.tsx";
import { Button } from "@/components/ui/button.tsx";
import { Form, Input } from "@/components/ui/form.tsx";
import { ErrorMessage } from "@/components/ui/text.tsx";
import { Empty, EmptyDescription, EmptyHeader, EmptyMedia, EmptyTitle } from "@/components/ui/empty.tsx";
import { filterRecipes, NO_FILTER } from "@/utils/recipe-filter.ts";
import { TAG_DOT } from "@/utils/tag-dot.ts";

/**
 * The Tags page: every tag with how many recipes carry it; creating, editing and deleting happen inline
 */
export function TagsPage() {
    const [t] = useTranslation("tag");
    const [tg] = useTranslation();

    const { data: tags = [] } = useGetAllTags({ query: { select: (res) => res.list } });
    const { data: recipes = [] } = useGetAllRecipes({ query: { select: (res) => res.list } });

    const [editing, setEditing] = React.useState<"new" | string>();

    const sortedTags = React.useMemo(() => [...tags].sort((a, b) => a.name.localeCompare(b.name)), [tags]);
    const recipeCounts = React.useMemo(() => filterRecipes(recipes, NO_FILTER).tagCounts, [recipes]);

    return (
        <HeadingLayout
            breadcrumbs={[{ label: tg("menu.tags") }]}
            heading={tg("menu.tags")}
            className={"mx-auto max-w-2xl"}
            headingChildren={
                <Button className={"h-9 px-4"} onClick={() => setEditing("new")} disabled={editing === "new"}>
                    <PlusIcon />
                    {t("button.new")}
                </Button>
            }
        >
            {sortedTags.length === 0 && editing !== "new" ? (
                <Empty className={"border"}>
                    <EmptyHeader>
                        <EmptyMedia variant={"icon"}>
                            <TagIcon />
                        </EmptyMedia>
                        <EmptyTitle>{t("heading.no-tags")}</EmptyTitle>
                        <EmptyDescription>{t("description.no-tags")}</EmptyDescription>
                    </EmptyHeader>
                </Empty>
            ) : (
                <ul aria-label={tg("menu.tags")} className={"bg-card divide-y overflow-hidden rounded-2xl border"}>
                    {editing === "new" && (
                        <li>
                            <TagEditor onClose={() => setEditing(undefined)} />
                        </li>
                    )}
                    {sortedTags.map((tag) => (
                        <li key={tag.uuid}>
                            <div className={"flex items-center pr-2"}>
                                <Link
                                    to={"/app/recipes"}
                                    search={{ tags: [tag.uuid] }}
                                    className={
                                        "hover:bg-muted/50 focus-visible:ring-ring/50 flex min-h-14 min-w-0 flex-1 items-center gap-3 px-4 outline-none focus-visible:ring-3"
                                    }
                                >
                                    <span className={"grid w-4 shrink-0 place-items-center"}>
                                        <span className={clsx("size-2.5 rounded-full", TAG_DOT[tag.color])} />
                                    </span>
                                    <span className={"min-w-0 flex-1 truncate font-medium"}>{tag.name}</span>
                                    <span className={"text-muted-foreground shrink-0 text-[13px] tabular-nums"}>
                                        {t("label.recipe-count", { count: recipeCounts.get(tag.uuid) ?? 0 })}
                                    </span>
                                    <ChevronRightIcon aria-hidden className={"text-muted-foreground size-4 shrink-0"} />
                                </Link>
                                <Button
                                    variant={"ghost"}
                                    size={"icon"}
                                    className={"rounded-full"}
                                    aria-label={t("accessibility.edit", { name: tag.name })}
                                    aria-expanded={editing === tag.uuid}
                                    onClick={() => setEditing(editing === tag.uuid ? undefined : tag.uuid)}
                                >
                                    <PencilIcon />
                                </Button>
                            </div>
                            {editing === tag.uuid && <TagEditor tag={tag} onClose={() => setEditing(undefined)} />}
                        </li>
                    ))}
                </ul>
            )}
        </HeadingLayout>
    );
}

/** The properties for {@link TagEditor} */
type TagEditorProps = {
    /** The tag to edit; without it the editor creates a new one */
    tag?: SimpleTag;
    /** Called once the editor is done: saved, deleted or cancelled */
    onClose: () => void;
};

/**
 * The inline editor for a tag's name and colour, which also deletes an existing tag after a confirm
 */
function TagEditor(props: TagEditorProps) {
    const [t] = useTranslation("tag");
    const [tg] = useTranslation();
    const createTag = useCreateTag();
    const updateTag = useUpdateTag();
    const deleteTag = useDeleteTag();

    const [name, setName] = React.useState(props.tag?.name ?? "");
    const [color, setColor] = React.useState<TagColors>(props.tag?.color ?? TagColors.Blue);
    const [error, setError] = React.useState<string>();
    const [confirmDelete, setConfirmDelete] = React.useState(false);
    const id = React.useId();

    return (
        <Form
            className={"border-border flex flex-col gap-4 p-4 [li>&]:not-first:border-t"}
            onSubmit={async () => {
                if (name.trim() === "") return setError(t("error.name-required"));
                if (name.length > 255) return setError(t("error.too-long"));

                const data = { name, color };
                const res = props.tag
                    ? await updateTag.mutateAsync({ tagUuid: props.tag.uuid, data })
                    : await createTag.mutateAsync({ data });
                if (isFormError(res)) {
                    if (res.error.name_already_exists) setError(t("error.name-already-exists"));
                    return;
                }
                toast.success(t(props.tag ? "toast.updated-success" : "toast.created-success"));
                props.onClose();
            }}
        >
            <div className={"flex flex-col gap-2"} onKeyDown={(e) => e.key === "Escape" && props.onClose()}>
                <label htmlFor={`${id}-name`} className={"text-muted-foreground px-1 text-[13px] font-medium"}>
                    {tg("label.name")}
                </label>
                <Input
                    id={`${id}-name`}
                    autoFocus
                    value={name}
                    aria-invalid={error !== undefined}
                    onChange={(e) => {
                        setName(e.target.value);
                        setError(undefined);
                    }}
                    className={"h-11"}
                />
                {error && <ErrorMessage>{error}</ErrorMessage>}
            </div>
            <fieldset className={"flex flex-col gap-2"}>
                <legend className={"text-muted-foreground mb-2 px-1 text-[13px] font-medium"}>
                    {tg("label.color")}
                </legend>
                <div className={"flex flex-wrap gap-1"}>
                    {Object.values(TagColors).map((option) => (
                        <label
                            key={option}
                            title={option}
                            className={
                                "has-checked:ring-primary has-focus-visible:outline-ring grid size-8 cursor-pointer place-items-center rounded-full has-checked:ring-2 has-focus-visible:outline-2"
                            }
                        >
                            <input
                                type={"radio"}
                                name={`${id}-color`}
                                value={option}
                                aria-label={option}
                                checked={color === option}
                                onChange={() => setColor(option)}
                                className={"sr-only"}
                            />
                            <span className={clsx("size-4 rounded-full", TAG_DOT[option])} />
                        </label>
                    ))}
                </div>
            </fieldset>
            <div className={"flex flex-wrap items-center gap-2"}>
                <Button type={"submit"} className={"h-9 px-4"}>
                    {t("button.save")}
                </Button>
                <Button type={"button"} variant={"ghost"} className={"h-9 px-4"} onClick={props.onClose}>
                    {t("button.cancel")}
                </Button>
                {props.tag && (
                    <div className={"ml-auto flex gap-2"}>
                        {confirmDelete ? (
                            <>
                                <Button
                                    type={"button"}
                                    variant={"destructive"}
                                    className={"h-9 px-4"}
                                    onClick={async () => {
                                        await deleteTag.mutateAsync({ tagUuid: props.tag!.uuid });
                                        toast.success(t("toast.deleted-success"));
                                        props.onClose();
                                    }}
                                >
                                    {t("button.delete-confirm")}
                                </Button>
                                <Button
                                    type={"button"}
                                    variant={"ghost"}
                                    className={"h-9 px-4"}
                                    onClick={() => setConfirmDelete(false)}
                                >
                                    {t("button.keep")}
                                </Button>
                            </>
                        ) : (
                            <Button
                                type={"button"}
                                variant={"destructive"}
                                className={"h-9 px-4"}
                                onClick={() => setConfirmDelete(true)}
                            >
                                {t("button.delete")}
                            </Button>
                        )}
                    </div>
                )}
            </div>
        </Form>
    );
}
