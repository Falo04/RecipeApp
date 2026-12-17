// PROTOTYPE: the screens both shell variants render. Only the shell differs between variants.
import { useState } from "react";
import {
    ArrowLeft,
    CalendarPlus,
    Camera,
    Check,
    CheckCheck,
    ChefHat,
    ChevronRight,
    Clock,
    Globe,
    Heart,
    KeyRound,
    Link2,
    LogOut,
    Minus,
    Monitor,
    Moon,
    PenLine,
    Pencil,
    Plus,
    Search,
    ShieldCheck,
    ShoppingCart,
    Star,
    Sun,
    Tag,
    Timer,
    Type,
    Users,
    Carrot,
    X,
} from "lucide-react";
import { bump, ME, RECIPES, TAGS, WEEK, useStore, type Recipe } from "./data";
import { CookMode, IdeasPage, PlanPage, ShoppingPage } from "./pages-plan";
import { Cover } from "./cover";

export type Page =
    | "recipes"
    | "recipe"
    | "new"
    | "ideas"
    | "plan"
    | "shopping"
    | "cook"
    | "tags"
    | "ingredients"
    | "account"
    | "login";
export type Nav = { page: Page; id?: string; tag?: string; q?: string };
export type Go = (nav: Nav, replace?: boolean) => void;
export type Theme = "light" | "dark" | "system";

export function fmtTime(minutes: number) {
    if (minutes < 60) return `${minutes} min`;
    const h = Math.floor(minutes / 60);
    const m = minutes % 60;
    return m ? `${h} h ${m}` : `${h} h`;
}

/** 0.5 -> "½", 1.25 -> "1¼", 266.67 -> "267" */
export function fmtAmount(n: number) {
    if (n >= 10) return String(Math.round(n));
    const whole = Math.floor(n);
    const frac = n - whole;
    if (frac < 0.04) return String(whole);
    const glyph = (
        [
            [0.25, "¼"],
            [0.33, "⅓"],
            [0.5, "½"],
            [0.67, "⅔"],
            [0.75, "¾"],
        ] as const
    ).find(([v]) => Math.abs(frac - v) < 0.04)?.[1];
    return glyph ? `${whole || ""}${glyph}` : String(+n.toFixed(1));
}

export function fmtCooked(days: number | null) {
    if (days === null) return "Never cooked";
    if (days === 0) return "Cooked today";
    if (days === 1) return "Cooked yesterday";
    if (days < 14) return `Cooked ${days} days ago`;
    return `Cooked ${Math.round(days / 7)} weeks ago`;
}

export function PageTitle({ sub, title, right }: { sub?: string; title: string; right?: React.ReactNode }) {
    return (
        <div className="mb-6 flex items-end justify-between gap-4">
            <div>
                <h1 className="font-serif text-[28px] leading-[1.15] font-medium">{title}</h1>
                {sub && <div className="text-muted mt-1 text-[13px]">{sub}</div>}
            </div>
            {right}
        </div>
    );
}

export function Screen(props: { nav: Nav; go: Go; theme: Theme; setTheme: (t: Theme) => void }) {
    const { nav } = props;
    return (
        <div key={`${nav.page}-${nav.id ?? ""}`} className="page-in">
            {nav.page === "recipes" && <RecipesPage {...props} />}
            {nav.page === "recipe" && <RecipeDetail {...props} />}
            {nav.page === "new" && <NewRecipePage {...props} />}
            {nav.page === "ideas" && <IdeasPage {...props} />}
            {nav.page === "plan" && <PlanPage {...props} />}
            {nav.page === "shopping" && <ShoppingPage />}
            {nav.page === "cook" && <CookMode {...props} />}
            {nav.page === "tags" && <TagsPage {...props} />}
            {nav.page === "ingredients" && <IngredientsPage />}
            {nav.page === "account" && <AccountPage {...props} />}
            {nav.page === "login" && <LoginPage {...props} />}
        </div>
    );
}

export function RecipeCard({ recipe, go, wide }: { recipe: Recipe; go: Go; wide?: boolean }) {
    const store = useStore();
    const fav = store.fav.has(recipe.id);
    return (
        <div
            role="button"
            onClick={() => go({ page: "recipe", id: recipe.id })}
            className={`press group cursor-pointer text-left active:scale-[0.985] ${wide ? "w-60 shrink-0 sm:w-72" : ""}`}
        >
            <div className="relative">
                <Cover recipe={recipe} className="aspect-[4/3] rounded-2xl" />
                <button
                    onClick={(e) => {
                        e.stopPropagation();
                        if (fav) store.fav.delete(recipe.id);
                        else store.fav.add(recipe.id);
                        bump();
                    }}
                    className="overlay press absolute top-2 right-2 grid size-8 place-items-center rounded-full"
                >
                    <Heart size={16} className={fav ? "fill-accent text-accent" : ""} />
                </button>
            </div>
            <div className="mt-2 px-0.5">
                <div className="truncate text-[14px] font-medium">{recipe.name}</div>
                <div className="text-muted mt-1 flex items-center gap-3 text-[12px]">
                    <span className="num flex items-center gap-1">
                        <Clock size={14} />
                        {fmtTime(recipe.minutes)}
                    </span>
                    <span className="num flex items-center gap-1">
                        <Star size={14} />
                        {recipe.rating}
                    </span>
                    <span className="ml-auto flex gap-1">
                        {recipe.tags.map((t) => (
                            <span
                                key={t}
                                className="size-2 rounded-full"
                                style={{ background: TAGS.find((x) => x.id === t)?.color }}
                            />
                        ))}
                    </span>
                </div>
            </div>
        </div>
    );
}

