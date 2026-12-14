import type React from "react";
import { useId, useState } from "react";
import { useTranslation } from "react-i18next";
import { MonitorIcon, MoonIcon, SunIcon } from "lucide-react";
import { useGetMe } from "@/api/generated/endpoints.ts";
import HeadingLayout from "@/components/layouts/heading-layout.tsx";
import { SegmentedControl } from "@/components/segmented-control.tsx";
import { Subheading } from "@/components/ui/heading.tsx";
import { Text } from "@/components/ui/text.tsx";
import type { ThemeChoice, ThemeController } from "@/theme.ts";

/** The languages the app is translated into */
type Language = "de" | "en";

/**
 * The properties for {@link AccountPage}
 */
export type AccountPageProps = {
    /** The running theme the Appearance section switches */
    theme: ThemeController;
};

/**
 * The account page: the profile from the sign-in provider, appearance and language; every change applies at once
 */
export function AccountPage(props: AccountPageProps) {
    const [t, i18n] = useTranslation("account");
    const [tg] = useTranslation();
    const { data: account } = useGetMe();

    const [themeChoice, setThemeChoice] = useState<ThemeChoice>(() => props.theme.choice());
    const language: Language = i18n.language?.startsWith("de") ? "de" : "en";

    const appearanceId = useId();
    const languageId = useId();

    return (
        <HeadingLayout
            back={{ to: "/app/recipes", search: { page: 1, search: "" } }}
            heading={t("heading.title")}
            breadcrumbs={[{ label: tg("button.account") }]}
        >
            <div className={"flex max-w-2xl flex-col gap-8"}>
                <Section heading={t("heading.profile")} description={t("description.profile")}>
                    <dl className={"bg-card divide-y rounded-lg border"}>
                        <ProfileRow term={t("label.name")} value={account?.name} />
                        <ProfileRow term={t("label.email")} value={account?.email} />
                    </dl>
                </Section>

                <Section heading={t("heading.appearance")} headingId={appearanceId}>
                    <SegmentedControl<ThemeChoice>
                        labelledBy={appearanceId}
                        value={themeChoice}
                        onChange={(choice) => {
                            props.theme.setChoice(choice);
                            setThemeChoice(choice);
                        }}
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

/**
 * One read-only line of the profile
 */
function ProfileRow(props: { term: string; value?: string }) {
    return (
        <div className={"flex flex-col gap-0.5 px-4 py-3 sm:flex-row sm:items-center sm:gap-4"}>
            <dt className={"text-muted-foreground text-sm sm:w-32"}>{props.term}</dt>
            <dd className={"min-w-0 truncate text-sm font-medium"}>{props.value}</dd>
        </div>
    );
}
