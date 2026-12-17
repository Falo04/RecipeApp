// PROTOTYPE variant "sidebar": phones get a slim top bar with a slide-in drawer, tablets an icon rail,
// desktops a full sidebar with tag shortcuts and the account at the bottom. Content sits on an inset panel.
import { useState } from "react";
import {
    BookOpen,
    CalendarDays,
    Carrot,
    ChefHat,
    ChevronRight,
    Lightbulb,
    Menu,
    Monitor,
    Moon,
    Plus,
    Search,
    ShoppingCart,
    Sun,
    Tag,
} from "lucide-react";
import { ME, RECIPES, TAGS, shoppingItems, useStore } from "./data";
import { Screen, type Go, type Nav, type Page, type Theme } from "./pages";

const NAV: { page: Page; label: string; icon: typeof BookOpen }[] = [
    { page: "recipes", label: "Recipes", icon: BookOpen },
    { page: "ideas", label: "What to cook", icon: Lightbulb },
    { page: "plan", label: "Meal plan", icon: CalendarDays },
    { page: "shopping", label: "Shopping list", icon: ShoppingCart },
    { page: "ingredients", label: "Ingredients", icon: Carrot },
    { page: "tags", label: "Tags", icon: Tag },
];

const TITLES: Record<Page, string> = {
    recipes: "Recipes",
    recipe: "Recipe",
    new: "New recipe",
    ideas: "What to cook",
    plan: "Meal plan",
    shopping: "Shopping list",
    cook: "Cook mode",
    login: "Sign in",
    ingredients: "Ingredients",
    tags: "Tags",
    account: "Account",
};

export const name = "Sidebar";

