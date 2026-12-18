import { Link, useRouteContext, useRouterState } from "@tanstack/react-router";
import { useId, useSyncExternalStore } from "react";
import { ChefHatIcon, MonitorIcon, MoonIcon, PlusIcon, SunIcon } from "lucide-react";
import { useTranslation } from "react-i18next";
import { clsx } from "clsx";
import { APP_NAV, isNavActive } from "@/components/shell/app-nav.ts";
import { GreyedOut } from "@/components/greyed-out.tsx";
import { useGetAllRecipes, useGetAllTags, useGetMe } from "@/api/generated/endpoints.ts";
import { initials } from "@/utils/initials.ts";
import { filterRecipes, NO_FILTER } from "@/utils/recipe-filter.ts";
import { TAG_DOT } from "@/utils/tag-dot.ts";

/** The props of {@link AppSidebar} */
export type AppSidebarProps = {
    /** Shrink to an icon rail below `lg` (tablet); the phone menu shows the full sidebar */
    rail: boolean;
    /** Called after any link was followed, so the phone menu can close */
    onNavigate?: () => void;
};

/**
 * The navigation of the app shell: logo, new recipe, the entries of {@link APP_NAV}, the tags and the account
 */
export function AppSidebar(props: AppSidebarProps) {
    const [tg] = useTranslation();
    const pathname = useRouterState({ select: (state) => state.location.pathname });
    const filteredTags = useRouterState({
        select: (state) =>
            isNavActive(state.location.pathname, "/app/recipes") ? (state.location.search.tags ?? []) : [],
    });

    const { data: recipes = [] } = useGetAllRecipes({ query: { select: (res) => res.list } });
    const { data: tags = [] } = useGetAllTags({ query: { select: (res) => res.list } });
    const tagCounts = filterRecipes(recipes, NO_FILTER).tagCounts;

    const { data: account } = useGetMe();
    const { theme } = useRouteContext({ from: "__root__" });
    const themeChoice = useSyncExternalStore(theme.subscribe, theme.choice);
    const ThemeIcon = { light: SunIcon, dark: MoonIcon, system: MonitorIcon }[themeChoice];
    const onAccount = isNavActive(pathname, "/app/account");

    const tagsId = useId();
    const railHidden = props.rail ? "hidden lg:inline" : "";

    return (
        <div className={"flex h-full flex-col gap-0.5 overflow-y-auto p-3"}>
            <Link
                to={"/"}
                aria-label={tg("menu.app-title")}
                activeOptions={{ exact: true }}
                onClick={props.onNavigate}
                className={clsx(
                    "mb-4 flex h-10 items-center gap-2 px-3",
                    props.rail && "justify-center lg:justify-start",
                )}
            >
                <ChefHatIcon className={"text-primary size-5 shrink-0"} />
                <span className={clsx("font-serif text-xl leading-none font-medium", railHidden)}>
                    {tg("menu.app-title")}
                </span>
            </Link>

            <Link
                to={"/app/recipes/create"}
                title={tg("button.new-recipe")}
                onClick={props.onNavigate}
                className={clsx(
                    "bg-primary text-primary-foreground mb-4 flex h-9 items-center justify-center gap-3 rounded-lg text-[13px] font-medium transition-transform active:scale-[0.97] motion-reduce:transition-none motion-reduce:active:scale-100",
                    props.rail ? "lg:justify-start lg:px-3" : "justify-start px-3",
                )}
            >
                <PlusIcon className={"size-[18px] shrink-0"} />
                <span className={railHidden}>{tg("button.new-recipe")}</span>
            </Link>

            <nav aria-label={tg("accessibility.main-navigation")} className={"flex flex-col gap-0.5"}>
                {(["main", "library"] as const).map((group) => (
                    <div key={group} className={"contents"}>
                        {group === "library" && (
                            <>
                                <p
                                    className={clsx(
                                        "text-muted-foreground mt-6 mb-2 px-3 text-xs font-medium",
                                        props.rail && "hidden lg:block",
                                    )}
                                >
                                    {tg("heading.library")}
                                </p>
                                {props.rail && <div className={"bg-border mx-3 my-2 h-px lg:hidden"} />}
                            </>
                        )}
                        <ul className={"flex flex-col gap-0.5"}>
                            {APP_NAV.filter((entry) => entry.group === group).map(({ id, label, Icon, to }) => {
                                const isActive = to !== undefined && isNavActive(pathname, to);
                                const itemClass = clsx(
                                    "flex h-9 w-full items-center gap-3 rounded-lg px-3 text-sm transition-colors",
                                    props.rail && "justify-center lg:justify-start",
                                    isActive
                                        ? "bg-sidebar-accent text-foreground font-medium"
                                        : "text-muted-foreground hover:bg-sidebar-accent hover:text-foreground",
                                );
                                const content = (
                                    <>
                                        <Icon className={"size-[18px] shrink-0"} />
                                        <span className={clsx("flex-1 text-left", railHidden)}>{tg(label)}</span>
                                    </>
                                );
                                return (
                                    <li key={id} className={"flex"}>
                                        {to === undefined ? (
                                            <GreyedOut className={"flex w-full"}>
                                                <span title={tg(label)} className={itemClass}>
                                                    {content}
                                                </span>
                                            </GreyedOut>
                                        ) : (
                                            <Link
                                                to={to}
                                                title={tg(label)}
                                                aria-current={isActive ? "page" : undefined}
                                                className={itemClass}
                                                onClick={props.onNavigate}
                                            >
                                                {content}
                                            </Link>
                                        )}
                                    </li>
                                );
                            })}
                        </ul>
                    </div>
                ))}
            </nav>

            <div className={clsx(props.rail && "hidden lg:block")}>
                <p id={tagsId} className={"text-muted-foreground mt-6 mb-2 px-3 text-xs font-medium"}>
                    {tg("menu.tags")}
                </p>
                <ul aria-labelledby={tagsId} className={"flex flex-col gap-0.5"}>
                    {[...tags]
                        .sort((a, b) => a.name.localeCompare(b.name))
                        .map((tag) => (
                            <li key={tag.uuid} className={"flex"}>
                                <Link
                                    to={"/app/recipes"}
                                    search={{ tags: [tag.uuid] }}
                                    onClick={props.onNavigate}
                                    className={clsx(
                                        "flex h-8 w-full items-center gap-3 rounded-lg px-3 text-[13px] transition-colors",
                                        filteredTags.includes(tag.uuid)
                                            ? "bg-sidebar-accent text-foreground font-medium"
                                            : "text-muted-foreground hover:bg-sidebar-accent hover:text-foreground",
                                    )}
                                >
                                    <span className={"grid w-[18px] place-items-center"}>
                                        <span className={clsx("size-2 rounded-full", TAG_DOT[tag.color])} />
                                    </span>
                                    <span className={"min-w-0 flex-1 truncate text-left"}>{tag.name}</span>
                                    <span className={"text-muted-foreground text-xs tabular-nums"}>
                                        {tagCounts.get(tag.uuid) ?? 0}
                                    </span>
                                </Link>
                            </li>
                        ))}
                </ul>
            </div>

            <div
                className={clsx(
                    "mt-auto flex items-center gap-2 rounded-lg p-1",
                    props.rail && "flex-col lg:flex-row",
                    onAccount && "bg-sidebar-accent",
                )}
            >
                <Link
                    to={"/app/account"}
                    aria-current={onAccount ? "page" : undefined}
                    title={account?.name}
                    onClick={props.onNavigate}
                    className={"flex min-w-0 flex-1 items-center gap-3 rounded-lg text-left"}
                >
                    <span
                        aria-hidden
                        className={
                            "bg-primary/10 text-primary dark:bg-primary/15 grid size-9 shrink-0 place-items-center rounded-full text-xs font-medium tabular-nums"
                        }
                    >
                        {initials(account?.name ?? "", account?.email)}
                    </span>
                    <span className={clsx("min-w-0", props.rail && "hidden lg:block")}>
                        <span className={"block truncate text-[13px] font-medium"}>{account?.name}</span>
                        <span className={"text-muted-foreground block truncate text-xs"}>{account?.email}</span>
                    </span>
                </Link>
                <button
                    type={"button"}
                    aria-label={tg("accessibility.theme", { theme: tg(`label.theme-${themeChoice}`) })}
                    title={tg("accessibility.theme", { theme: tg(`label.theme-${themeChoice}`) })}
                    onClick={() =>
                        theme.setChoice(({ light: "dark", dark: "system", system: "light" } as const)[themeChoice])
                    }
                    className={
                        "text-muted-foreground hover:bg-sidebar-accent hover:text-foreground grid size-9 shrink-0 place-items-center rounded-full transition-colors"
                    }
                >
                    <ThemeIcon className={"size-[18px]"} />
                </button>
            </div>
        </div>
    );
}