function RecipesPage({ nav, go }: { nav: Nav; go: Go }) {
    const store = useStore();
    const [time, setTime] = useState<number | null>(null);
    const [difficulty, setDifficulty] = useState<Recipe["difficulty"] | null>(null);
    const [favOnly, setFavOnly] = useState(false);
    const q = nav.q ?? "";
    const filtered = RECIPES.filter(
        (r) =>
            (!nav.tag || r.tags.includes(nav.tag)) &&
            (!time || r.minutes <= time) &&
            (!difficulty || r.difficulty === difficulty) &&
            (!favOnly || store.fav.has(r.id)) &&
            (!q ||
                r.name.toLowerCase().includes(q.toLowerCase()) ||
                r.ingredients.some((i) => i.name.toLowerCase().includes(q.toLowerCase()))),
    );
    const filtering = nav.tag || q || time || difficulty || favOnly;
    const pick = [...RECIPES].sort((a, b) => (b.lastCooked ?? 999) - (a.lastCooked ?? 999))[0];
    const chip = (on: boolean) =>
        `press flex h-8 shrink-0 items-center gap-2 rounded-full px-3.5 text-[13px] font-medium border ${on ? "border-transparent bg-accent-soft text-accent-text" : "border-line bg-card hover:bg-hover"}`;

    return (
        <div>
            <PageTitle
                title="Recipes"
                right={
                    <span className="num text-muted text-[13px]">
                        {filtered.length} of {RECIPES.length}
                    </span>
                }
            />

            <label className="border-line bg-card shadow-soft focus-within:ring-accent/20 flex h-11 items-center gap-2 rounded-ctl border px-3 focus-within:ring-2">
                <Search size={16} className="text-muted" />
                <input
                    value={q}
                    onChange={(e) => go({ ...nav, q: e.target.value || undefined }, true)}
                    placeholder="Search recipes or ingredients"
                    className="placeholder:text-muted h-full flex-1 bg-transparent text-[14px] outline-none"
                />
                {q && (
                    <button onClick={() => go({ ...nav, q: undefined }, true)} className="text-muted">
                        <X size={16} />
                    </button>
                )}
            </label>

            <div className="no-scrollbar -mx-4 mt-3 flex gap-2 overflow-x-auto px-4 pb-1 md:mx-0 md:flex-wrap md:px-0">
                <button onClick={() => go({ ...nav, tag: undefined }, true)} className={chip(!nav.tag)}>
                    All
                </button>
                {TAGS.map((t) => (
                    <button
                        key={t.id}
                        onClick={() => go({ ...nav, tag: nav.tag === t.id ? undefined : t.id }, true)}
                        className={chip(nav.tag === t.id)}
                    >
                        <span className="size-2 rounded-full" style={{ background: t.color }} />
                        {t.name}
                    </button>
                ))}
            </div>

            <div className="no-scrollbar -mx-4 mt-2 flex items-center gap-2 overflow-x-auto px-4 pb-1 md:mx-0 md:flex-wrap md:px-0">
                <button onClick={() => setFavOnly(!favOnly)} className={chip(favOnly)}>
                    <Heart size={14} className={favOnly ? "fill-current" : ""} /> Favourites
                </button>
                <span className="bg-line h-5 w-px shrink-0" />
                {(
                    [
                        [30, "≤ 30 min"],
                        [60, "≤ 1 h"],
                    ] as const
                ).map(([v, l]) => (
                    <button key={v} onClick={() => setTime(time === v ? null : v)} className={chip(time === v)}>
                        {l}
                    </button>
                ))}
                <span className="bg-line h-5 w-px shrink-0" />
                {(["Easy", "Medium", "Hard"] as const).map((d) => (
                    <button
                        key={d}
                        onClick={() => setDifficulty(difficulty === d ? null : d)}
                        className={chip(difficulty === d)}
                    >
                        {d}
                    </button>
                ))}
            </div>

            {!filtering && (
                <>
                    <button
                        onClick={() => go({ page: "ideas" })}
                        className="press border-line bg-card shadow-soft mt-6 flex w-full items-center gap-4 rounded-2xl border p-3 text-left active:scale-[0.985]"
                    >
                        <Cover recipe={pick} className="size-16 shrink-0 rounded-ctl" />
                        <div className="min-w-0 flex-1">
                            <div className="text-muted text-[12px]">Not sure what to cook?</div>
                            <div className="truncate text-[15px] font-medium">How about {pick.name}</div>
                            <div className="text-muted text-[12px]">{fmtCooked(pick.lastCooked)} · more ideas</div>
                        </div>
                        <ChevronRight size={18} className="text-muted" />
                    </button>

                    <section className="mt-8">
                        <h2 className="mb-3 text-[16px] font-medium">Favourites</h2>
                        <div className="no-scrollbar -mx-4 flex gap-3 overflow-x-auto px-4 pb-2 md:mx-0 md:px-0">
                            {RECIPES.filter((r) => store.fav.has(r.id)).map((r) => (
                                <RecipeCard key={r.id} recipe={r} go={go} wide />
                            ))}
                        </div>
                    </section>
                </>
            )}

            <section className="mt-8">
                {!filtering && <h2 className="mb-3 text-[16px] font-medium">All recipes</h2>}
                {filtered.length === 0 ? (
                    <div className="border-line text-muted grid place-items-center rounded-2xl border border-dashed py-16 text-center">
                        <Search size={24} className="mb-2" />
                        No recipes match these filters
                    </div>
                ) : (
                    <div className="grid grid-cols-2 gap-x-4 gap-y-6 sm:grid-cols-3 xl:grid-cols-4">
                        {filtered.map((r) => (
                            <RecipeCard key={r.id} recipe={r} go={go} />
                        ))}
                    </div>
                )}
            </section>
        </div>
    );
}