export function VariantSidebar(props: { nav: Nav; go: Go; theme: Theme; setTheme: (t: Theme) => void }) {
    const { nav, go, theme, setTheme } = props;
    const [drawer, setDrawer] = useState(false);
    const store = useStore();
    const toBuy = shoppingItems().filter((i) => !store.bought.has(i.key)).length;
    const active = nav.page === "recipe" || nav.page === "new" ? "recipes" : nav.page;
    const ThemeIcon = theme === "light" ? Sun : theme === "dark" ? Moon : Monitor;
    const recipe = nav.page === "recipe" ? RECIPES.find((r) => r.id === nav.id) : undefined;

    // rail: icons only (tablet). Rendered twice: in the drawer (full) and fixed on md+ (rail on md, full on lg).
    const sidebar = (rail: boolean) => (
        <div className="flex h-full flex-col gap-0.5 p-3">
            <div
                className={`mb-4 flex h-10 items-center gap-2 px-3 ${rail ? "justify-center lg:justify-start" : ""}`}
            >
                <ChefHat size={20} className="text-accent-text shrink-0" />
                <span className={`font-serif text-[20px] leading-none font-medium ${rail ? "hidden lg:inline" : ""}`}>
                    Taverna
                </span>
            </div>

            <button
                onClick={() => {
                    setDrawer(false);
                    go({ page: "new" });
                }}
                className={`press bg-accent text-accent-ink mb-4 flex h-9 items-center justify-center gap-3 rounded-ctl text-[13px] font-medium ${rail ? "lg:justify-start lg:px-3" : "justify-start px-3"}`}
            >
                <Plus size={18} />
                <span className={rail ? "hidden lg:inline" : ""}>New recipe</span>
            </button>

            {NAV.map((n, i) => (
                <div key={n.page} className="contents">
                    {i === 4 && (
                        <div
                            className={`text-muted mt-6 mb-2 px-3 text-[12px] font-medium ${rail ? "hidden lg:block" : ""}`}
                        >
                            Library
                        </div>
                    )}
                    {i === 4 && rail && <div className="bg-line mx-3 my-2 h-px lg:hidden" />}
                    <button
                        title={n.label}
                        onClick={() => {
                            setDrawer(false);
                            go({ page: n.page });
                        }}
                        className={`press flex h-9 w-full items-center gap-3 rounded-ctl px-3 text-[14px] ${rail ? "justify-center lg:justify-start" : ""} ${active === n.page ? "bg-hover text-ink font-medium" : "text-muted hover:bg-hover hover:text-ink"}`}
                    >
                        <n.icon size={18} />
                        <span className={`flex-1 text-left ${rail ? "hidden lg:inline" : ""}`}>{n.label}</span>
                        {n.page === "shopping" && toBuy > 0 && (
                            <span className={`num text-muted text-[12px] ${rail ? "hidden lg:inline" : ""}`}>
                                {toBuy}
                            </span>
                        )}
                    </button>
                </div>
            ))}

            <div
                className={`text-muted mt-6 mb-2 px-3 text-[12px] font-medium ${rail ? "hidden lg:block" : ""}`}
            >
                Tags
            </div>
            <div className={rail ? "hidden lg:block" : ""}>
                {TAGS.map((t) => (
                    <button
                        key={t.id}
                        onClick={() => {
                            setDrawer(false);
                            go({ page: "recipes", tag: t.id });
                        }}
                        className={`press flex h-8 w-full items-center gap-3 rounded-ctl px-3 text-[13px] ${nav.page === "recipes" && nav.tag === t.id ? "bg-hover text-ink font-medium" : "text-muted hover:bg-hover hover:text-ink"}`}
                    >
                        <span className="grid w-[18px] place-items-center">
                            <span className="size-2 rounded-full" style={{ background: t.color }} />
                        </span>
                        <span className="flex-1 text-left">{t.name}</span>
                        <span className="num text-muted text-[12px]">{RECIPES.filter((r) => r.tags.includes(t.id)).length}</span>
                    </button>
                ))}
            </div>

            <div
                className={`mt-auto flex items-center gap-2 rounded-ctl p-1 ${rail ? "flex-col lg:flex-row" : ""} ${active === "account" ? "bg-hover" : ""}`}
            >
                <button
                    onClick={() => {
                        setDrawer(false);
                        go({ page: "account" });
                    }}
                    className="flex min-w-0 flex-1 items-center gap-3 text-left"
                >
                    <span className="num bg-accent-soft text-accent-text grid size-9 shrink-0 place-items-center rounded-full text-[12px] font-medium">
                        {ME.initials}
                    </span>
                    <span className={`min-w-0 ${rail ? "hidden lg:block" : ""}`}>
                        <span className="block truncate text-[13px] font-medium">{ME.name}</span>
                        <span className="text-muted block truncate text-[12px]">@{ME.username}</span>
                    </span>
                </button>
                <button
                    title={`Theme: ${theme}`}
                    onClick={() => setTheme(theme === "light" ? "dark" : theme === "dark" ? "system" : "light")}
                    className="press text-muted hover:bg-hover hover:text-ink grid size-9 shrink-0 place-items-center rounded-full"
                >
                    <ThemeIcon size={18} />
                </button>
            </div>
        </div>
    );

    return (
        <div className="min-h-dvh">
            <aside className="fixed inset-y-0 left-0 z-30 hidden w-[76px] md:block lg:w-64">{sidebar(true)}</aside>

            {drawer && (
                <div className="fixed inset-0 z-40 md:hidden">
                    <div
                        className="absolute inset-0 [animation:fade-in_220ms] bg-black/40"
                        onClick={() => setDrawer(false)}
                    />
                    <div className="bg-panel absolute inset-y-0 left-0 w-[82%] max-w-xs [animation:slide-in-left_320ms_var(--ease-drawer)] pt-[env(safe-area-inset-top)] shadow-2xl">
                        {sidebar(false)}
                    </div>
                </div>
            )}

            <header className="bg-bg/85 sticky top-0 z-20 flex h-14 items-center gap-2 px-2 pt-[env(safe-area-inset-top)] backdrop-blur-xl md:hidden">
                <button
                    onClick={() => setDrawer(true)}
                    className="press hover:bg-hover grid size-10 place-items-center rounded-full"
                >
                    <Menu size={20} />
                </button>
                <div className="flex-1 truncate text-center font-serif text-[17px] font-medium">
                    {recipe ? recipe.name : TITLES[nav.page]}
                </div>
                <button
                    onClick={() => go({ page: "new" })}
                    className="press bg-accent text-accent-ink grid size-10 place-items-center rounded-full"
                >
                    <Plus size={20} />
                </button>
            </header>

            <div className="md:py-2 md:pr-2 md:pl-[76px] lg:pl-64">
                <div className="md:border-line md:bg-panel md:shadow-soft min-h-[calc(100dvh-1rem)] md:rounded-2xl md:border">
                    <div className="border-line hidden h-14 items-center gap-2 border-b px-6 md:flex">
                        <button onClick={() => go({ page: active as Page })} className="text-muted hover:text-ink">
                            {TITLES[active]}
                        </button>
                        {recipe && (
                            <>
                                <ChevronRight size={16} className="text-muted" />
                                <span className="font-medium">{recipe.name}</span>
                            </>
                        )}
                        {nav.tag && nav.page === "recipes" && (
                            <>
                                <ChevronRight size={16} className="text-muted" />
                                <span className="font-medium">{TAGS.find((t) => t.id === nav.tag)?.name}</span>
                            </>
                        )}
                        <button
                            onClick={() => go({ page: "recipes" })}
                            className="border-line text-muted hover:bg-hover ml-auto flex h-9 w-56 items-center gap-2 rounded-ctl border px-3 text-[13px]"
                        >
                            <Search size={16} /> Search
                            <kbd className="border-line bg-card ml-auto rounded-[4px] border px-1.5 font-sans text-[11px] leading-[18px]">
                                Ctrl K
                            </kbd>
                        </button>
                    </div>
                    <main className="px-4 pt-4 pb-24 md:px-8 md:pt-8 md:pb-12">
                        <Screen {...props} />
                    </main>
                </div>
            </div>
        </div>
    );
}
