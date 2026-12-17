// PROTOTYPE: two app shells for the Taverna rework, switchable via ?variant=topbar|sidebar.
// Hardcoded data, in-memory state, URL holds variant + page so reloads and links keep the view.
import { StrictMode, useEffect, useState } from "react";
import { createRoot } from "react-dom/client";
import { ChevronLeft, ChevronRight } from "lucide-react";
import "./styles.css";
import { Screen, type Nav, type Page, type Theme } from "./pages";
import * as Topbar from "./variant-topbar";
import * as Sidebar from "./variant-sidebar";

const VARIANTS = [
    { key: "topbar", name: Topbar.name, Component: Topbar.VariantTopbar },
    { key: "sidebar", name: Sidebar.name, Component: Sidebar.VariantSidebar },
];

function readUrl() {
    const p = new URLSearchParams(location.search);
    return {
        variant: p.get("variant") ?? VARIANTS[0].key,
        nav: {
            page: (p.get("page") as Page) ?? "recipes",
            id: p.get("id") ?? undefined,
            tag: p.get("tag") ?? undefined,
            q: p.get("q") ?? undefined,
        } as Nav,
    };
}

function App() {
    const [state, setState] = useState(readUrl);
    const [theme, setTheme] = useState<Theme>(() => (localStorage.getItem("prototype-theme") as Theme) ?? "system");

    const write = (variant: string, nav: Nav, replace = false) => {
        const p = new URLSearchParams({ variant, page: nav.page });
        if (nav.id) p.set("id", nav.id);
        if (nav.tag) p.set("tag", nav.tag);
        if (nav.q) p.set("q", nav.q);
        history[replace ? "replaceState" : "pushState"](null, "", `?${p}`);
        setState({ variant, nav });
        if (!replace) window.scrollTo({ top: 0 });
    };

    useEffect(() => {
        const onPop = () => setState(readUrl());
        addEventListener("popstate", onPop);
        return () => removeEventListener("popstate", onPop);
    }, []);

    useEffect(() => {
        localStorage.setItem("prototype-theme", theme);
        const media = matchMedia("(prefers-color-scheme: dark)");
        const apply = () =>
            document.documentElement.classList.toggle(
                "dark",
                theme === "dark" || (theme === "system" && media.matches),
            );
        apply();
        media.addEventListener("change", apply);
        return () => media.removeEventListener("change", apply);
    }, [theme]);

    const index = Math.max(
        0,
        VARIANTS.findIndex((v) => v.key === state.variant),
    );
    const cycle = (dir: 1 | -1) =>
        write(VARIANTS[(index + dir + VARIANTS.length) % VARIANTS.length].key, state.nav, true);

    useEffect(() => {
        const onKey = (e: KeyboardEvent) => {
            const el = e.target as HTMLElement;
            if (el.closest("input, textarea, [contenteditable]")) return;
            if (e.key === "ArrowLeft") cycle(-1);
            if (e.key === "ArrowRight") cycle(1);
        };
        addEventListener("keydown", onKey);
        return () => removeEventListener("keydown", onKey);
    });

    const { Component } = VARIANTS[index];
    const screenProps = {
        nav: state.nav,
        go: (nav: Nav, replace?: boolean) => write(VARIANTS[index].key, nav, replace),
        theme,
        setTheme,
    };
    return (
        <>
            {/* cook mode and sign-in take the whole screen, without either shell */}
            {state.nav.page === "cook" || state.nav.page === "login" ? (
                <Screen {...screenProps} />
            ) : (
                <Component {...screenProps} />
            )}
            {import.meta.env.DEV && (
                <div className="fixed bottom-[92px] left-1/2 z-[60] flex -translate-x-1/2 items-center gap-1 rounded-full bg-fuchsia-600 p-1 font-mono text-[12px] text-white shadow-lg ring-2 ring-white/70 md:bottom-4">
                    <button
                        onClick={() => cycle(-1)}
                        className="grid size-7 place-items-center rounded-full hover:bg-white/20"
                    >
                        <ChevronLeft size={16} />
                    </button>
                    <span className="px-1 whitespace-nowrap">
                        {VARIANTS[index].key} ({VARIANTS[index].name}) | {state.nav.page}
                        {state.nav.id ? `:${state.nav.id}` : ""} | {theme}
                    </span>
                    <button
                        onClick={() => cycle(1)}
                        className="grid size-7 place-items-center rounded-full hover:bg-white/20"
                    >
                        <ChevronRight size={16} />
                    </button>
                </div>
            )}
        </>
    );
}

createRoot(document.getElementById("root")!).render(
    <StrictMode>
        <App />
    </StrictMode>,
);
