import { Link, useRouterState } from "@tanstack/react-router";
import { useTranslation } from "react-i18next";
import { APP_NAV, isFullScreenPage, isNavActive } from "@/components/shell/app-nav.ts";
import { cn } from "@/utils/utils.ts";

/**
 * The mobile navigation: one tab per entry of {@link APP_NAV}, fixed to the bottom edge above the safe area
 */
export function BottomTabBar() {
    const [tg] = useTranslation();
    const pathname = useRouterState({ select: (state) => state.location.pathname });

    if (isFullScreenPage(pathname)) return null;

    return (
        <nav
            aria-label={tg("accessibility.main-navigation")}
            className={
                "bg-background/95 fixed inset-x-0 bottom-0 z-30 border-t pb-[env(safe-area-inset-bottom)] backdrop-blur md:hidden"
            }
        >
            <ul className={"flex h-16"}>
                {APP_NAV.map(({ id, label, Icon, to, link }) => {
                    const isActive = isNavActive(pathname, to);
                    return (
                        <li key={id} className={"flex flex-1"}>
                            <Link
                                {...link}
                                aria-current={isActive ? "page" : undefined}
                                className={cn(
                                    "text-muted-foreground flex flex-1 flex-col items-center justify-center gap-1 text-xs font-medium transition-colors",
                                    isActive && "text-primary",
                                )}
                            >
                                <Icon className={"size-6"} strokeWidth={isActive ? 2.25 : 1.75} />
                                <span>{tg(label)}</span>
                            </Link>
                        </li>
                    );
                })}
            </ul>
        </nav>
    );
}