function RecipeDetail({ nav, go }: { nav: Nav; go: Go }) {
    const store = useStore();
    const recipe = RECIPES.find((r) => r.id === nav.id) ?? RECIPES[0];
    const [servings, setServings] = useState(recipe.servings);
    const [have, setHave] = useState<Set<number>>(new Set());
    const [planning, setPlanning] = useState(false);
    const [planned, setPlanned] = useState<string | null>(null);
    const [listed, setListed] = useState(false);
    const fav = store.fav.has(recipe.id);
    const factor = servings / recipe.servings;

    return (
        <div className="mx-auto max-w-5xl">
            <div className="relative">
                <Cover recipe={recipe} className="h-56 rounded-2xl sm:h-72" />
                <button
                    onClick={() => go({ page: "recipes" })}
                    className="overlay press absolute top-3 left-3 grid size-10 place-items-center rounded-full"
                >
                    <ArrowLeft size={18} />
                </button>
                <div className="absolute top-3 right-3 flex gap-2">
                    <button
                        onClick={() => {
                            if (fav) store.fav.delete(recipe.id);
                            else store.fav.add(recipe.id);
                            bump();
                        }}
                        className="overlay press grid size-10 place-items-center rounded-full"
                    >
                        <Heart size={18} className={fav ? "fill-accent text-accent" : ""} />
                    </button>
                    <button className="overlay press grid size-10 place-items-center rounded-full">
                        <Pencil size={18} />
                    </button>
                </div>
                <button className="overlay press absolute right-3 bottom-3 flex h-8 items-center gap-2 rounded-ctl px-3 text-[12px] font-medium">
                    <Camera size={16} /> Change photo
                </button>
            </div>

            <div className="mt-4">
                <div className="text-muted flex flex-wrap gap-x-4 gap-y-1 text-[13px]">
                    {recipe.tags.map((id) => {
                        const t = TAGS.find((x) => x.id === id)!;
                        return (
                            <span key={id} className="flex items-center gap-2">
                                <span className="size-2 rounded-full" style={{ background: t.color }} />
                                {t.name}
                            </span>
                        );
                    })}
                </div>
                <h1 className="mt-2 font-serif text-[32px] leading-[1.15] font-medium">{recipe.name}</h1>
                <p className="text-muted mt-2 max-w-xl text-[15px]">{recipe.description}</p>
                <div className="mt-2 flex flex-wrap items-center gap-x-3 gap-y-1">
                    <div className="flex">
                        {[1, 2, 3, 4, 5].map((n) => (
                            <button
                                key={n}
                                onClick={() => {
                                    recipe.rating = n;
                                    bump();
                                }}
                                className="press p-0.5"
                            >
                                <Star
                                    size={18}
                                    className={n <= recipe.rating ? "fill-star text-star" : "text-muted/40"}
                                />
                            </button>
                        ))}
                    </div>
                    <span className="text-muted text-[13px]">{fmtCooked(recipe.lastCooked)}</span>
                </div>

                <div className="border-line bg-line shadow-soft mt-6 grid grid-cols-2 gap-px overflow-hidden rounded-2xl border sm:grid-cols-4">
                    <div className="bg-card px-4 py-3">
                        <div className="text-muted text-[12px]">Prep</div>
                        <div className="num mt-1 text-[17px] font-medium">{fmtTime(recipe.prep)}</div>
                    </div>
                    <div className="bg-card px-4 py-3">
                        <div className="text-muted text-[12px]">Cook</div>
                        <div className="num mt-1 text-[17px] font-medium">{fmtTime(recipe.minutes - recipe.prep)}</div>
                    </div>
                    <div className="bg-card px-4 py-3">
                        <div className="text-muted text-[12px]">Servings</div>
                        <div className="mt-1 flex items-center gap-2">
                            <button
                                onClick={() => setServings(Math.max(1, servings - 1))}
                                className="press border-line hover:bg-hover grid size-6 place-items-center rounded-full border"
                            >
                                <Minus size={14} />
                            </button>
                            <span className="num w-6 text-center text-[17px] font-medium">{servings}</span>
                            <button
                                onClick={() => setServings(servings + 1)}
                                className="press border-line hover:bg-hover grid size-6 place-items-center rounded-full border"
                            >
                                <Plus size={14} />
                            </button>
                        </div>
                    </div>
                    <div className="bg-card px-4 py-3">
                        <div className="text-muted text-[12px]">Difficulty</div>
                        <div className="mt-1 text-[17px] font-medium">{recipe.difficulty}</div>
                    </div>
                </div>

                <div className="mt-3 grid grid-cols-2 gap-2 sm:grid-cols-4">
                    <button
                        onClick={() => go({ page: "cook", id: recipe.id })}
                        className="press bg-accent text-accent-ink col-span-2 flex h-12 items-center justify-center gap-2 rounded-ctl font-medium hover:brightness-105 sm:col-span-1"
                    >
                        <ChefHat size={18} /> Start cooking
                    </button>
                    <button
                        onClick={() => setPlanning(!planning)}
                        className={`press border-line flex h-12 items-center justify-center gap-2 rounded-ctl border text-[13px] font-medium ${planning ? "bg-hover" : "bg-card hover:bg-hover"}`}
                    >
                        <CalendarPlus size={16} /> {planned ? `Planned ${planned}` : "Plan"}
                    </button>
                    <button
                        onClick={() => {
                            store.listRecipes.push({ id: recipe.id, servings });
                            setListed(true);
                            bump();
                        }}
                        disabled={listed}
                        className="press border-line bg-card hover:bg-hover disabled:text-muted flex h-12 items-center justify-center gap-2 rounded-ctl border text-[13px] font-medium"
                    >
                        {listed ? <Check size={16} /> : <ShoppingCart size={16} />}{" "}
                        {listed ? "On the list" : "Shopping list"}
                    </button>
                    <button
                        onClick={() => {
                            recipe.lastCooked = 0;
                            bump();
                        }}
                        disabled={recipe.lastCooked === 0}
                        className="press border-line bg-card disabled:text-muted col-span-2 flex h-12 items-center justify-center gap-2 rounded-ctl border text-[13px] font-medium sm:col-span-1"
                    >
                        <CheckCheck size={16} /> {recipe.lastCooked === 0 ? "Cooked today" : "I cooked this"}
                    </button>
                </div>

                {planning && (
                    <div className="border-line bg-card shadow-soft mt-2 rounded-2xl border p-3">
                        <div className="text-muted mb-2 text-[12px]">
                            Add to this week for <span className="num">{servings}</span> servings
                        </div>
                        <div className="grid grid-cols-7 gap-2">
                            {WEEK.map((d) => (
                                <button
                                    key={d.day}
                                    onClick={() => {
                                        store.plan[d.day].push({ id: recipe.id, servings });
                                        setPlanned(d.short);
                                        setPlanning(false);
                                        bump();
                                    }}
                                    className={`press flex h-14 flex-col items-center justify-center rounded-ctl text-[12px] ${d.today ? "bg-accent-soft text-accent-text" : "bg-hover hover:bg-line"}`}
                                >
                                    {d.short}
                                    <span className="num text-[15px]">{d.date}</span>
                                </button>
                            ))}
                        </div>
                    </div>
                )}
            </div>

            <div className="mt-6 grid gap-6 lg:grid-cols-[340px_1fr] lg:items-start">
                <section className="border-line bg-card shadow-soft rounded-2xl border p-5 lg:sticky lg:top-20">
                    <div className="mb-2 flex items-baseline justify-between">
                        <h2 className="text-[16px] font-medium">Ingredients</h2>
                        <span className="num text-muted text-[12px]">
                            {have.size}/{recipe.ingredients.length}
                        </span>
                    </div>
                    <ul className="divide-line divide-y">
                        {recipe.ingredients.map((ing, i) => {
                            const checked = have.has(i);
                            return (
                                <li key={i}>
                                    <button
                                        onClick={() => {
                                            const next = new Set(have);
                                            if (checked) next.delete(i);
                                            else next.add(i);
                                            setHave(next);
                                        }}
                                        className="flex min-h-11 w-full items-center gap-3 text-left"
                                    >
                                        <span
                                            className={`grid size-5 shrink-0 place-items-center rounded-md border transition-colors ${checked ? "border-accent bg-accent text-accent-ink" : "border-line"}`}
                                        >
                                            {checked && <Check size={14} className="stroke-[2.5]" />}
                                        </span>
                                        <span className={`flex-1 ${checked ? "text-muted line-through" : ""}`}>
                                            {ing.name}
                                        </span>
                                        <span className="num text-[14px]">
                                            {fmtAmount(ing.amount * factor)}
                                            <span className="text-muted ml-1 inline-block w-12 text-[13px]">{ing.unit}</span>
                                        </span>
                                    </button>
                                </li>
                            );
                        })}
                    </ul>
                </section>

                <section>
                    <h2 className="mb-3 text-[16px] font-medium">Steps</h2>
                    <ol className="space-y-2">
                        {recipe.steps.map((s, i) => (
                            <li key={i} className="border-line bg-card shadow-soft flex gap-4 rounded-2xl border p-5">
                                <span className="num text-accent-text w-5 shrink-0 font-serif text-[20px] leading-[24px] font-medium">
                                    {i + 1}
                                </span>
                                <span className="text-[15px] leading-[24px]">{s}</span>
                            </li>
                        ))}
                    </ol>
                </section>
            </div>
            <div className="text-muted mt-6 text-center text-[12px]">Edited {recipe.updated}</div>
        </div>
    );
}

