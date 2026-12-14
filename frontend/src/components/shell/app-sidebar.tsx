import { Link, useRouterState } from "@tanstack/react-router";
import { useTranslation } from "react-i18next";
import { Soup } from "lucide-react";
import {
    Sidebar,
    SidebarContent,
    SidebarFooter,
    SidebarGroup,
    SidebarGroupContent,
    SidebarHeader,
    SidebarMenu,
    SidebarMenuButton,
    SidebarMenuItem,
} from "@/components/ui/sidebar.tsx";
import { APP_NAV, isNavActive } from "@/components/shell/app-nav.ts";
import { UserMenu } from "@/components/shell/user-menu.tsx";

/**
 * The desktop navigation: brand, the entries of {@link APP_NAV} as one group and the account at the bottom
 */
export function AppSidebar() {
    const [tg] = useTranslation();
    const pathname = useRouterState({ select: (state) => state.location.pathname });

    return (
        <Sidebar variant={"inset"}>
            <SidebarHeader className={"border-sidebar-border border-b p-2 pb-3"}>
                <SidebarMenu>
                    <SidebarMenuItem>
                        <SidebarMenuButton
                            size={"lg"}
                            className={"hover:bg-transparent active:bg-transparent"}
                            render={<Link to={"/"} activeOptions={{ exact: true }} />}
                        >
                            <div className="bg-sidebar-primary text-sidebar-primary-foreground flex aspect-square size-8 items-center justify-center rounded-lg">
                                <Soup className="size-4" />
                            </div>
                            <span className="truncate font-serif text-base font-semibold">{tg("menu.app-title")}</span>
                        </SidebarMenuButton>
                    </SidebarMenuItem>
                </SidebarMenu>
            </SidebarHeader>
            <SidebarContent className={"py-2"}>
                <SidebarGroup>
                    <SidebarGroupContent>
                        <SidebarMenu>
                            {APP_NAV.map(({ id, label, Icon, to, link }) => {
                                const isActive = isNavActive(pathname, to);
                                return (
                                    <SidebarMenuItem key={id}>
                                        <SidebarMenuButton
                                            isActive={isActive}
                                            render={<Link {...link} aria-current={isActive ? "page" : undefined} />}
                                            className={
                                                "[&_svg]:text-muted-foreground h-9 gap-3 rounded-lg px-2 font-medium [&_svg]:size-5! hover:[&_svg]:text-current data-active:[&_svg]:text-current"
                                            }
                                        >
                                            <Icon />
                                            <span>{tg(label)}</span>
                                        </SidebarMenuButton>
                                    </SidebarMenuItem>
                                );
                            })}
                        </SidebarMenu>
                    </SidebarGroupContent>
                </SidebarGroup>
            </SidebarContent>
            <SidebarFooter className={"border-sidebar-border border-t"}>
                <UserMenu variant={"sidebar"} />
            </SidebarFooter>
        </Sidebar>
    );
}
