import React, { Suspense } from "react";
import { Link } from "@tanstack/react-router";
import { useTranslation } from "react-i18next";
import { ChevronRightIcon, MoreHorizontalIcon, PenBoxIcon, PlusIcon, TagIcon, Trash2Icon } from "lucide-react";
import { type SimpleTag, useGetAllRecipes, useGetAllTags } from "@/api/generated/endpoints.ts";
import { CreateTagDialog } from "@/components/dialogs/create-tag.tsx";
import { DeleteTagDialog } from "@/components/dialogs/delete-tag.tsx";
import { EditTagDialog } from "@/components/dialogs/edit-tag.tsx";
import HeadingLayout from "@/components/layouts/heading-layout.tsx";
import { Badge } from "@/components/ui/badge.tsx";
import { Button } from "@/components/ui/button.tsx";
import {
    DropdownMenu,
    DropdownMenuContent,
    DropdownMenuItem,
    DropdownMenuSeparator,
    DropdownMenuTrigger,
} from "@/components/ui/dropdown-menu.tsx";
import { Empty, EmptyContent, EmptyDescription, EmptyHeader, EmptyMedia, EmptyTitle } from "@/components/ui/empty.tsx";
import { filterRecipes, NO_FILTER } from "@/utils/recipe-filter.ts";
import { tagVariant } from "@/utils/tag-variant.ts";

/**
 * The Tags tab: every tag with how many recipes carry it, and creating, editing and deleting tags
 */
export function TagsPage() {
    const [t] = useTranslation("tag");
    const [tg] = useTranslation();

    const { data: tags = [] } = useGetAllTags({ query: { select: (res) => res.list } });
    const { data: recipes = [] } = useGetAllRecipes({ query: { select: (res) => res.list } });

    const [openCreate, setOpenCreate] = React.useState(false);
    const [openEdit, setOpenEdit] = React.useState<SimpleTag>();
    const [openDelete, setOpenDelete] = React.useState<SimpleTag>();

    const sortedTags = React.useMemo(() => [...tags].sort((a, b) => a.name.localeCompare(b.name)), [tags]);
    const recipeCounts = React.useMemo(() => filterRecipes(recipes, NO_FILTER).tagCounts, [recipes]);

    return (
        <HeadingLayout
            breadcrumbs={[{ label: tg("menu.tags") }]}
            heading={tg("menu.tags")}
            headingChildren={
                <Button onClick={() => setOpenCreate(true)}>
                    <PlusIcon />
                    <span className={"max-sm:hidden"}>{t("button.create")}</span>
                    <span className={"sm:hidden"}>{t("button.create-short")}</span>
                </Button>
            }
        >
            {sortedTags.length === 0 ? (
                <Empty className={"border"}>
                    <EmptyHeader>
                        <EmptyMedia variant={"icon"}>
                            <TagIcon />
                        </EmptyMedia>
                        <EmptyTitle>{t("heading.no-tags")}</EmptyTitle>
                        <EmptyDescription>{t("description.no-tags")}</EmptyDescription>
                    </EmptyHeader>
                    <EmptyContent>
                        <Button onClick={() => setOpenCreate(true)}>
                            <PlusIcon />
                            {t("button.create")}
                        </Button>
                    </EmptyContent>
                </Empty>
            ) : (
                <ul aria-label={tg("menu.tags")} className={"bg-card divide-y rounded-lg border"}>
                    {sortedTags.map((tag) => (
                        <li key={tag.uuid} className={"flex items-center gap-1 pr-2"}>
                            <Link
                                to={"/app/recipes"}
                                search={{ tags: [tag.uuid] }}
                                className={
                                    "hover:bg-muted/50 focus-visible:ring-ring/50 flex min-h-14 min-w-0 flex-1 items-center gap-3 rounded-lg px-4 py-3 outline-none focus-visible:ring-3"
                                }
                            >
                                <Badge variant={tagVariant(tag.color)} className={"max-w-full truncate"}>
                                    {tag.name}
                                </Badge>
                                <span className={"text-muted-foreground ml-auto shrink-0 text-sm"}>
                                    {t("label.recipe-count", { count: recipeCounts.get(tag.uuid) ?? 0 })}
                                </span>
                                <ChevronRightIcon aria-hidden className={"text-muted-foreground size-4 shrink-0"} />
                            </Link>
                            <DropdownMenu>
                                <DropdownMenuTrigger
                                    aria-label={t("accessibility.tag-actions", { name: tag.name })}
                                    render={<Button variant={"ghost"} size={"icon"} />}
                                >
                                    <MoreHorizontalIcon />
                                </DropdownMenuTrigger>
                                <DropdownMenuContent align={"end"}>
                                    <DropdownMenuItem onClick={() => setOpenEdit(tag)}>
                                        <PenBoxIcon />
                                        {t("button.edit")}
                                    </DropdownMenuItem>
                                    <DropdownMenuSeparator />
                                    <DropdownMenuItem variant={"destructive"} onClick={() => setOpenDelete(tag)}>
                                        <Trash2Icon />
                                        {t("button.delete")}
                                    </DropdownMenuItem>
                                </DropdownMenuContent>
                            </DropdownMenu>
                        </li>
                    ))}
                </ul>
            )}

            {openCreate && (
                <Suspense>
                    <CreateTagDialog onClose={() => setOpenCreate(false)} />
                </Suspense>
            )}
            {openEdit && (
                <Suspense>
                    <EditTagDialog tag={openEdit} onClose={() => setOpenEdit(undefined)} />
                </Suspense>
            )}
            {openDelete && (
                <Suspense>
                    <DeleteTagDialog tag_uuid={openDelete.uuid} onClose={() => setOpenDelete(undefined)} />
                </Suspense>
            )}
        </HeadingLayout>
    );
}
