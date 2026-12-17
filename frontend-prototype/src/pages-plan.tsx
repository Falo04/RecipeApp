// PROTOTYPE: suggestions, meal plan, shopping list and cook mode screens.
import { useEffect, useState } from "react";
import {
    ArrowLeft,
    ArrowRight,
    Check,
    ChevronLeft,
    ChevronRight,
    Pause,
    Play,
    Plus,
    RotateCcw,
    Send,
    Shuffle,
    SunMedium,
    Trash2,
    X,
} from "lucide-react";
import { bump, HOUSEMATE, ME, RECIPES, WEEK, shoppingItems, useStore } from "./data";
import { Cover } from "./cover";
import { fmtAmount, fmtCooked, fmtTime, PageTitle, RecipeCard, type Go, type Nav } from "./pages";

export function IdeasPage({ go }: { go: Go }) {
    const store = useStore();
    // longest not cooked first, never cooked counts as longest
    const candidates = [...RECIPES].sort((a, b) => (b.lastCooked ?? 999) - (a.lastCooked ?? 999));
    const [pickIndex, setPickIndex] = useState(0);
    const [ask, setAsk] = useState("");
    const [answered, setAnswered] = useState(false);
    const pick = candidates[pickIndex % candidates.length];
    const allIngredients = [...new Set(RECIPES.flatMap((r) => r.ingredients.map((i) => i.name)))].sort();
    const matches = RECIPES.map((r) => {
        const missing = r.ingredients.filter((i) => !store.pantry.has(i.name)).map((i) => i.name);
        return { r, missing, ratio: 1 - missing.length / r.ingredients.length };
    })
        .filter((m) => m.ratio > 0)
        .sort((a, b) => b.ratio - a.ratio);

    return (
        <div className="mx-auto max-w-4xl">
            <PageTitle title="What should I cook?" />

            <section className="border-line bg-card shadow-soft overflow-hidden rounded-2xl border sm:flex">
                <Cover recipe={pick} className="h-48 sm:h-auto sm:min-h-56 sm:w-72" />
                <div className="flex flex-1 flex-col justify-center p-6">
                    <div className="text-muted text-[13px]">Tonight's pick</div>
                    <div className="mt-1 font-serif text-[24px] leading-[1.2] font-medium">{pick.name}</div>
                    <div className="text-muted text-[13px]">
                        {fmtCooked(pick.lastCooked)} · {fmtTime(pick.minutes)} · {pick.difficulty}
                    </div>
                    <div className="mt-4 flex gap-2">
                        <button
                            onClick={() => go({ page: "recipe", id: pick.id })}
                            className="press bg-accent text-accent-ink h-10 flex-1 rounded-ctl text-[13px] font-medium"
                        >
                            Cook this
                        </button>
                        <button
                            onClick={() => setPickIndex(pickIndex + 1)}
                            className="press border-line hover:bg-hover flex h-10 items-center gap-2 rounded-ctl border px-4 text-[13px] font-medium"
                        >
                            <Shuffle size={16} /> Another
                        </button>
                    </div>
                </div>
            </section>

            <section className="mt-8">
                <div className="mb-2 flex items-baseline justify-between">
                    <h2 className="text-[16px] font-medium">Cook with what you have</h2>
                    <button
                        onClick={() => {
                            store.pantry.clear();
                            bump();
                        }}
                        className="text-muted hover:text-ink text-[13px]"
                    >
                        Clear
                    </button>
                </div>
                <p className="text-muted mb-3 text-[13px]">Tap what's in your kitchen</p>
                <div className="flex flex-wrap gap-2">
                    {allIngredients.map((n) => {
                        const on = store.pantry.has(n);
                        return (
                            <button
                                key={n}
                                onClick={() => {
                                    if (on) store.pantry.delete(n);
                                    else store.pantry.add(n);
                                    bump();
                                }}
                                className={`press h-8 rounded-full border px-3 text-[13px] ${on ? "bg-accent-soft text-accent-text border-transparent font-medium" : "border-line bg-card text-muted hover:text-ink"}`}
                            >
                                {n}
                            </button>
                        );
                    })}
                </div>

                <div className="mt-4 space-y-2">
                    {matches.slice(0, 5).map(({ r, missing, ratio }) => (
                        <button
                            key={r.id}
                            onClick={() => go({ page: "recipe", id: r.id })}
                            className="press border-line bg-card shadow-soft flex w-full items-center gap-3 rounded-2xl border p-3 text-left active:scale-[0.985]"
                        >
                            <Cover recipe={r} className="size-14 shrink-0 rounded-ctl" />
                            <div className="min-w-0 flex-1">
                                <div className="truncate font-medium">{r.name}</div>
                                <div className="text-muted truncate text-[12px]">
                                    {missing.length ? `Missing: ${missing.join(", ")}` : "You have everything"}
                                </div>
                                <div className="bg-hover mt-2 h-1 overflow-hidden rounded-full">
                                    <div
                                        className="h-full rounded-full"
                                        style={{
                                            width: `${ratio * 100}%`,
                                            background: ratio === 1 ? "var(--accent)" : "var(--muted)",
                                        }}
                                    />
                                </div>
                            </div>
                            <span className="num w-10 text-right text-[13px]">{Math.round(ratio * 100)}%</span>
                        </button>
                    ))}
                </div>
            </section>

            <section className="border-line bg-card shadow-soft mt-8 rounded-2xl border p-5">
                <h2 className="text-[16px] font-medium">Ask for an idea</h2>
                <p className="text-muted mt-1 text-[13px]">Describe a craving and it picks from your recipes</p>
                <div className="mt-3 flex gap-2">
                    <input
                        value={ask}
                        onChange={(e) => {
                            setAsk(e.target.value);
                            setAnswered(false);
                        }}
                        placeholder="Something warm and vegetarian, under 40 min"
                        className="border-line bg-bg focus:ring-accent/20 h-11 min-w-0 flex-1 rounded-ctl border px-3 outline-none focus:ring-2"
                    />
                    <button
                        onClick={() => setAnswered(true)}
                        className="press bg-accent text-accent-ink grid size-11 shrink-0 place-items-center rounded-ctl"
                    >
                        <Send size={16} />
                    </button>
                </div>
                {answered && (
                    <div className="page-in bg-hover mt-4 rounded-ctl p-4 text-[14px] leading-[22px]">
                        <p>
                            Try <span className="font-medium">Chickpea Coconut Curry</span>: vegetarian, warming, 30
                            minutes. You cooked it 4 days ago, so maybe{" "}
                            <span className="font-medium">Shakshuka</span> for a change.
                        </p>
                        <div className="mt-4 grid grid-cols-2 gap-4">
                            <RecipeCard recipe={RECIPES[4]} go={go} />
                            <RecipeCard recipe={RECIPES[1]} go={go} />
                        </div>
                    </div>
                )}
            </section>
        </div>
    );
}

