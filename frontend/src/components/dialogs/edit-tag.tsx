import { useUpdateTag } from "@/api/generated/endpoints";
import { useTranslation } from "react-i18next";
import { toast } from "sonner";
import { ResponsiveDialogContent } from "@/components/responsive-dialog.tsx";
import { Dialog, DialogDescription, DialogFooter, DialogHeader, DialogTitle } from "../ui/dialog";
import { Button } from "../ui/button";
import { Form, Input } from "../ui/form";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "../ui/select";
import { useForm } from "@tanstack/react-form";
import { Badge, badgeVariants } from "../ui/badge";
import type { VariantProps } from "class-variance-authority";
import { ErrorMessage } from "@/components/ui/text.tsx";
import { type SimpleTag, TagColors } from "@/api/generated/endpoints";
import { Field, FieldGroup, FieldLabel, FieldSet } from "@/components/ui/field.tsx";
import { isFormError } from "@/api/form.ts";

/**
 * The properties for {@link EditTagDialog}
 */
export type EditTagDialogProps = {
    /** Tag */
    tag: SimpleTag;
    /** On close */
    onClose: () => void;
};

/**
 * Dialog for editing tags
 */
export function EditTagDialog(props: EditTagDialogProps) {
    const [t] = useTranslation("tag");
    const [tg] = useTranslation();
    const updateTag = useUpdateTag();

    const form = useForm({
        defaultValues: {
            name: props.tag.name,
            color: props.tag.color as TagColors,
        },

        validators: {
            onSubmitAsync: async ({ value }) => {
                const res = await updateTag.mutateAsync({
                    tagUuid: props.tag.uuid,
                    data: { name: value.name, color: value.color },
                });

                if (isFormError(res)) {
                    return {
                        fields: {
                            name: res.error.name_already_exists ? t("error.name-already-exists") : undefined,
                        },
                    };
                }
            },
        },
        onSubmit: async () => {
            toast.success(t("toast.updated-success"));
            props.onClose();
        },
    });

    return (
        <Dialog open={true} onOpenChange={props.onClose}>
            <ResponsiveDialogContent>
                <DialogHeader>
                    <DialogTitle>{t("dialog.update-title")}</DialogTitle>
                    <DialogDescription>{t("dialog.update-description")}</DialogDescription>
                </DialogHeader>
                <Form onSubmit={form.handleSubmit}>
                    <FieldSet>
                        <FieldGroup>
                            <form.Field
                                name="name"
                                validators={{
                                    onChange: ({ value }) =>
                                        !value
                                            ? t("error.name-required")
                                            : value.length > 255
                                              ? t("error.too-long")
                                              : undefined,
                                }}
                            >
                                {(fieldApi) => (
                                    <Field>
                                        <FieldLabel htmlFor="name">{tg("label.name")}</FieldLabel>
                                        <Input
                                            id="name"
                                            value={fieldApi.state.value}
                                            onChange={(e) => fieldApi.handleChange(e.target.value)}
                                            placeholder="name"
                                        />
                                        {fieldApi.state.meta.errors.map((err) => (
                                            <ErrorMessage key={err}>{err}</ErrorMessage>
                                        ))}
                                    </Field>
                                )}
                            </form.Field>
                            <form.Field name="color">
                                {(fieldApi) => (
                                    <Field>
                                        <FieldLabel htmlFor="update-tag">{tg("label.color")}</FieldLabel>
                                        <Select
                                            value={fieldApi.state.value}
                                            onValueChange={(val) => fieldApi.setValue(val as TagColors)}
                                        >
                                            <div>
                                                <SelectTrigger id={"update-tag"} className="w-full">
                                                    <SelectValue placeholder={t("placeholder.empty")} />
                                                </SelectTrigger>
                                            </div>
                                            <SelectContent>
                                                {Object.keys(TagColors).map((color) => (
                                                    <SelectItem key={`update-tag_${color}`} value={color}>
                                                        <Badge
                                                            variant={
                                                                color.toLowerCase() as VariantProps<
                                                                    typeof badgeVariants
                                                                >["variant"]
                                                            }
                                                        >
                                                            {color}
                                                        </Badge>
                                                    </SelectItem>
                                                ))}
                                            </SelectContent>
                                        </Select>
                                    </Field>
                                )}
                            </form.Field>
                            <DialogFooter>
                                <Button type="button" variant="secondary" onClick={() => props.onClose()}>
                                    {tg("button.close")}
                                </Button>
                                <Button type="submit">{t("button.update")}</Button>
                            </DialogFooter>
                        </FieldGroup>
                    </FieldSet>
                </Form>
            </ResponsiveDialogContent>
        </Dialog>
    );
}
