import type React from "react";
import { DialogContent } from "@/components/ui/dialog.tsx";
import { SheetContent } from "@/components/ui/sheet.tsx";
import { useIsMobile } from "@/hooks/use-mobile.ts";

/**
 * The popup of a `Dialog`: a centred dialog on desktop, a bottom sheet on mobile
 *
 * Header, title, description and footer stay the `Dialog*` parts; both popups share the same primitive.
 */
export function ResponsiveDialogContent(props: { children: React.ReactNode }) {
    const isMobile = useIsMobile();

    if (isMobile) {
        return (
            <SheetContent
                side={"bottom"}
                className={
                    "max-h-[90dvh] overflow-y-auto rounded-t-2xl p-4 pb-[calc(1rem+env(safe-area-inset-bottom))]"
                }
            >
                {props.children}
            </SheetContent>
        );
    }

    return <DialogContent>{props.children}</DialogContent>;
}
