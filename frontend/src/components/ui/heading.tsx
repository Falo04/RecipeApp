import { clsx } from "clsx";
import React from "react";

/** Classes of the small muted heading above a group of fields or settings rows */
export const SECTION_HEADING = "text-muted-foreground mt-8 mb-2 px-1 text-[13px] font-medium";

type HeadingProps = {
    level?: 1 | 2 | 3 | 4 | 5 | 6;
} & React.ComponentPropsWithoutRef<"h1" | "h2" | "h3" | "h4" | "h5" | "h6">;

export function Heading({ className, level = 1, ...props }: HeadingProps) {
    const Element: `h${typeof level}` = `h${level}`;

    return <Element {...props} className={clsx(className, "text-foreground font-serif text-2xl/8 font-semibold")} />;
}

export function Subheading({ className, level = 2, ...props }: HeadingProps) {
    const Element: `h${typeof level}` = `h${level}`;

    return <Element {...props} className={clsx(className, "text-foreground font-serif text-lg/7 font-semibold")} />;
}