export function PlanPage({ go }: { go: Go }) {
    const store = useStore();
    const [adding, setAdding] = useState<number | null>(null);
    const count = Object.values(store.plan).flat().length;

    return (
        <div className="mx-auto max-w-4xl">
            <PageTitle
                sub={`${count} meals planned`}
                title="Meal plan"
                right={
                    <div className="flex items-center gap-1">
                        <button className="press border-line bg-card hover:bg-hover grid size-9 place-items-center rounded-full border">
                            <ChevronLeft size={16} />
                        </button>
                        <span className="text-muted px-2 text-[13px]">This week</span>
                        <button className="press border-line bg-card hover:bg-hover grid size-9 place-items-center rounded-full border">
                            <ChevronRight size={16} />
                        </button>
                    </div>
                }
            />

            <div className="space-y-2">
                {WEEK.map((d) => (
                    <section
                        key={d.day}
                        className={`bg-card shadow-soft rounded-2xl border p-3 ${d.today ? "border-accent/40" : "border-line"}`}
                    >
                        <div className="flex items-center gap-3">
                            <div
                                className={`flex size-11 shrink-0 flex-col items-center justify-center rounded-ctl text-[11px] ${d.today ? "bg-accent-soft text-accent-text" : "bg-hover text-muted"}`}
                            >
                                {d.short}
                                <span className="num text-ink text-[15px] leading-5 font-medium">{d.date}</span>
                            </div>
                            <div className="min-w-0 flex-1 space-y-2">
                                {store.plan[d.day].length === 0 && (
                                    <div className="text-muted text-[13px]">
                                        {d.today ? "Nothing planned tonight" : "Free"}
                                    </div>
                                )}
                                {store.plan[d.day].map((e, i) => {
                                    const r = RECIPES.find((x) => x.id === e.id)!;
                                    return (
                                        <div key={i} className="flex items-center gap-2">
                                            <button
                                                onClick={() => go({ page: "recipe", id: r.id })}
                                                className="flex min-w-0 flex-1 items-center gap-2 text-left"
                                            >
                                                <Cover
                                                    recipe={r}
                                                    className="size-8 shrink-0 rounded-lg"
                                                   
                                                />
                                                <span className="truncate font-medium">{r.name}</span>
                                                <span className="num text-muted shrink-0 text-[12px]">
                                                    {e.servings} servings
                                                </span>
                                            </button>
                                            <button
                                                onClick={() => {
                                                    store.plan[d.day].splice(i, 1);
                                                    bump();
                                                }}
                                                className="press text-muted hover:bg-hover grid size-7 shrink-0 place-items-center rounded-full"
                                            >
                                                <X size={14} />
                                            </button>
                                        </div>
                                    );
                                })}
                            </div>
                            <button
                                onClick={() => setAdding(adding === d.day ? null : d.day)}
                                className={`press grid size-9 shrink-0 place-items-center rounded-full ${adding === d.day ? "bg-ink text-panel" : "bg-hover hover:bg-line"}`}
                            >
                                <Plus
                                    size={16}
                                    className={`transition-transform ${adding === d.day ? "rotate-45" : ""}`}
                                />
                            </button>
                        </div>
                        {adding === d.day && (
                            <div className="no-scrollbar border-line -mx-3 mt-3 flex gap-2 overflow-x-auto border-t px-3 pt-3">
                                {RECIPES.map((r) => (
                                    <button
                                        key={r.id}
                                        onClick={() => {
                                            store.plan[d.day].push({ id: r.id, servings: r.servings });
                                            setAdding(null);
                                            bump();
                                        }}
                                        className="press w-24 shrink-0 text-left"
                                    >
                                        <Cover recipe={r} className="aspect-square rounded-ctl" />
                                        <div className="mt-1 line-clamp-2 text-[12px] leading-4">{r.name}</div>
                                    </button>
                                ))}
                            </div>
                        )}
                    </section>
                ))}
            </div>

            <button
                onClick={() => go({ page: "shopping" })}
                className="press bg-accent text-accent-ink mt-6 flex h-12 w-full items-center justify-center gap-2 rounded-ctl font-medium"
            >
                See the shopping list for this week <ArrowRight size={16} />
            </button>
        </div>
    );
}

