import React from "react";
import { Link } from "@tanstack/react-router";
import { useTranslation } from "react-i18next";
import { ChevronLeftIcon } from "lucide-react";
import { Heading } from "@/components/ui/heading.tsx";
import { Text } from "@/components/ui/text.tsx";
import {
    Breadcrumb,
    BreadcrumbItem,
    BreadcrumbLink,
    BreadcrumbList,
    BreadcrumbPage,
    BreadcrumbSeparator,
} from "@/components/ui/breadcrumb.tsx";
import { buttonVariants } from "@/components/ui/button.tsx";
import { UserMenu } from "@/components/shell/user-menu.tsx";
import type { PageLink } from "@/components/shell/page-link.ts";
import { cn } from "@/utils/utils.ts";

/**
 * A single entry of the breadcrumb trail
 */
export type BreadcrumbEntry = {
    /** The text shown for this entry */
    label: string;
    /** Where this entry links to, the last entry is never a link */
    link?: PageLink;
};

/**
 * The properties for {@link HeadingLayout}
 */
export type HeadingLayoutProps = {
    /** The text for the heading */
    heading: string;
    /** The text for the description */
    description?: string;
    /** The breadcrumb trail shown above the heading on desktop */
    breadcrumbs?: Array<BreadcrumbEntry>;
    /**
     * Where the Back button leads. Setting it makes this a sub-page: on mobile a slim bar with Back, title and
     * the actions replaces the large title and the avatar.
     */
    back?: PageLink;
    /** Actions next to the heading, e.g. a create button or a "..." menu */
    headingChildren?: React.ReactNode;
    /** Everything below the heading */
    children?: React.ReactNode;
    /** Set additional classes */
    className?: string;
};

/**
 * The header every page starts with, followed by the page's content
 *
 * Top-level pages (no `back`) show a large title, with the account avatar on mobile. Sub-pages show a slim
 * bar with Back, title and actions on mobile. Desktop shows breadcrumbs above the heading in both cases.
 */
export default function HeadingLayout(props: HeadingLayoutProps) {
    const [tg] = useTranslation();
    const isSubPage = props.back !== undefined;
    const breadcrumbs = props.breadcrumbs ?? [];
    const actions = props.headingChildren !== undefined && (
        <div className={"flex shrink-0 items-center gap-2"}>{props.headingChildren}</div>
    );

    return (
        <div className={cn("flex w-full flex-col gap-6 md:py-4", props.className)}>
            {props.back && (
                <div
                    className={
                        "bg-background/95 sticky top-0 z-20 -mx-4 -mt-4 flex items-center gap-1 border-b px-2 pt-[env(safe-area-inset-top)] backdrop-blur md:hidden"
                    }
                >
                    <div className={"flex h-12 w-full items-center gap-1"}>
                        <Link
                            {...props.back}
                            aria-label={tg("accessibility.back")}
                            className={buttonVariants({ variant: "ghost", size: "icon-lg" })}
                        >
                            <ChevronLeftIcon className={"size-5"} />
                        </Link>
                        <span className={"min-w-0 flex-1 truncate font-serif text-base font-semibold"}>
                            {props.heading}
                        </span>
                        {actions}
                    </div>
                </div>
            )}
            <div className={cn("flex flex-col gap-2", !isSubPage && "max-md:pt-[env(safe-area-inset-top)]")}>
                {breadcrumbs.length > 0 && (
                    <Breadcrumb className={"min-w-0 max-md:hidden"}>
                        <BreadcrumbList>
                            {breadcrumbs.map((entry, idx) => (
                                <React.Fragment key={idx}>
                                    {idx > 0 && <BreadcrumbSeparator />}
                                    <BreadcrumbItem className={"min-w-0"}>
                                        {idx === breadcrumbs.length - 1 || entry.link === undefined ? (
                                            <BreadcrumbPage className={"truncate"}>{entry.label}</BreadcrumbPage>
                                        ) : (
                                            <BreadcrumbLink className={"truncate"} render={<Link {...entry.link} />}>
                                                {entry.label}
                                            </BreadcrumbLink>
                                        )}
                                    </BreadcrumbItem>
                                </React.Fragment>
                            ))}
                        </BreadcrumbList>
                    </Breadcrumb>
                )}
                <div className={"flex items-start justify-between gap-4"}>
                    <div className={"flex min-w-0 flex-col gap-1"}>
                        <Heading className={cn("text-3xl md:text-2xl", isSubPage && "max-md:hidden")}>
                            {props.heading}
                        </Heading>
                        {props.description && <Text>{props.description}</Text>}
                    </div>
                    <div className={cn("flex shrink-0 items-center gap-3", isSubPage && "max-md:hidden")}>
                        {actions}
                        {!isSubPage && (
                            <div className={"md:hidden"}>
                                <UserMenu variant={"avatar"} />
                            </div>
                        )}
                    </div>
                </div>
            </div>
            <div className={"flex w-full flex-col gap-4"}>{props.children}</div>
        </div>
    );
}