function NewRecipePage({ go }: { go: Go }) {
    const [mode, setMode] = useState<"write" | "import">("write");
    const [url, setUrl] = useState("");
    const [fetched, setFetched] = useState(false);
    const [tags, setTags] = useState<string[]>([]);
    const [difficulty, setDifficulty] = useState<Recipe["difficulty"]>("Easy");
    const [ingredients, setIngredients] = useState([{ name: "", amount: "", unit: "" }]);
    const [steps, setSteps] = useState([""]);
    const field = "rounded-ctl border border-line bg-card outline-none focus:ring-2 focus:ring-accent/20";
    const label = "mb-2 mt-8 px-1 text-[13px] font-medium text-muted";

    return (
        <div className="mx-auto max-w-2xl">
            <div className="mb-4 flex items-center gap-2">
                <button
                    onClick={() => go({ page: "recipes" })}
                    className="press border-line bg-card grid size-10 shrink-0 place-items-center rounded-full border"
                >
                    <ArrowLeft size={18} />
                </button>
                <h1 className="flex-1 font-serif text-[28px] leading-[1.15] font-medium">New recipe</h1>
                <button
                    onClick={() => go({ page: "recipes" })}
                    className="press bg-accent text-accent-ink h-10 rounded-ctl px-5 text-[13px] font-medium"
                >
                    Save
                </button>
            </div>

            <div className="bg-hover mb-6 grid grid-cols-2 gap-1 rounded-[14px] p-1">
                {(
                    [
                        ["write", PenLine, "Write it"],
                        ["import", Link2, "Import from link"],
                    ] as const
                ).map(([value, Icon, text]) => (
                    <button
                        key={value}
                        onClick={() => setMode(value)}
                        className={`press flex h-10 items-center justify-center gap-2 rounded-ctl text-[13px] font-medium ${mode === value ? "bg-card text-ink shadow-soft" : "text-muted hover:text-ink"}`}
                    >
                        <Icon size={16} /> {text}
                    </button>
                ))}
            </div>

            {mode === "import" && (
                <div>
                    <div className="flex gap-2">
                        <label className={`flex h-12 flex-1 items-center gap-2 px-3 ${field}`}>
                            <Link2 size={16} className="text-muted" />
                            <input
                                value={url}
                                onChange={(e) => {
                                    setUrl(e.target.value);
                                    setFetched(false);
                                }}
                                placeholder="Paste a recipe link"
                                className="placeholder:text-muted w-full bg-transparent outline-none"
                            />
                        </label>
                        <button
                            onClick={() => setFetched(true)}
                            className="press bg-accent text-accent-ink h-12 rounded-ctl px-5 font-medium"
                        >
                            Fetch
                        </button>
                    </div>
                    <p className="text-muted mt-2 px-1 text-[12px]">
                        Works with most recipe sites. You can review everything before saving.
                    </p>
                    {fetched && (
                        <div className="border-line bg-card shadow-soft mt-4 overflow-hidden rounded-2xl border">
                            <Cover recipe={RECIPES[2]} className="h-36" />
                            <div className="p-4">
                                <div className="text-muted text-[12px]">{url || "example.com/minestrone"}</div>
                                <div className="text-[16px] font-medium">Hearty Minestrone</div>
                                <div className="num text-muted mt-1 text-[13px]">
                                    7 ingredients · 5 steps · 1 h · 6 servings
                                </div>
                                <button
                                    onClick={() => setMode("write")}
                                    className="press bg-accent text-accent-ink mt-4 flex h-11 w-full items-center justify-center gap-2 rounded-ctl font-medium"
                                >
                                    <Check size={16} /> Review and edit
                                </button>
                            </div>
                        </div>
                    )}
                </div>
            )}

            {mode === "write" && (
                <>
                    <button className="press border-line text-muted hover:bg-hover mb-3 grid h-36 w-full place-items-center rounded-2xl border border-dashed">
                        <span className="flex flex-col items-center gap-1 text-[13px]">
                            <Camera size={24} /> Add a photo
                        </span>
                    </button>
                    <div className="space-y-3">
                        <input
                            autoFocus
                            placeholder="Name"
                            className={`h-12 w-full px-3 text-[15px] font-medium ${field}`}
                        />
                        <textarea
                            placeholder="Short description"
                            rows={3}
                            className={`w-full resize-none p-3 ${field}`}
                        />
                        <div className="grid grid-cols-3 gap-3">
                            {(
                                [
                                    [Timer, "Prep min"],
                                    [Clock, "Cook min"],
                                    [Users, "Servings"],
                                ] as const
                            ).map(([Icon, ph]) => (
                                <label key={ph} className={`flex h-12 items-center gap-2 px-3 ${field}`}>
                                    <Icon size={16} className="text-muted shrink-0" />
                                    <input
                                        placeholder={ph}
                                        inputMode="numeric"
                                        className="num w-full min-w-0 bg-transparent outline-none"
                                    />
                                </label>
                            ))}
                        </div>
                        <div className="bg-hover grid grid-cols-3 gap-1 rounded-[14px] p-1">
                            {(["Easy", "Medium", "Hard"] as const).map((d) => (
                                <button
                                    key={d}
                                    onClick={() => setDifficulty(d)}
                                    className={`press flex h-9 items-center justify-center rounded-ctl text-[13px] font-medium ${difficulty === d ? "bg-card text-ink shadow-soft" : "text-muted hover:text-ink"}`}
                                >
                                    {d}
                                </button>
                            ))}
                        </div>
                    </div>

                    <div className={label}>Tags</div>
                    <div className="flex flex-wrap gap-2">
                        {TAGS.map((t) => {
                            const on = tags.includes(t.id);
                            return (
                                <button
                                    key={t.id}
                                    onClick={() => setTags(on ? tags.filter((x) => x !== t.id) : [...tags, t.id])}
                                    className={`press flex h-8 items-center gap-2 rounded-full border px-3 text-[13px] font-medium ${on ? "bg-accent-soft text-accent-text border-transparent" : "border-line bg-card hover:bg-hover"}`}
                                >
                                    <span className="size-2 rounded-full" style={{ background: t.color }} />
                                    {t.name}
                                </button>
                            );
                        })}
                    </div>

                    <div className={label}>Ingredients</div>
                    <div className="border-line bg-card shadow-soft overflow-hidden rounded-2xl border">
                        {ingredients.map((ing, i) => (
                            <div key={i} className={`flex items-center gap-2 px-3 ${i ? "border-line border-t" : ""}`}>
                                <input
                                    value={ing.name}
                                    onChange={(e) =>
                                        setIngredients(
                                            ingredients.map((x, j) => (j === i ? { ...x, name: e.target.value } : x)),
                                        )
                                    }
                                    placeholder="Ingredient"
                                    className="placeholder:text-muted h-12 min-w-0 flex-1 bg-transparent outline-none"
                                />
                                <input
                                    value={ing.amount}
                                    onChange={(e) =>
                                        setIngredients(
                                            ingredients.map((x, j) => (j === i ? { ...x, amount: e.target.value } : x)),
                                        )
                                    }
                                    placeholder="1½"
                                    inputMode="decimal"
                                    className="num placeholder:text-muted h-12 w-14 bg-transparent text-right outline-none"
                                />
                                <input
                                    value={ing.unit}
                                    onChange={(e) =>
                                        setIngredients(
                                            ingredients.map((x, j) => (j === i ? { ...x, unit: e.target.value } : x)),
                                        )
                                    }
                                    placeholder="cups"
                                    className="placeholder:text-muted h-12 w-12 bg-transparent outline-none"
                                />
                                <button
                                    onClick={() => setIngredients(ingredients.filter((_, j) => j !== i))}
                                    className="press text-muted hover:bg-hover grid size-8 place-items-center rounded-full"
                                >
                                    <X size={15} />
                                </button>
                            </div>
                        ))}
                        <button
                            onClick={() => setIngredients([...ingredients, { name: "", amount: "", unit: "" }])}
                            className="border-line text-muted hover:bg-hover flex h-12 w-full items-center gap-2 border-t px-3 text-[13px] font-medium"
                        >
                            <Plus size={15} /> Add ingredient
                        </button>
                    </div>

                    <div className={label}>Steps</div>
                    <ol className="space-y-2">
                        {steps.map((s, i) => (
                            <li key={i} className="border-line bg-card shadow-soft flex gap-4 rounded-2xl border p-4">
                                <span className="num text-accent-text w-5 shrink-0 font-serif text-[20px] leading-[24px] font-medium">
                                    {i + 1}
                                </span>
                                <textarea
                                    value={s}
                                    onChange={(e) => setSteps(steps.map((x, j) => (j === i ? e.target.value : x)))}
                                    placeholder="Describe this step. Times like 10 minutes become timers in cook mode."
                                    rows={2}
                                    className="placeholder:text-muted flex-1 resize-none bg-transparent leading-[24px] outline-none"
                                />
                                <button
                                    onClick={() => setSteps(steps.filter((_, j) => j !== i))}
                                    className="press text-muted hover:bg-hover grid size-8 shrink-0 place-items-center rounded-full"
                                >
                                    <X size={15} />
                                </button>
                            </li>
                        ))}
                    </ol>
                    <button
                        onClick={() => setSteps([...steps, ""])}
                        className="press border-line text-muted hover:bg-hover mt-2 flex h-12 w-full items-center justify-center gap-2 rounded-2xl border border-dashed text-[13px] font-medium"
                    >
                        <Plus size={15} /> Add step
                    </button>
                </>
            )}
        </div>
    );
}

