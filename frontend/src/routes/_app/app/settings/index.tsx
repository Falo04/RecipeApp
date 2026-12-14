import { createFileRoute } from "@tanstack/react-router";
import { useTranslation } from "react-i18next";
import HeadingLayout from "@/components/layouts/heading-layout.tsx";
import { useForm } from "@tanstack/react-form";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select.tsx";
import i18n from "@/i18n.ts";
import { Button } from "@/components/ui/button.tsx";
import { toast } from "sonner";
import { Separator } from "@/components/ui/separator.tsx";
import { Field, FieldGroup, FieldLabel, FieldSet } from "@/components/ui/field.tsx";
import { Form } from "@/components/ui/form.tsx";
import { appTheme } from "@/app-theme.ts";
import type { ThemeChoice } from "@/theme.ts";

/**
 * The properties for {@link Settings}
 */
export type SettingsProps = object;

/**
 * Settings component
 */
export function Settings() {
    const [t] = useTranslation("settings");
    const [tg] = useTranslation();

    const form = useForm({
        defaultValues: {
            language: i18n.language,
            appearance: appTheme.choice(),
        },
        onSubmit: ({ value }) => {
            i18n.changeLanguage(value.language.toLowerCase()).then();
            appTheme.setChoice(value.appearance);
            toast.success(t("toast.success"));
        },
    });

    return (
        <HeadingLayout
            back={{ to: "/app/recipes", search: { page: 1, search: "" } }}
            heading={t("heading.title")}
            description={t("heading.description")}
            breadcrumbs={[{ label: tg("menu.settings") }]}
        >
            <Form onSubmit={form.handleSubmit}>
                <FieldSet>
                    <FieldGroup>
                        <form.Field name="language">
                            {(field) => (
                                <Field className={"grid grid-cols-3 gap-3 sm:col-span-2"}>
                                    <FieldLabel htmlFor="language">{tg("label.language")}</FieldLabel>
                                    <Select
                                        value={field.state.value}
                                        onValueChange={(e) => (e ? field.handleChange(e) : undefined)}
                                    >
                                        <SelectTrigger id={"language"} className={"col-span-2 w-full"}>
                                            <SelectValue />
                                        </SelectTrigger>
                                        <SelectContent>
                                            <SelectItem value={"de"} key={"de"}>
                                                {tg("label.de")}
                                            </SelectItem>
                                            <SelectItem value={"en"} key={"en"}>
                                                {tg("label.en")}
                                            </SelectItem>
                                        </SelectContent>
                                    </Select>
                                </Field>
                            )}
                        </form.Field>
                        <form.Field name="appearance">
                            {(field) => (
                                <Field className={"grid grid-cols-3 gap-3 sm:col-span-2"}>
                                    <FieldLabel htmlFor="appearance">{tg("label.appearance")}</FieldLabel>
                                    <Select
                                        value={field.state.value}
                                        onValueChange={(e) => (e ? field.handleChange(e as ThemeChoice) : undefined)}
                                    >
                                        <SelectTrigger id={"appearance"} className={"col-span-2 w-full"}>
                                            <SelectValue />
                                        </SelectTrigger>
                                        <SelectContent>
                                            <SelectItem value={"system"} key={"system"}>
                                                {tg("label.system")}
                                            </SelectItem>
                                            <SelectItem value={"dark"} key={"dark"}>
                                                {tg("label.dark")}
                                            </SelectItem>
                                            <SelectItem value={"light"} key={"light"}>
                                                {tg("label.light")}
                                            </SelectItem>
                                        </SelectContent>
                                    </Select>
                                </Field>
                            )}
                        </form.Field>
                    </FieldGroup>
                </FieldSet>
                <Separator />
                <div className={"flex justify-end pt-4"}>
                    <Button type={"submit"} className={"mr-4"}>
                        {t("button.update")}
                    </Button>
                </div>
            </Form>
        </HeadingLayout>
    );
}

export const Route = createFileRoute("/_app/app/settings/")({
    component: Settings,
});
