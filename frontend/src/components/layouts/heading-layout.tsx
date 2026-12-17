import type React from "react";
import { Link } from "@tanstack/react-router";
import { useTranslation } from "react-i18next";
import { ArrowLeftIcon } from "lucide-react";
import { Heading } from "@/components/ui/heading.tsx";
import { Text } from "@/components/ui/text.tsx";
import { type BreadcrumbEntry, usePageHeader } from "@/components/shell/use-page-header.ts";
import type { PageLink } from "@/components/shell/page-link.ts";
import { cn } from "@/utils/utils.ts";

/**
 * The properties for {@link HeadingLayout}
 */
export type HeadingLayoutProps = {
    /** The text for the heading */
    heading: string;
    /** The text for the description */
    description?: string;
    /** The breadcrumb trail, shown by the app shell (see `usePageHeader`) */
    breadcrumbs?: Array<BreadcrumbEntry>;
    /** Where the Back button next to the heading leads; without it there is none */
    back?: PageLink;
    /** Actions next to the heading, e.g. a create button or a "..." menu */
    headingChildren?: React.ReactNode;
    /** Everything below the heading */
    children?: React.ReactNode;
    /** Set additional classes */
    className?: string;
};

/**
 * The heading every page starts with, followed by the page's content; its breadcrumbs go to the app shell
 */
export default function HeadingLayout(props: HeadingLayoutProps) {
    const [tg] = useTranslation();
    usePageHeader(props.breadcrumbs ?? []);

    return (
        <div className={cn("flex w-full flex-col gap-6", props.className)}>
            <div className={"flex items-start justify-between gap-4"}>
                <div className={"flex min-w-0 items-center gap-2"}>
                    {props.back && (
                        <Link
                            {...props.back}
                            aria-label={tg("accessibility.back")}
                            className={"bg-card grid size-10 shrink-0 place-items-center rounded-full border"}
                        >
                            <ArrowLeftIcon className={"size-[18px]"} />
                        </Link>
                    )}
                    <div className={"flex min-w-0 flex-col gap-1"}>
                        <Heading>{props.heading}</Heading>
                        {props.description && <Text>{props.description}</Text>}
                    </div>
                </div>
                {props.headingChildren !== undefined && (
                    <div className={"flex shrink-0 items-center gap-2"}>{props.headingChildren}</div>
                )}
            </div>
            <div className={"flex w-full flex-col gap-4"}>{props.children}</div>
        </div>
    );
}
