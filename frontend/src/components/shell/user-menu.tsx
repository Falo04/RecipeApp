import type React from "react";
import { useQueryClient } from "@tanstack/react-query";
import { Link, useNavigate } from "@tanstack/react-router";
import { useTranslation } from "react-i18next";
import { ChevronsUpDownIcon, LogOutIcon, UserRoundIcon } from "lucide-react";
import { useGetMe, useLogout } from "@/api/generated/endpoints.ts";
import {
    DropdownMenu,
    DropdownMenuContent,
    DropdownMenuGroup,
    DropdownMenuItem,
    DropdownMenuSeparator,
    DropdownMenuTrigger,
} from "@/components/ui/dropdown-menu.tsx";
import { SidebarMenu, SidebarMenuButton, SidebarMenuItem } from "@/components/ui/sidebar.tsx";
import { initials } from "@/utils/initials.ts";
import { cn } from "@/utils/utils.ts";

/**
 * A round badge with the account's initials
 */
export function UserAvatar(props: { name: string; email: string; className?: string }) {
    return (
        <span
            aria-hidden
            className={cn(
                "bg-primary text-primary-foreground flex size-8 shrink-0 items-center justify-center rounded-full text-xs font-semibold",
                props.className,
            )}
        >
            {initials(props.name, props.email)}
        </span>
    );
}

/**
 * The properties for {@link UserMenu}
 */
export type UserMenuProps = {
    /** `avatar`: just the round avatar (mobile page header); `sidebar`: avatar, name and email as a sidebar row */
    variant: "avatar" | "sidebar";
};

/**
 * The account menu: who is logged in, a link to the account page and log out
 */
export function UserMenu(props: UserMenuProps) {
    const [tg] = useTranslation();
    const { data: account } = useGetMe();
    const navigate = useNavigate();
    const queryClient = useQueryClient();
    const logout = useLogout();

    if (!account) return null;

    const identity = (
        <span className={"grid min-w-0 flex-1 text-left text-sm leading-tight"}>
            <span className={"truncate font-medium"}>{account.name}</span>
            <span className={"text-muted-foreground truncate text-xs"}>{account.email}</span>
        </span>
    );

    const menu = (trigger: React.ReactElement, side: "bottom" | "right" | "top") => (
        <DropdownMenu modal={false}>
            <DropdownMenuTrigger aria-label={tg("accessibility.account-menu")} render={trigger} />
            <DropdownMenuContent side={side} align={"end"} className={"w-60"}>
                <div className={"flex items-center gap-2 px-1.5 py-1.5"}>
                    <UserAvatar name={account.name} email={account.email} />
                    {identity}
                </div>
                <DropdownMenuSeparator />
                <DropdownMenuGroup>
                    <DropdownMenuItem render={<Link to={"/app/account"} />}>
                        <UserRoundIcon />
                        {tg("button.account")}
                    </DropdownMenuItem>
                    <DropdownMenuItem
                        onClick={async () => {
                            await logout.mutateAsync();
                            queryClient.clear();
                            await navigate({ to: "/" });
                        }}
                    >
                        <LogOutIcon />
                        {tg("button.logout")}
                    </DropdownMenuItem>
                </DropdownMenuGroup>
            </DropdownMenuContent>
        </DropdownMenu>
    );

    if (props.variant === "avatar") {
        return menu(
            <button className={"focus-visible:ring-ring/50 rounded-full outline-none focus-visible:ring-3"}>
                <UserAvatar name={account.name} email={account.email} />
            </button>,
            "bottom",
        );
    }

    return (
        <SidebarMenu>
            <SidebarMenuItem>
                {menu(
                    <SidebarMenuButton size={"lg"} className={"aria-expanded:bg-sidebar-accent"}>
                        <UserAvatar name={account.name} email={account.email} className={"rounded-lg"} />
                        {identity}
                        <ChevronsUpDownIcon className={"ml-auto size-4"} />
                    </SidebarMenuButton>,
                    "right",
                )}
            </SidebarMenuItem>
        </SidebarMenu>
    );
}
