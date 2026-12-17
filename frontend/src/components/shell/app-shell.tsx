import React, { useState } from "react";
import { Link, useRouterState } from "@tanstack/react-router";
import { useTranslation } from "react-i18next";
import { ChevronRightIcon, MenuIcon, PlusIcon, SearchIcon } from "lucide-react";
import { AppSidebar } from "@/components/shell/app-sidebar.tsx";
import { APP_NAV, isNavActive } from "@/components/shell/app-nav.ts";
import { type BreadcrumbEntry, PageHeaderContext } from "@/components/shell/use-page-header.ts";
import {
    Breadcrumb,
    BreadcrumbItem,
    BreadcrumbLink,
    BreadcrumbList,
    BreadcrumbPage,
    BreadcrumbSeparator,
} from "@/components/ui/breadcrumb.tsx";
import { Sheet, SheetContent, SheetTitle } from "@/components/ui/sheet.tsx";

/**
 * The frame of every page in the app
 *
 * Desktop (`lg`) shows the sidebar, tablet (`md`) an icon rail; both put the page on a raised panel whose header
 * row holds the breadcrumb and the search button. Phones get a slim top bar with the menu, the page title and a
 * new recipe button. Pages set their breadcrumb with `usePageHeader`.
 */
export function AppShell(props: { children: React.ReactNode }) {
    const [tg] = useTranslation();
    const [menuOpen, setMenuOpen] = useState(false);
    const [pageBreadcrumbs, setPageBreadcrumbs] = useState<Array<BreadcrumbEntry>>([]);
    const pathname = useRouterState({ select: (state) => state.location.pathname });

    const section = APP_NAV.find((entry) => entry.to !== undefined && isNavActive(pathname, entry.to));
    const breadcrumbs = pageBreadcrumbs.length > 0 ? pageBreadcrumbs : section ? [{ label: tg(section.label) }] : [];

    return (
        <PageHeaderContext.Provider value={setPageBreadcrumbs}>
            <div className={"bg-sidebar text-foreground min-h-dvh"}>
                <aside className={"fixed inset-y-0 left-0 z-30 hidden w-[76px] md:block lg:w-64"}>
                    <AppSidebar rail={true} />
                </aside>

                <Sheet open={menuOpen} onOpenChange={setMenuOpen}>
                    <SheetContent
                        side={"left"}
                        showCloseButton={false}
                        className={"gap-0 pt-[env(safe-area-inset-top)] md:hidden"}
                    >
                        <SheetTitle className={"sr-only"}>{tg("accessibility.main-navigation")}</SheetTitle>
                        <AppSidebar rail={false} onNavigate={() => setMenuOpen(false)} />
                    </SheetContent>
                </Sheet>

                <header
                    className={
                        "bg-sidebar/85 sticky top-0 z-20 flex h-14 items-center gap-2 px-2 pt-[env(safe-area-inset-top)] backdrop-blur-xl md:hidden"
                    }
                >
                    <button
                        type={"button"}
                        aria-label={tg("accessibility.open-menu")}
                        onClick={() => setMenuOpen(true)}
                        className={"hover:bg-sidebar-accent grid size-10 place-items-center rounded-full"}
                    >
                        <MenuIcon className={"size-5"} />
                    </button>
                    <p className={"flex-1 truncate text-center font-serif text-[17px] font-medium"}>
                        {breadcrumbs.at(-1)?.label}
                    </p>
                    <Link
                        to={"/app/recipes/create"}
                        aria-label={tg("button.new-recipe")}
                        className={"bg-primary text-primary-foreground grid size-10 place-items-center rounded-full"}
                    >
                        <PlusIcon className={"size-5"} />
                    </Link>
                </header>

                <div className={"md:py-2 md:pr-2 md:pl-[76px] lg:pl-64"}>
                    <div className={"bg-background min-h-[calc(100dvh-1rem)] md:rounded-2xl md:border md:shadow-xs"}>
                        <div className={"hidden h-14 items-center gap-2 border-b px-6 md:flex"}>
                            <Breadcrumb className={"min-w-0"}>
                                <BreadcrumbList className={"flex-nowrap"}>
                                    {breadcrumbs.map((entry, idx) => (
                                        <React.Fragment key={idx}>
                                            {idx > 0 && (
                                                <BreadcrumbSeparator className={"[&>svg]:size-4"}>
                                                    <ChevronRightIcon />
                                                </BreadcrumbSeparator>
                                            )}
                                            <BreadcrumbItem className={"min-w-0"}>
                                                {idx === breadcrumbs.length - 1 || entry.link === undefined ? (
                                                    <BreadcrumbPage className={"truncate font-medium"}>
                                                        {entry.label}
                                                    </BreadcrumbPage>
                                                ) : (
                                                    <BreadcrumbLink
                                                        className={"truncate"}
                                                        render={<Link {...entry.link} />}
                                                    >
                                                        {entry.label}
                                                    </BreadcrumbLink>
                                                )}
                                            </BreadcrumbItem>
                                        </React.Fragment>
                                    ))}
                                </BreadcrumbList>
                            </Breadcrumb>
                            <Link
                                to={"/app/recipes"}
                                search={(prev) => (isNavActive(pathname, "/app/recipes") ? prev : {})}
                                state={{ focusSearch: true }}
                                className={
                                    "text-muted-foreground hover:bg-sidebar-accent ml-auto flex h-9 w-56 shrink-0 items-center gap-2 rounded-lg border px-3 text-[13px] transition-colors"
                                }
                            >
                                <SearchIcon className={"size-4"} />
                                {tg("label.search")}
                            </Link>
                        </div>
                        <main className={"px-4 pt-4 pb-24 md:px-8 md:pt-8 md:pb-12"}>{props.children}</main>
                    </div>
                </div>
            </div>
        </PageHeaderContext.Provider>
    );
}