function TagsPage({ go }: { go: Go }) {
    return (
        <div className="mx-auto max-w-2xl">
            <PageTitle
                title="Tags"
                right={
                    <button className="press bg-accent text-accent-ink flex h-9 items-center gap-2 rounded-ctl px-4 text-[13px] font-medium">
                        <Plus size={16} /> New tag
                    </button>
                }
            />
            <div className="border-line bg-card shadow-soft overflow-hidden rounded-2xl border">
                {TAGS.map((t, i) => {
                    const count = RECIPES.filter((r) => r.tags.includes(t.id)).length;
                    return (
                        <button
                            key={t.id}
                            onClick={() => go({ page: "recipes", tag: t.id })}
                            className={`press hover:bg-hover flex min-h-14 w-full items-center gap-3 px-4 text-left ${i ? "border-line border-t" : ""}`}
                        >
                            <span className="grid w-4 place-items-center">
                                <span className="size-2.5 rounded-full" style={{ background: t.color }} />
                            </span>
                            <span className="flex-1 font-medium">{t.name}</span>
                            <span className="num text-muted text-[13px]">{count} recipes</span>
                            <ChevronRight size={16} className="text-muted" />
                        </button>
                    );
                })}
            </div>
        </div>
    );
}

function IngredientsPage() {
    const [q, setQ] = useState("");
    const counts = new Map<string, number>();
    RECIPES.forEach((r) => r.ingredients.forEach((i) => counts.set(i.name, (counts.get(i.name) ?? 0) + 1)));
    const names = [...counts.keys()].filter((n) => n.toLowerCase().includes(q.toLowerCase())).sort();
    const letters = [...new Set(names.map((n) => n[0].toUpperCase()))];

    return (
        <div className="mx-auto max-w-2xl">
            <PageTitle
                title="Ingredients"
                right={<span className="num text-muted text-[13px]">{counts.size} total</span>}
            />
            <label className="border-line bg-card shadow-soft mb-4 flex h-11 items-center gap-2 rounded-ctl border px-3">
                <Search size={16} className="text-muted" />
                <input
                    value={q}
                    onChange={(e) => setQ(e.target.value)}
                    placeholder="Find an ingredient"
                    className="placeholder:text-muted h-full flex-1 bg-transparent outline-none"
                />
            </label>
            {letters.map((l) => (
                <section key={l} className="mb-4">
                    <div className="num text-muted mb-2 px-1 text-[12px]">{l}</div>
                    <div className="border-line bg-card shadow-soft overflow-hidden rounded-2xl border">
                        {names
                            .filter((n) => n[0].toUpperCase() === l)
                            .map((n, i) => (
                                <div
                                    key={n}
                                    className={`flex min-h-12 items-center px-4 ${i ? "border-line border-t" : ""}`}
                                >
                                    <span className="flex-1">{n}</span>
                                    <span className="num text-muted text-[13px]">
                                        {counts.get(n)} {counts.get(n) === 1 ? "recipe" : "recipes"}
                                    </span>
                                </div>
                            ))}
                    </div>
                </section>
            ))}
        </div>
    );
}

