// @vitest-environment jsdom
import { afterEach, describe, expect, it, vi } from "vitest";
import { cleanup, fireEvent, screen } from "@testing-library/react";
import { renderApp } from "@/test/render-app.tsx";
import { GreyedOut } from "./greyed-out.tsx";

afterEach(cleanup);

describe("GreyedOut", () => {
    it("ignores a click on the control", async () => {
        const onClick = vi.fn();
        renderApp(
            <GreyedOut>
                <button onClick={onClick}>Shopping list</button>
            </GreyedOut>,
        );

        fireEvent.click(await screen.findByRole("button", { name: "Shopping list" }));
        expect(onClick).not.toHaveBeenCalled();
    });

    it("ignores Enter and Space on the control", async () => {
        const onKeyDown = vi.fn();
        renderApp(
            <GreyedOut>
                <button onKeyDown={onKeyDown}>Shopping list</button>
            </GreyedOut>,
        );

        const control = await screen.findByRole("button", { name: "Shopping list" });
        expect(fireEvent.keyDown(control, { key: "Enter" })).toBe(false);
        expect(fireEvent.keyDown(control, { key: " " })).toBe(false);
        expect(onKeyDown).not.toHaveBeenCalled();
    });

    it("marks the control as disabled but keeps it reachable by keyboard", async () => {
        renderApp(
            <GreyedOut>
                <div>Prep</div>
            </GreyedOut>,
        );

        const section = await screen.findByText("Prep");
        expect(section.getAttribute("aria-disabled")).toBe("true");
        expect(section.tabIndex).toBe(0);
    });

    it("says it is coming later on focus", async () => {
        renderApp(
            <GreyedOut>
                <button>Shopping list</button>
            </GreyedOut>,
        );

        fireEvent.focus(await screen.findByRole("button", { name: "Shopping list" }));
        expect(await screen.findByText("Coming later")).toBeTruthy();
    });

    it("says it is coming later on hover", async () => {
        renderApp(
            <GreyedOut>
                <button>Shopping list</button>
            </GreyedOut>,
        );

        const control = await screen.findByRole("button", { name: "Shopping list" });
        fireEvent.mouseEnter(control.parentElement!);
        expect(await screen.findByText("Coming later")).toBeTruthy();
    });
});
