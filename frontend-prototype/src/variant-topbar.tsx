// PROTOTYPE variant "topbar": top bar everywhere, floating overlay dock with a centre add button on phones,
// inline segmented navigation and search in the top bar on wider screens.
import { BookOpen, CalendarDays, Carrot, ChefHat, Lightbulb, Plus, Search, ShoppingCart, Tag, User } from "lucide-react";
import { ME, shoppingItems, useStore } from "./data";
import { Screen, type Go, type Nav, type Page, type Theme } from "./pages";

const NAV: { page: Page; label: string; icon: typeof BookOpen }[] = [
    { page: "recipes", label: "Recipes", icon: BookOpen },
    { page: "ideas", label: "Ideas", icon: Lightbulb },
    { page: "plan", label: "Plan", icon: CalendarDays },
    { page: "shopping", label: "Shopping", icon: ShoppingCart },
    { page: "ingredients", label: "Ingredients", icon: Carrot },
    { page: "tags", label: "Tags", icon: Tag },
];

export const name = "Top bar";

export function VariantTopbar(props: { nav: Nav; go: Go; theme: Theme; setTheme: (t: Theme) => void }) {
    const { nav, go } = props;
    const store = useStore();
    const toBuy = shoppingItems().filter((i) => !store.bought.has(i.key)).length;
    const active = nav.page === "recipe" || nav.page === "new" ? "recipes" : nav.page;
    // the phone dock has fewer slots: ideas lives under recipes, ingredients and tags under account
    const dockActive =
        active === "ideas" ? "recipes" : active === "ingredients" || active === "tags" ? "account" : active;

    return (
        <div className="min-h-dvh">
            <header className="overlay sticky top-0 z-30 border-x-0 border-t-0 pt-[env(safe-area-inset-top)]">
                <div className="mx-auto flex h-14 max-w-6xl items-center gap-3 px-4 md:h-16 md:px-8">
                    <button onClick={() => go({ page: "recipes" })} className="flex items-center gap-2">
                        <ChefHat size={20} className="text-accent-text" />
                        <span className="font-serif text-[20px] leading-none font-medium">Taverna</span>
                    </button>

                    <nav className="bg-hover ml-6 hidden items-center gap-1 rounded-[14px] p-1 md:flex">
                        {NAV.map((n) => (
                            <button
                                key={n.page}
                                onClick={() => go({ page: n.page })}
                                className={`press flex h-8 items-center gap-2 rounded-ctl px-3 text-[13px] font-medium ${active === n.page ? "bg-card text-ink shadow-soft" : "text-muted hover:text-ink"}`}
                            >
                                <n.icon size={16} />
                                <span className="hidden lg:inline">{n.label}</span>
                                {n.page === "shopping" && toBuy > 0 && (
                                    <span className="num text-muted text-[12px] font-normal">
                                        {toBuy}
                                    </span>
                                )}
                            </button>
                        ))}
                    </nav>

                    <div className="ml-auto flex items-center gap-2">
                        <label className="border-line bg-card hidden h-9 w-56 items-center gap-2 rounded-ctl border px-3 2xl:flex">
                            <Search size={16} className="text-muted" />
                            <input
                                value={nav.page === "recipes" ? (nav.q ?? "") : ""}
                                onChange={(e) =>
                                    go(
                                        { page: "recipes", tag: nav.tag, q: e.target.value || undefined },
                                        nav.page === "recipes",
                                    )
                                }
                                placeholder="Search"
                                className="placeholder:text-muted w-full bg-transparent text-[13px] outline-none"
                            />
                            <kbd className="border-line text-muted rounded-[4px] border px-1.5 text-[11px] leading-[18px]">/</kbd>
                        </label>
                        <button
                            onClick={() => go({ page: "new" })}
                            className="press bg-accent text-accent-ink hidden h-9 shrink-0 items-center gap-2 rounded-ctl px-4 text-[13px] font-medium whitespace-nowrap md:flex"
                        >
                            <Plus size={16} /> New recipe
                        </button>
                        <button
                            onClick={() => go({ page: "account" })}
                            className={`press num grid size-9 place-items-center rounded-full text-[12px] font-medium ${active === "account" ? "bg-accent-soft text-accent-text" : "bg-hover hover:bg-line"}`}
                        >
                            {ME.initials}
                        </button>
                    </div>
                </div>
            </header>

            <main className="mx-auto max-w-6xl px-4 pt-4 pb-36 md:px-8 md:pt-8 md:pb-16">
                <Screen {...props} />
            </main>

            <nav className="fixed inset-x-0 bottom-0 z-30 px-4 pb-[max(0.75rem,env(safe-area-inset-bottom))] md:hidden">
                <div className="overlay shadow-float mx-auto flex h-16 max-w-md items-center justify-between rounded-full px-3">
                    {[NAV[0], NAV[2], null, NAV[3], { page: "account" as Page, label: "Account", icon: User }].map(
                        (n) =>
                            n === null ? (
                                <button
                                    key="add"
                                    onClick={() => go({ page: "new" })}
                                    className="press bg-accent text-accent-ink grid size-12 place-items-center rounded-full"
                                >
                                    <Plus size={24} />
                                </button>
                            ) : (
                                <button
                                    key={n.page}
                                    onClick={() => go({ page: n.page })}
                                    className={`press relative flex h-10 items-center justify-center gap-2 rounded-full ${dockActive === n.page ? "bg-hover text-ink px-3" : "text-muted w-10"}`}
                                >
                                    <n.icon size={20} />
                                    {dockActive === n.page && (
                                        <span className="text-[12px] font-medium">{n.label}</span>
                                    )}
                                    {n.page === "shopping" && toBuy > 0 && dockActive !== n.page && (
                                        <span className="num bg-accent text-accent-ink absolute -top-0.5 -right-0.5 grid h-[18px] min-w-[18px] place-items-center rounded-full px-1 text-[11px] font-medium">
                                            {toBuy}
                                        </span>
                                    )}
                                </button>
                            ),
                    )}
                </div>
            </nav>
        </div>
    );
}