function AccountPage({ go, theme, setTheme }: { go: Go; theme: Theme; setTheme: (t: Theme) => void }) {
    const [changing, setChanging] = useState(false);
    const [saved, setSaved] = useState(false);
    const section = "mt-8 mb-2 px-1 text-[13px] font-medium text-muted";
    const row = "flex min-h-13 w-full items-center gap-3 px-4 text-left hover:bg-hover";

    return (
        <div className="mx-auto max-w-2xl">
            <PageTitle title="Account" />
            <div className="border-line bg-card shadow-soft flex items-center gap-4 rounded-2xl border p-4">
                <div className="num bg-accent-soft text-accent-text grid size-14 place-items-center rounded-full font-serif text-[20px] font-medium">
                    {ME.initials}
                </div>
                <div className="flex-1">
                    <div className="text-[16px] font-medium">{ME.name}</div>
                    <div className="text-muted">@{ME.username}</div>
                </div>
                <button className="press border-line hover:bg-hover h-9 rounded-ctl border px-4 text-[13px] font-medium">
                    Edit
                </button>
            </div>

            <h2 className={section}>Library</h2>
            <div className="border-line bg-card shadow-soft overflow-hidden rounded-2xl border">
                {(
                    [
                        ["ingredients", Carrot, "Ingredients"],
                        ["tags", Tag, "Tags"],
                    ] as const
                ).map(([page, Icon, text], i) => (
                    <button
                        key={page}
                        onClick={() => go({ page })}
                        className={`${row} ${i ? "border-line border-t" : ""}`}
                    >
                        <Icon size={18} className="text-muted" />
                        <span className="flex-1">{text}</span>
                        <ChevronRight size={16} className="text-muted" />
                    </button>
                ))}
            </div>

            <h2 className={section}>Appearance</h2>
            <div className="bg-hover grid grid-cols-3 gap-1 rounded-[14px] p-1">
                {(
                    [
                        ["light", Sun, "Light"],
                        ["dark", Moon, "Dark"],
                        ["system", Monitor, "System"],
                    ] as const
                ).map(([value, Icon, text]) => (
                    <button
                        key={value}
                        onClick={() => setTheme(value)}
                        className={`press flex h-16 flex-col items-center justify-center gap-1 rounded-ctl text-[13px] font-medium ${theme === value ? "bg-card text-ink shadow-soft" : "text-muted hover:text-ink"}`}
                    >
                        <Icon size={18} />
                        {text}
                    </button>
                ))}
            </div>

            <h2 className={section}>Sign-in</h2>
            <div className="border-line bg-card shadow-soft overflow-hidden rounded-2xl border">
                <div className={row}>
                    <ShieldCheck size={18} className="text-muted" />
                    <span className="flex-1">Single sign-on</span>
                    <span className="text-muted flex items-center gap-2 text-[13px]">
                        <span className="bg-good size-2 rounded-full" />
                        Connected
                    </span>
                </div>
                <button onClick={() => setChanging(!changing)} className={`${row} border-line border-t`}>
                    <KeyRound size={18} className="text-muted" />
                    <span className="flex-1">Password</span>
                    <span className="text-muted">{saved ? "Changed just now" : "Set 3 months ago"}</span>
                    <ChevronRight
                        size={16}
                        className={`text-muted transition-transform ${changing ? "rotate-90" : ""}`}
                    />
                </button>
                {changing && (
                    <div className="border-line space-y-2 border-t p-4">
                        {["Current password", "New password", "Repeat new password"].map((ph) => (
                            <input
                                key={ph}
                                type="password"
                                placeholder={ph}
                                className="border-line bg-bg focus:ring-accent/20 h-11 w-full rounded-ctl border px-3 outline-none focus:ring-2"
                            />
                        ))}
                        <button
                            onClick={() => {
                                setSaved(true);
                                setChanging(false);
                            }}
                            className="press bg-accent text-accent-ink h-11 w-full rounded-ctl font-medium"
                        >
                            Change password
                        </button>
                    </div>
                )}
            </div>

            <h2 className={section}>Preferences</h2>
            <div className="border-line bg-card shadow-soft overflow-hidden rounded-2xl border">
                {(
                    [
                        [Globe, "Language", "English"],
                        [Type, "Text size", "Default"],
                    ] as const
                ).map(([Icon, text, value], i) => (
                    <button key={text} className={`${row} ${i ? "border-line border-t" : ""}`}>
                        <Icon size={18} className="text-muted" />
                        <span className="flex-1">{text}</span>
                        <span className="text-muted">{value}</span>
                        <ChevronRight size={16} className="text-muted" />
                    </button>
                ))}
            </div>

            <button
                onClick={() => go({ page: "login" })}
                className="press border-line bg-card shadow-soft mt-6 flex min-h-13 w-full items-center justify-center gap-2 rounded-2xl border font-medium text-bad hover:bg-hover"
            >
                <LogOut size={18} /> Sign out
            </button>
        </div>
    );
}

