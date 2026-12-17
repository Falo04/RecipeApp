import React from "react";
import { clsx } from "clsx";
import { useTranslation } from "react-i18next";
import { Tooltip, TooltipContent, TooltipTrigger } from "@/components/ui/tooltip.tsx";

/** The props a control inside {@link GreyedOut} has to accept */
type GreyableProps = {
    /** Set to `true` */
    "aria-disabled"?: boolean;
    /** Set to `0`, so the control can be focused to show why it does nothing */
    tabIndex?: number;
    /** Extended so the control ignores the pointer */
    className?: string;
};

/** The props of {@link GreyedOut} */
export type GreyedOutProps = {
    /** The control (button, link, nav entry or section) of a feature that does not exist yet */
    children: React.ReactElement<GreyableProps>;
    /** Classes for the wrapper, e.g. `flex w-full` for a block */
    className?: string;
};

/**
 * Show the control of a feature that comes later in its place, at reduced opacity and unusable
 *
 * The control is `aria-disabled`, stays focusable and ignores clicks, Enter and Space.
 */
export function GreyedOut(props: GreyedOutProps) {
    const [tg] = useTranslation();

    return (
        <Tooltip>
            <TooltipTrigger
                delay={0}
                render={<span />}
                className={clsx("inline-flex cursor-not-allowed opacity-45", props.className)}
                onClickCapture={(event) => {
                    event.preventDefault();
                    event.stopPropagation();
                }}
                onKeyDownCapture={(event) => {
                    if (event.key !== "Enter" && event.key !== " ") return;
                    event.preventDefault();
                    event.stopPropagation();
                }}
            >
                {React.cloneElement(props.children, {
                    "aria-disabled": true,
                    tabIndex: 0,
                    className: clsx(props.children.props.className, "pointer-events-none"),
                })}
            </TooltipTrigger>
            <TooltipContent>{tg("label.coming-later")}</TooltipContent>
        </Tooltip>
    );
}
