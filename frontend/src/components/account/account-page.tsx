import type React from "react";
import { useId, useSyncExternalStore } from "react";
import { useQueryClient } from "@tanstack/react-query";
import { useNavigate, useRouteContext } from "@tanstack/react-router";
import { useTranslation } from "react-i18next";
import { LogOutIcon, MonitorIcon, MoonIcon, SunIcon } from "lucide-react";
import { useGetMe, useLogout } from "@/api/generated/endpoints.ts";
import { Button } from "@/components/ui/button.tsx";
import HeadingLayout from "@/components/layouts/heading-layout.tsx";
import { SegmentedControl } from "@/components/segmented-control.tsx";
import { Subheading } from "@/components/ui/heading.tsx";
import { Text } from "@/components/ui/text.tsx";
import type { ThemeChoice } from "@/theme.ts";

/** The languages the app is translated into */
type Language = "de" | "en";

/**
 * The account page: the profile from the sign-in provider, appearance and language; every change applies at once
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
            back={{ to: "/app/recipes", search: {} }}
            heading={t("heading.title")}
            breadcrumbs={[{ label: t("heading.title") }]}
        >
            <div className={"flex max-w-2xl flex-col gap-8"}>
                <Section heading={t("heading.profile")} description={t("description.profile")}>
                    <dl className={"bg-card divide-y rounded-lg border"}>
                        {[
                            [t("label.name"), account?.name],
                            [t("label.email"), account?.email],
                        ].map(([term, value]) => (
                            <div
                                key={term}
                                className={"flex flex-col gap-0.5 px-4 py-3 sm:flex-row sm:items-center sm:gap-4"}
                            >
                                <dt className={"text-muted-foreground text-sm sm:w-32"}>{term}</dt>
                                <dd className={"min-w-0 truncate text-sm font-medium"}>{value}</dd>
                            </div>
                        ))}
                    </dl>
                </Section>

                <Section heading={t("heading.appearance")} headingId={appearanceId}>
                    <SegmentedControl<ThemeChoice>
                        labelledBy={appearanceId}
                        value={themeChoice}
                        onChange={(choice) => theme.setChoice(choice)}
                        options={[
                            { value: "light", label: [<SunIcon key={"icon"} />, t("label.light")] },
                            { value: "dark", label: [<MoonIcon key={"icon"} />, t("label.dark")] },
                            { value: "system", label: [<MonitorIcon key={"icon"} />, t("label.system")] },
                        ]}
                    />
                </Section>

                <Section heading={t("heading.language")} headingId={languageId}>
                    <SegmentedControl<Language>
                        labelledBy={languageId}
                        value={language}
                        onChange={(next) => void i18n.changeLanguage(next)}
                        options={[
                            { value: "de", label: t("label.deutsch") },
                            { value: "en", label: t("label.english") },
                        ]}
                    />
                </Section>

                <Button
                    variant={"outline"}
                    className={"text-destructive self-start"}
                    onClick={async () => {
                        await logout.mutateAsync();
                        queryClient.clear();
                        await navigate({ to: "/" });
                    }}
                >
                    <LogOutIcon />
                    {tg("button.logout")}
                </Button>
            </div>
        </HeadingLayout>
    );
}

/**
 * One titled section of the account page
 */
function Section(props: { heading: string; headingId?: string; description?: string; children: React.ReactNode }) {
    return (
        <section className={"flex flex-col gap-3"}>
            <div className={"flex flex-col gap-1"}>
                <Subheading id={props.headingId}>{props.heading}</Subheading>
                {props.description && <Text>{props.description}</Text>}
            </div>
            {props.children}
        </section>
    );
}
