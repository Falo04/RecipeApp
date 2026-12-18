import React from "react";
import { useTranslation } from "react-i18next";
import { TagColors } from "@/api/generated/endpoints.ts";
import { TAG_DOT } from "@/utils/tag-dot.ts";
import { cn } from "@/utils/utils.ts";

/** The properties for {@link TagColorPicker} */
export type TagColorPickerProps = {
    /** The chosen colour */
    value: TagColors;
    /** Called with the newly chosen colour */
    onChange: (color: TagColors) => void;
    /** Classes for the fieldset */
    className?: string;
};

/**
 * Every tag colour as a dot, one radio button each, under the legend "Color"
 */
export function TagColorPicker(props: TagColorPickerProps) {
    const [tg] = useTranslation();
    const id = React.useId();

    return (
        <fieldset className={cn("flex flex-col gap-2", props.className)}>
            <legend className={"text-muted-foreground mb-2 px-1 text-[13px] font-medium"}>{tg("label.color")}</legend>
            <div className={"flex flex-wrap gap-1"}>
                {Object.values(TagColors).map((color) => (
                    <label
                        key={color}
                        title={color}
                        className={
                            "has-checked:ring-primary has-focus-visible:outline-ring grid size-8 cursor-pointer place-items-center rounded-full has-checked:ring-2 has-focus-visible:outline-2"
                        }
                    >
                        <input
                            type={"radio"}
                            name={id}
                            value={color}
                            aria-label={color}
                            checked={props.value === color}
                            onChange={() => props.onChange(color)}
                            className={"sr-only"}
                        />
                        <span className={cn("size-4 rounded-full", TAG_DOT[color])} />
                    </label>
                ))}
            </div>
        </fieldset>
    );
}
