import React from "react";
import { useTranslation } from "react-i18next";
import { CheckIcon, ChevronDownIcon, XIcon } from "lucide-react";
import { Input } from "@/components/ui/input.tsx";
import { Button } from "@/components/ui/button.tsx";
import { Badge } from "@/components/ui/badge.tsx";
import { Popover, PopoverContent, PopoverTitle, PopoverTrigger } from "@/components/ui/popover.tsx";
import { Sheet, SheetContent, SheetHeader, SheetTitle, SheetTrigger } from "@/components/ui/sheet.tsx";
import { useIsMobile } from "@/hooks/use-mobile.ts";
import { cn } from "@/utils/utils.ts";

/**
 * One thing that can be picked, e.g. a tag or an ingredient
 */
export type PickerEntry = {
    /** Stable id of the entry */
    uuid: string;
    /** Shown name, also what the search matches */
    name: string;
};

/**
 * The properties for {@link FilterPickerPanel}
 */
export type FilterPickerPanelProps = {
    /** What is being picked, e.g. "Tags" */
    title: string;
    /** Everything that can be picked */
    entries: Array<PickerEntry>;
    /** Per entry uuid, how many of the currently matching recipes it appears in; absent means none */
    counts: Map<string, number>;
    /** Uuids of the chosen entries */
    selected: Array<string>;
    /** How many recipes match right now */
    resultCount: number;
    /** Choose or unchoose an entry */
    onToggle: (uuid: string) => void;
    /** Close the picker */
    onDone: () => void;
    /** Extra content next to the close button, e.g. a link to manage the entries */
    footer?: React.ReactNode;
};

/**
 * The content of a {@link FilterPicker}: a search field, the chosen entries as chips, a list with checkmarks
 * and counts, and a button showing how many recipes match
 *
 * Entries that would leave no recipe are hidden, chosen ones stay as chips.
 */
export function FilterPickerPanel(props: FilterPickerPanelProps) {
    const [tg] = useTranslation();
    const [query, setQuery] = React.useState("");
    const searchRef = React.useRef<HTMLInputElement>(null);

    React.useEffect(() => searchRef.current?.focus(), []);

    const byName = (a: PickerEntry, b: PickerEntry) => a.name.localeCompare(b.name);
    const chosen = props.entries.filter((entry) => props.selected.includes(entry.uuid)).sort(byName);
    const needle = query.trim().toLowerCase();
    const listed = props.entries
        .filter((entry) => (props.counts.get(entry.uuid) ?? 0) > 0)
        .filter((entry) => entry.name.toLowerCase().includes(needle))
        .sort(byName);

    return (
        <div className={"flex min-h-0 flex-1 flex-col gap-3"}>
            <Input
                ref={searchRef}
                type={"search"}
                value={query}
                onChange={(event) => setQuery(event.target.value)}
                placeholder={tg("label.search")}
                aria-label={tg("label.search")}
            />

            {chosen.length > 0 && (
                <div className={"flex flex-wrap gap-1.5"}>
                    {chosen.map((entry) => (
                        <Badge key={entry.uuid} variant={"secondary"} className={"gap-1 pe-1"}>
                            {entry.name}
                            <button
                                type={"button"}
                                className={"rounded-sm hover:opacity-70"}
                                aria-label={tg("accessibility.remove-entry", { name: entry.name })}
                                onClick={() => props.onToggle(entry.uuid)}
                            >
                                <XIcon />
                            </button>
                        </Badge>
                    ))}
                </div>
            )}

            <ul
                role={"listbox"}
                aria-multiselectable
                aria-label={props.title}
                className={"-mx-1 flex min-h-0 flex-1 flex-col overflow-y-auto"}
            >
                {listed.length === 0 && (
                    <li className={"text-muted-foreground px-2 py-3 text-center"}>{tg("label.nothing-found")}</li>
                )}
                {listed.map((entry) => {
                    const isChosen = props.selected.includes(entry.uuid);
                    return (
                        <li
                            key={entry.uuid}
                            role={"option"}
                            aria-selected={isChosen}
                            tabIndex={0}
                            onClick={() => props.onToggle(entry.uuid)}
                            onKeyDown={(event) => {
                                if (event.key === "Enter" || event.key === " ") {
                                    event.preventDefault();
                                    props.onToggle(entry.uuid);
                                }
                            }}
                            className={
                                "hover:bg-accent focus-visible:bg-accent flex cursor-pointer items-center gap-2 rounded-md px-2 py-2.5 outline-none md:py-1.5"
                            }
                        >
                            <CheckIcon className={cn("text-primary size-4 shrink-0", !isChosen && "invisible")} />
                            <span className={"min-w-0 flex-1 truncate"}>{entry.name}</span>
                            <span className={"text-muted-foreground text-xs tabular-nums"}>
                                {props.counts.get(entry.uuid)}
                            </span>
                        </li>
                    );
                })}
            </ul>

            <div className={"flex items-center justify-between gap-2"}>
                {props.footer ?? <span />}
                <Button onClick={props.onDone}>{tg("button.show-recipes", { count: props.resultCount })}</Button>
            </div>
        </div>
    );
}

/**
 * The properties for {@link FilterPicker}
 */
export type FilterPickerProps = Omit<FilterPickerPanelProps, "onDone">;

/**
 * A chip that opens a {@link FilterPickerPanel}: a bottom sheet on mobile, a popover on desktop
 */
export function FilterPicker(props: FilterPickerProps) {
    const isMobile = useIsMobile();
    const [open, setOpen] = React.useState(false);

    const trigger = (
        <Button variant={props.selected.length > 0 ? "secondary" : "outline"} size={"sm"} className={"rounded-full"} />
    );
    const label = (
        <>
            {props.title}
            {props.selected.length > 0 && <span className={"tabular-nums"}>{props.selected.length}</span>}
            <ChevronDownIcon />
        </>
    );
    const panel = <FilterPickerPanel {...props} onDone={() => setOpen(false)} />;

    if (isMobile) {
        return (
            <Sheet open={open} onOpenChange={setOpen}>
                <SheetTrigger render={trigger}>{label}</SheetTrigger>
                <SheetContent
                    side={"bottom"}
                    className={"flex h-[80dvh] flex-col rounded-t-2xl pb-[calc(1rem+env(safe-area-inset-bottom))]"}
                >
                    <SheetHeader className={"pb-0"}>
                        <SheetTitle>{props.title}</SheetTitle>
                    </SheetHeader>
                    <div className={"flex min-h-0 flex-1 flex-col px-4"}>{panel}</div>
                </SheetContent>
            </Sheet>
        );
    }

    return (
        <Popover open={open} onOpenChange={setOpen}>
            <PopoverTrigger render={trigger}>{label}</PopoverTrigger>
            <PopoverContent align={"start"} className={"h-96 w-80"}>
                <PopoverTitle className={"sr-only"}>{props.title}</PopoverTitle>
                {panel}
            </PopoverContent>
        </Popover>
    );
}
