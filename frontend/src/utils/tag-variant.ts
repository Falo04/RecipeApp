import type { VariantProps } from "class-variance-authority";
import type { badgeVariants } from "@/components/ui/badge.tsx";

/**
 * The badge variant showing a tag colour
 *
 * @param color the tag's colour
 * @returns the matching `Badge` variant
 */
export function tagVariant(color: string): VariantProps<typeof badgeVariants>["variant"] {
    return color.toLowerCase() as VariantProps<typeof badgeVariants>["variant"];
}