export function ShoppingPage() {
    const store = useStore();
    const [extra, setExtra] = useState("");
    const items = shoppingItems();
    const open = items.filter((i) => !store.bought.has(i.key));
    const done = items.filter((i) => store.bought.has(i.key));
    const toggle = (key: string) => {
        if (store.bought.has(key)) store.bought.delete(key);
        else store.bought.add(key);
        bump();
    };

    return (
        <div className="mx-auto max-w-2xl">
            <PageTitle
                sub="From your meal plan"
                title="Shopping list"
                right={
                    <div className="flex items-center gap-2">
                        <span className="text-muted hidden items-center gap-2 text-[13px] sm:flex">
                            <span className="bg-good size-2 rounded-full" /> Shared with {HOUSEMATE.name}
                        </span>
                        <span className="flex -space-x-2">
                            {[ME.initials, HOUSEMATE.initials].map((i) => (
                                <span
                                    key={i}
                                    className="num bg-card border-line text-ink grid size-8 place-items-center rounded-full border text-[11px] font-medium"
                                >
                                    {i}
                                </span>
                            ))}
                        </span>
                    </div>
                }
            />

            <div className="border-line bg-card shadow-soft mb-4 rounded-2xl border p-4">
                <div className="flex items-baseline justify-between text-[13px]">
                    <span className="text-muted">Progress</span>
                    <span className="num">
                        {done.length} of {items.length}
                    </span>
                </div>
                <div className="bg-hover mt-2 h-2 overflow-hidden rounded-full">
                    <div
                        className="bg-accent h-full origin-left rounded-full transition-transform duration-300 ease-(--ease-out)"
                        style={{ transform: `scaleX(${items.length ? done.length / items.length : 0})` }}
                    />
                </div>
            </div>

            <form
                onSubmit={(e) => {
                    e.preventDefault();
                    if (!extra.trim()) return;
                    store.extras.push({ name: extra.trim(), by: ME.initials });
                    setExtra("");
                    bump();
                }}
                className="mb-4 flex gap-2"
            >
                <input
                    value={extra}
                    onChange={(e) => setExtra(e.target.value)}
                    placeholder="Add something else"
                    className="border-line bg-card shadow-soft focus:ring-accent/20 h-11 min-w-0 flex-1 rounded-ctl border px-3 outline-none focus:ring-2"
                />
                <button className="press bg-accent text-accent-ink grid size-11 shrink-0 place-items-center rounded-ctl">
                    <Plus size={18} />
                </button>
            </form>

            {[
                ["To buy", open],
                ["In the basket", done],
            ].map(([title, list]) =>
                (list as typeof items).length === 0 ? null : (
                    <section key={title as string} className="mb-4">
                        <div className="mb-2 flex items-center justify-between px-1">
                            <span className="text-muted text-[13px] font-medium">
                                {title as string}
                            </span>
                            {list === done && (
                                <button
                                    onClick={() => {
                                        store.extras = store.extras.filter((e) => !store.bought.has(e.name));
                                        bump();
                                    }}
                                    className="text-muted hover:text-ink flex items-center gap-1 text-[13px]"
                                >
                                    <Trash2 size={14} /> Clear
                                </button>
                            )}
                        </div>
                        <div className="border-line bg-card shadow-soft overflow-hidden rounded-2xl border">
                            {(list as typeof items).map((item, i) => {
                                const checked = store.bought.has(item.key);
                                return (
                                    <button
                                        key={item.key}
                                        onClick={() => toggle(item.key)}
                                        className={`hover:bg-hover flex min-h-13 w-full items-center gap-3 px-4 py-2 text-left ${i ? "border-line border-t" : ""}`}
                                    >
                                        <span
                                            className={`grid size-5 shrink-0 place-items-center rounded-full border transition-colors ${checked ? "border-accent bg-accent text-accent-ink" : "border-line"}`}
                                        >
                                            {checked && <Check size={14} className="stroke-[2.5]" />}
                                        </span>
                                        <span className="min-w-0 flex-1">
                                            <span className={`block ${checked ? "text-muted line-through" : ""}`}>
                                                {item.name}
                                            </span>
                                            {item.from.size > 0 && (
                                                <span className="text-muted block truncate text-[12px]">
                                                    {[...item.from].join(", ")}
                                                </span>
                                            )}
                                        </span>
                                        {item.by && (
                                            <span className="num border-line text-muted grid size-6 shrink-0 place-items-center rounded-full border text-[11px]">
                                                {item.by}
                                            </span>
                                        )}
                                        {item.amount > 0 && (
                                            <span className="num shrink-0 text-[14px]">
                                                {fmtAmount(item.amount)}
                                                <span className="text-muted ml-1 inline-block w-12 text-[13px]">
                                                    {item.unit}
                                                </span>
                                            </span>
                                        )}
                                    </button>
                                );
                            })}
                        </div>
                    </section>
                ),
            )}
        </div>
    );
}

