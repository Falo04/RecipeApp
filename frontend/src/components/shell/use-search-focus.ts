import { useEffect, useRef } from "react";
import { useRouterState } from "@tanstack/react-router";

declare module "@tanstack/react-router" {
    interface HistoryState {
        /** Set by the shell's search button: the recipe list focuses its search field */
        focusSearch?: boolean;
    }
}

/**
 * A ref for the recipe list's search field that focuses it whenever the shell's search button led here
 *
 * @returns the ref to put on the search `input`
 */
export function useSearchFocus() {
    const ref = useRef<HTMLInputElement>(null);
    const request = useRouterState({
        select: (state) => (state.location.state.focusSearch ? state.location.state.__TSR_key : undefined),
    });

    useEffect(() => {
        if (request !== undefined) ref.current?.focus();
    }, [request]);

    return ref;
}
