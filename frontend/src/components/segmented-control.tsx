import type React from "react";
import { cn } from "@/utils/utils.ts";

/**
 * One choice of a {@link SegmentedControl}
 */
export type SegmentedOption<T extends string> = {
    /** The value picked by this choice */
    value: T;
    /** What the choice shows */
    label: React.ReactNode;
};

/**
 * The properties for {@link SegmentedControl}
 */
export type SegmentedControlProps<T extends string> = {
    /** The id of the element naming the control */
    labelledBy: string;
    /** The picked value */
    value: T;
    /** The choices, in display order */
    options: ReadonlyArray<SegmentedOption<T>>;
    /** Called with the newly picked value */
    onChange: (value: T) => void;
    /** Set additional classes */
    className?: string;
    /** Set additional classes on every choice */
    optionClassName?: string;
};

/**
 * A row of mutually exclusive choices, one of them always picked; arrow keys move between them
 */
export function SegmentedControl<T extends string>(props: SegmentedControlProps<T>) {
    const pickRelative = (event: React.KeyboardEvent<HTMLDivElement>, index: number) => {
        const step = { ArrowRight: 1, ArrowDown: 1, ArrowLeft: -1, ArrowUp: -1 }[event.key];
        if (step === undefined) return;
        event.preventDefault();

        const next = (index + step + props.options.length) % props.options.length;
        props.onChange(props.options[next].value);
        const buttons = event.currentTarget.querySelectorAll<HTMLButtonElement>("[role=radio]");
        buttons[next]?.focus();
    };

    const current = props.options.findIndex((option) => option.value === props.value);

    return (
        <div
            role={"radiogroup"}
            aria-labelledby={props.labelledBy}
            onKeyDown={(event) => pickRelative(event, current)}
            className={cn("bg-muted inline-flex w-full gap-1 rounded-[14px] p-1 sm:w-auto", props.className)}
        >
            {props.options.map((option) => {
                const checked = option.value === props.value;
                return (
                    <button
                        key={option.value}
                        type={"button"}
                        role={"radio"}
                        aria-checked={checked}
                        tabIndex={checked ? 0 : -1}
                        onClick={() => props.onChange(option.value)}
                        className={cn(
                            "focus-visible:ring-ring/50 flex flex-1 items-center justify-center gap-1.5 rounded-lg px-3 py-1.5 text-sm font-medium transition-colors outline-none focus-visible:ring-3 sm:flex-none [&_svg]:size-4",
                            checked
                                ? "bg-card text-foreground shadow-sm"
                                : "text-muted-foreground hover:text-foreground",
                            props.optionClassName,
                        )}
                    >
                        {option.label}
                    </button>
                );
            })}
        </div>
    );
}