export function CookMode({ nav, go }: { nav: Nav; go: Go }) {
    const recipe = RECIPES.find((r) => r.id === nav.id) ?? RECIPES[0];
    const [step, setStep] = useState(0);
    const [showIngredients, setShowIngredients] = useState(false);
    const [awake, setAwake] = useState(false);
    // remaining seconds and running flag per step index
    const [timers, setTimers] = useState<Record<number, { left: number; running: boolean }>>({});
    const text = recipe.steps[step];
    const match = text.match(/(\d+(?:\.\d+)?) (minutes?|hours?)/);
    const seconds = match ? Math.round(parseFloat(match[1]) * (match[2].startsWith("hour") ? 3600 : 60)) : null;
    const timer = timers[step];
    const last = step === recipe.steps.length - 1;

    useEffect(() => {
        let lock: WakeLockSentinel | undefined;
        navigator.wakeLock
            ?.request("screen")
            .then((l) => {
                lock = l;
                setAwake(true);
            })
            .catch(() => setAwake(false));
        return () => {
            lock?.release();
        };
    }, []);

    useEffect(() => {
        const id = setInterval(
            () =>
                setTimers((t) =>
                    Object.fromEntries(
                        Object.entries(t).map(([k, v]) => [
                            k,
                            v.running ? { left: Math.max(0, v.left - 1), running: v.left > 1 } : v,
                        ]),
                    ),
                ),
            1000,
        );
        return () => clearInterval(id);
    }, []);

    const running = Object.entries(timers).filter(([, v]) => v.running);
    const mmss = (s: number) =>
        s >= 3600
            ? `${Math.floor(s / 3600)}:${String(Math.floor((s % 3600) / 60)).padStart(2, "0")}:${String(s % 60).padStart(2, "0")}`
            : `${Math.floor(s / 60)}:${String(s % 60).padStart(2, "0")}`;

    return (
        <div className="bg-panel flex min-h-dvh flex-col px-4 pt-[max(1rem,env(safe-area-inset-top))] pb-[max(1rem,env(safe-area-inset-bottom))] md:px-10">
            <header className="flex items-center gap-3">
                <button
                    onClick={() => go({ page: "recipe", id: recipe.id })}
                    className="press bg-hover grid size-10 place-items-center rounded-full"
                >
                    <X size={18} />
                </button>
                <div className="min-w-0 flex-1">
                    <div className="truncate font-medium">{recipe.name}</div>
                    <div className="text-muted flex items-center gap-1 text-[12px]">
                        <SunMedium size={12} /> {awake ? "Screen stays on" : "Screen may turn off"}
                    </div>
                </div>
                <button
                    onClick={() => setShowIngredients(!showIngredients)}
                    className={`press h-10 rounded-ctl px-4 text-[13px] font-medium ${showIngredients ? "bg-ink text-panel" : "bg-hover hover:bg-line"}`}
                >
                    Ingredients
                </button>
            </header>

            <div className="mt-4 flex gap-1">
                {recipe.steps.map((_, i) => (
                    <button
                        key={i}
                        onClick={() => setStep(i)}
                        className={`h-1.5 flex-1 rounded-full transition-colors ${i <= step ? "bg-accent" : "bg-hover"}`}
                    />
                ))}
            </div>

            {showIngredients && (
                <div className="page-in bg-hover mt-4 grid grid-cols-2 gap-x-6 gap-y-2 rounded-2xl p-4 text-[14px] sm:grid-cols-3">
                    {recipe.ingredients.map((i) => (
                        <div key={i.name} className="flex justify-between gap-2">
                            <span className="truncate">{i.name}</span>
                            <span className="num text-muted shrink-0">
                                {fmtAmount(i.amount)} {i.unit}
                            </span>
                        </div>
                    ))}
                </div>
            )}

            <main key={step} className="page-in mx-auto flex w-full max-w-3xl flex-1 flex-col justify-center py-8">
                <div className="num text-muted text-[13px]">
                    Step {step + 1} of {recipe.steps.length}
                </div>
                <p className="mt-4 font-serif text-[26px] leading-[1.3] md:text-[36px]">{text}</p>

                {seconds && (
                    <div className="border-line bg-card shadow-soft mt-8 flex items-center gap-4 self-start rounded-2xl border p-2 pr-4">
                        <button
                            onClick={() =>
                                setTimers({
                                    ...timers,
                                    [step]: { left: timer?.left || seconds, running: !timer?.running },
                                })
                            }
                            className="press bg-accent text-accent-ink grid size-12 place-items-center rounded-ctl"
                        >
                            {timer?.running ? <Pause size={20} /> : <Play size={20} />}
                        </button>
                        <span className={`num text-[32px] font-medium ${timer && timer.left === 0 ? "text-good" : ""}`}>
                            {timer && timer.left === 0 ? "Done" : mmss(timer?.left ?? seconds)}
                        </span>
                        {timer && (
                            <button
                                onClick={() => setTimers({ ...timers, [step]: { left: seconds, running: false } })}
                                className="press text-muted hover:bg-hover grid size-9 place-items-center rounded-full"
                            >
                                <RotateCcw size={16} />
                            </button>
                        )}
                    </div>
                )}
            </main>

            {running.length > 0 && (
                <div className="mb-3 flex flex-wrap gap-2">
                    {running.map(([k, v]) => (
                        <button
                            key={k}
                            onClick={() => setStep(Number(k))}
                            className="num bg-hover flex h-8 items-center gap-2 rounded-full px-3 text-[13px]"
                        >
                            <span className="bg-accent size-2 animate-pulse rounded-full" />
                            Step {Number(k) + 1} · {mmss(v.left)}
                        </button>
                    ))}
                </div>
            )}

            <footer className="grid grid-cols-[auto_1fr] gap-3">
                <button
                    onClick={() => setStep(Math.max(0, step - 1))}
                    disabled={step === 0}
                    className="press bg-hover grid size-14 place-items-center rounded-2xl disabled:opacity-40"
                >
                    <ArrowLeft size={22} />
                </button>
                <button
                    onClick={() => {
                        if (!last) return setStep(step + 1);
                        recipe.lastCooked = 0;
                        bump();
                        go({ page: "recipe", id: recipe.id });
                    }}
                    className="press bg-accent text-accent-ink flex h-14 items-center justify-center gap-2 rounded-2xl text-[16px] font-medium"
                >
                    {last ? (
                        <>
                            <Check size={20} /> Done, mark as cooked
                        </>
                    ) : (
                        <>
                            Next step <ArrowRight size={20} />
                        </>
                    )}
                </button>
            </footer>
        </div>
    );
}
