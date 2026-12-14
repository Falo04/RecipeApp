import { useDeleteRecipe } from "@/api/generated/endpoints";
import { useNavigate } from "@tanstack/react-router";
import { useTranslation } from "react-i18next";
import { toast } from "sonner";
import { Dialog, DialogContent, DialogDescription, DialogFooter, DialogHeader, DialogTitle } from "../ui/dialog";
import { Button } from "../ui/button";

/**
 * The properties for {@link DeleteRecipeDialog}
 */
export type DeleteRecipeDialogProps = {
    /** Recipe uuid */
    recipe_uuid: string;
    /** Callback function in case of closing dialog */
    onClose: () => void;
};

/**
 * Dialog to delete a recipe; on success it opens the recipe list
 */
export function DeleteRecipeDialog(props: DeleteRecipeDialogProps) {
    const [t] = useTranslation("recipe");
    const [tg] = useTranslation();
    const navigate = useNavigate();
    const deleteRecipe = useDeleteRecipe();

    return (
        <Dialog open={true} onOpenChange={props.onClose}>
            <DialogContent>
                <DialogHeader className="items-start">
                    <DialogTitle>{t("dialog.delete-title")} </DialogTitle>
                    <DialogDescription className="flex w-full flex-col items-start gap-2">
                        {t("dialog.delete-description")}
                    </DialogDescription>
                </DialogHeader>
                <DialogFooter>
                    <Button variant="secondary" onClick={() => props.onClose()}>
                        {tg("button.close")}
                    </Button>
                    <Button
                        variant="destructive"
                        onClick={() =>
                            deleteRecipe.mutate(
                                { recipeUuid: props.recipe_uuid },
                                {
                                    onSuccess: async () => {
                                        toast.success(t("toast.deleted-success"));
                                        props.onClose();
                                        await navigate({ to: "/app/recipes" });
                                    },
                                },
                            )
                        }
                    >
                        {t("button.delete")}
                    </Button>
                </DialogFooter>
            </DialogContent>
        </Dialog>
    );
}
