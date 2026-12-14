// @vitest-environment jsdom
import { afterEach, describe, expect, it, vi } from "vitest";
import { cleanup, fireEvent, screen, waitFor, within } from "@testing-library/react";
import { renderApp } from "@/test/render-app.tsx";
import { FilterPickerPanel, type FilterPickerPanelProps } from "./filter-picker.tsx";

afterEach(cleanup);

const ENTRIES = [
    { uuid: "i-tomato", name: "Tomato" },
    { uuid: "i-basil", name: "Basil" },
    { uuid: "i-beef", name: "Beef" },
    { uuid: "i-pasta", name: "Pasta" },
];

/** Render the panel with sensible defaults */
function renderPanel(props: Partial<FilterPickerPanelProps> = {}) {
    const onToggle = vi.fn();
    const onDone = vi.fn();
    renderApp(
        <FilterPickerPanel
            title={"Ingredients"}
            entries={ENTRIES}
            counts={
                new Map([
                    ["i-tomato", 3],
                    ["i-basil", 2],
                    ["i-pasta", 2],
                ])
            }
            selected={[]}
            resultCount={4}
            onToggle={onToggle}
            onDone={onDone}
            {...props}
        />,
    );
    return { onToggle, onDone };
}

/** The entries of the list, as "name count" */
async function listed() {
    const list = await screen.findByRole("listbox");
    return within(list)
        .queryAllByRole("option")
        .map((option) => option.textContent);
}

describe("FilterPickerPanel", () => {
    it("lists entries by name with their counts and hides those that would leave no recipe", async () => {
        renderPanel();

        expect(await listed()).toEqual(["Basil2", "Pasta2", "Tomato3"]);
    });

    it("narrows the list as you type", async () => {
        renderPanel();

        fireEvent.change(await screen.findByRole("searchbox"), { target: { value: "TO" } });

        expect(await listed()).toEqual(["Tomato3"]);
    });

    it("focuses the search field", async () => {
        renderPanel();

        const search = await screen.findByRole("searchbox");
        await waitFor(() => expect(document.activeElement).toBe(search));
    });

    it("toggles an entry and marks the chosen ones", async () => {
        const { onToggle } = renderPanel({ selected: ["i-basil"] });

        const basil = await screen.findByRole("option", { name: /Basil/ });
        expect(basil.getAttribute("aria-selected")).toBe("true");
        expect(screen.getByRole("option", { name: /Tomato/ }).getAttribute("aria-selected")).toBe("false");

        fireEvent.click(screen.getByRole("option", { name: /Tomato/ }));
        expect(onToggle).toHaveBeenCalledWith("i-tomato");
    });

    it("shows the chosen entries as removable chips", async () => {
        const { onToggle } = renderPanel({ selected: ["i-basil"] });

        fireEvent.click(await screen.findByRole("button", { name: "Remove Basil" }));

        expect(onToggle).toHaveBeenCalledWith("i-basil");
    });

    it("closes with a button naming the live result count", async () => {
        const { onDone } = renderPanel({ resultCount: 1 });

        fireEvent.click(await screen.findByRole("button", { name: "Show 1 recipe" }));

        expect(onDone).toHaveBeenCalled();
    });
});
