import { useId, useSyncExternalStore } from "react";
import { useQueryClient } from "@tanstack/react-query";
import { Link, useNavigate, useRouteContext } from "@tanstack/react-router";
import { useTranslation } from "react-i18next";
import {
    ChevronRightIcon,
    GlobeIcon,
    KeyRoundIcon,
    LogOutIcon,
    MonitorIcon,
    MoonIcon,
    ShieldCheckIcon,
    SunIcon,
    TypeIcon,
} from "lucide-react";
import { useGetMe, useLogout } from "@/api/generated/endpoints.ts";
import { Button } from "@/components/ui/button.tsx";
import { GreyedOut } from "@/components/greyed-out.tsx";
import HeadingLayout from "@/components/layouts/heading-layout.tsx";
import { SegmentedControl } from "@/components/segmented-control.tsx";
import { APP_NAV } from "@/components/shell/app-nav.ts";
import type { ThemeChoice } from "@/theme.ts";
import { initials } from "@/utils/initials.ts";

/** The languages the app is translated into */
type Language = "de" | "en";

const SECTION_HEADING = "text-muted-foreground mt-8 mb-2 px-1 text-[13px] font-medium";
const CARD = "bg-card flex flex-col divide-y overflow-hidden rounded-2xl border shadow-sm";
const ROW = "flex min-h-13 w-full items-center gap-3 px-4 text-left";

/**
 * The account page: the profile from the sign-in provider, links to the library, appearance, language and sign out; every change applies at once
 */
export function AccountPage() {
    const [t, i18n] = useTranslation("account");
    const [tg] = useTranslation();
    const navigate = useNavigate();
    const queryClient = useQueryClient();
    const logout = useLogout();
    const { data: account } = useGetMe();
    const { theme } = useRouteContext({ from: "__root__" });

    const themeChoice = useSyncExternalStore(theme.subscribe, theme.choice);
    const language: Language = i18n.language?.startsWith("de") ? "de" : "en";

    const appearanceId = useId();
    const languageId = useId();

    return (
        <HeadingLayout
            heading={t("heading.title")}
            breadcrumbs={[{ label: t("heading.title") }]}
            className={"mx-auto max-w-2xl"}
        >
            <div className={"flex flex-col"}>
                <div className={"bg-card flex items-center gap-4 rounded-2xl border p-4 shadow-sm"}>
                    <span
                        aria-hidden
                        className={
                            "bg-primary/10 text-primary dark:bg-primary/15 grid size-14 shrink-0 place-items-center rounded-full font-serif text-xl font-medium tabular-nums"
                        }
                    >
                        {initials(account?.name ?? "", account?.email)}
                    </span>
                    <div className={"flex min-w-0 flex-1 flex-col"}>
                        <span className={"truncate font-medium"}>{account?.name}</span>
                        <span className={"text-muted-foreground truncate text-sm"}>{account?.email}</span>
                    </div>
                    <GreyedOut>
                        <Button variant={"outline"} size={"sm"}>
                            {t("button.edit")}
                        </Button>
                    </GreyedOut>
                </div>

                <h2 className={SECTION_HEADING}>{tg("heading.library")}</h2>
                <div className={CARD}>
                    {APP_NAV.filter((entry) => entry.group === "library" && entry.to !== undefined).map(
                        ({ id, label, Icon, to }) => (
                            <Link key={id} to={to} className={`${ROW} hover:bg-muted transition-colors`}>
                                <Icon className={"text-muted-foreground size-[18px]"} />
                                <span className={"flex-1"}>{tg(label)}</span>
                                <ChevronRightIcon className={"text-muted-foreground size-4"} />
                            </Link>
                        ),
                    )}
                </div>

                <h2 id={appearanceId} className={SECTION_HEADING}>
                    {t("heading.appearance")}
                </h2>
                <SegmentedControl<ThemeChoice>
                    labelledBy={appearanceId}
                    value={themeChoice}
                    onChange={(choice) => theme.setChoice(choice)}
                    className={"grid grid-cols-3 sm:w-full"}
                    optionClassName={"h-16 flex-col gap-1 text-[13px] [&_svg]:size-[18px]"}
                    options={[
                        { value: "light", label: [<SunIcon key={"icon"} />, t("label.light")] },
                        { value: "dark", label: [<MoonIcon key={"icon"} />, t("label.dark")] },
                        { value: "system", label: [<MonitorIcon key={"icon"} />, t("label.system")] },
                    ]}
                />

                <h2 className={SECTION_HEADING}>{t("heading.sign-in")}</h2>
                <div className={CARD}>
                    <div className={ROW}>
                        <ShieldCheckIcon className={"text-muted-foreground size-[18px]"} />
                        <span className={"flex-1"}>{t("label.single-sign-on")}</span>
                        <span className={"text-muted-foreground flex items-center gap-2 text-[13px]"}>
                            <span className={"size-2 rounded-full bg-emerald-600 dark:bg-emerald-400"} />
                            {t("label.connected")}
                        </span>
                    </div>
                    <GreyedOut className={"flex w-full"}>
                        <button type={"button"} className={ROW}>
                            <KeyRoundIcon className={"text-muted-foreground size-[18px]"} />
                            <span className={"flex-1"}>{t("label.password")}</span>
                            <ChevronRightIcon className={"text-muted-foreground size-4"} />
                        </button>
                    </GreyedOut>
                </div>

                <h2 className={SECTION_HEADING}>{t("heading.preferences")}</h2>
                <div className={CARD}>
                    <div className={`${ROW} flex-wrap py-2`}>
                        <GlobeIcon className={"text-muted-foreground size-[18px]"} />
                        <span id={languageId} className={"flex-1"}>
                            {t("heading.language")}
                        </span>
                        <SegmentedControl<Language>
                            labelledBy={languageId}
                            value={language}
                            onChange={(next) => void i18n.changeLanguage(next)}
                            className={"w-auto"}
                            optionClassName={"flex-none"}
                            options={[
                                { value: "de", label: t("label.deutsch") },
                                { value: "en", label: t("label.english") },
                            ]}
                        />
                    </div>
                    <GreyedOut className={"flex w-full"}>
                        <button type={"button"} className={ROW}>
                            <TypeIcon className={"text-muted-foreground size-[18px]"} />
                            <span className={"flex-1"}>{t("label.text-size")}</span>
                            <span className={"text-muted-foreground"}>{t("label.text-size-default")}</span>
                            <ChevronRightIcon className={"text-muted-foreground size-4"} />
                        </button>
                    </GreyedOut>
                </div>

                <button
                    type={"button"}
                    onClick={async () => {
                        await logout.mutateAsync();
                        queryClient.clear();
                        await navigate({ to: "/" });
                    }}
                    className={
                        "bg-card text-destructive hover:bg-muted mt-6 flex min-h-13 w-full items-center justify-center gap-2 rounded-2xl border font-medium shadow-sm transition-colors"
                    }
                >
                    <LogOutIcon className={"size-[18px]"} />
                    {t("button.sign-out")}
                </button>
            </div>
        </HeadingLayout>
    );
}
