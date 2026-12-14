import type { VariantProps } from "class-variance-authority";
import { useTranslation } from "react-i18next";
import { XIcon } from "lucide-react";
import { Badge, type badgeVariants } from "@/components/ui/badge.tsx";
import { cn } from "@/utils/utils.ts";

/**
 * The properties for {@link RemovableChip}
 */
export type RemovableChipProps = {
    /** The chosen value's name */
    name: string;
    /** Its colour */
    variant?: VariantProps<typeof badgeVariants>["variant"];
    /** Remove the value */
    onRemove: () => void;
    /** Set additional classes */
    className?: string;
};

/**
 * A chosen value, e.g. a tag or an ingredient, as a badge with a button to remove it
 */
export function RemovableChip(props: RemovableChipProps) {
    const [tg] = useTranslation();

    return (
        <Badge variant={props.variant ?? "secondary"} className={cn("gap-1 pe-1", props.className)}>
            {props.name}
            <button
                type={"button"}
                aria-label={tg("accessibility.remove-entry", { name: props.name })}
                onClick={props.onRemove}
                className={"rounded-full p-0.5 hover:opacity-70"}
            >
                <XIcon />
            </button>
        </Badge>
    );
}