function LoginPage({ go }: { go: Go }) {
    const field =
        "h-12 w-full rounded-ctl border border-line bg-card px-3 outline-none focus:ring-2 focus:ring-accent/20";
    return (
        <div className="bg-bg grid min-h-dvh place-items-center p-4">
            <div className="w-full max-w-sm">
                <div className="mb-8 flex flex-col items-center gap-3">
                    <ChefHat size={32} className="text-accent-text" />
                    <h1 className="font-serif text-[28px] font-medium">Sign in to Taverna</h1>
                </div>
                <div className="space-y-3">
                    <input placeholder="Username" autoComplete="username" className={field} />
                    <input placeholder="Password" type="password" autoComplete="current-password" className={field} />
                    <button
                        onClick={() => go({ page: "recipes" })}
                        className="press bg-accent text-accent-ink h-12 w-full rounded-ctl font-medium"
                    >
                        Sign in
                    </button>
                </div>
                <div className="text-muted my-5 flex items-center gap-3 text-[12px]">
                    <span className="bg-line h-px flex-1" /> or <span className="bg-line h-px flex-1" />
                </div>
                <button
                    onClick={() => go({ page: "recipes" })}
                    className="press border-line bg-card flex h-12 w-full items-center justify-center gap-2 rounded-ctl border font-medium"
                >
                    <ShieldCheck size={18} /> Continue with single sign-on
                </button>
            </div>
        </div>
    );
}
