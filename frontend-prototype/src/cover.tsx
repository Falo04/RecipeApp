// PROTOTYPE: recipe covers drawn as the dish seen from above, standing in for real photos.
import { useId } from "react";
import type { Recipe } from "./data";

// [centre, edge] of the food surface for dishes served in a bowl, pan or tray
const FOOD: Record<string, [string, string]> = {
    shakshuka: ["#D4532F", "#A3311C"],
    minestrone: ["#D47E42", "#AE5829"],
    ramen: ["#F0DFBC", "#D6BA86"],
    focaccia: ["#EFC67E", "#C4853A"],
    curry: ["#E9B249", "#C5761E"],
    salad: ["#F7F3EA", "#E9E1D1"],
};

export function Cover({ recipe, className }: { recipe: Recipe; className?: string }) {
    const id = useId().replace(/[^a-zA-Z0-9]/g, "");
    const url = (name: string) => `url(#${id}${name})`;
    let seed = recipe.id.length * 7;
    // deterministic jitter, so a dish looks the same on every render
    const rnd = () => {
        const x = Math.sin(++seed * 91.7) * 10000;
        return x - Math.floor(x);
    };
    // k points spread evenly over a disc of radius r around (cx, cy)
    const scatter = (k: number, r: number, cx = 60, cy = 60) =>
        [...Array(k)].map(() => {
            const a = rnd() * Math.PI * 2;
            const d = Math.sqrt(rnd()) * r;
            return [cx + Math.cos(a) * d, cy + Math.sin(a) * d, rnd()] as const;
        });
    const dots = (k: number, r: number, size: number, fill: string, opacity = 1, cx = 60, cy = 60) =>
        scatter(k, r, cx, cy).map(([x, y], i) => (
            <circle key={i} cx={x} cy={y} r={size} fill={fill} opacity={opacity} />
        ));

    const plate = (
        <>
            <circle cx={60} cy={60} r={47} fill={url("rim")} />
            <circle cx={60} cy={60} r={35} fill={url("well")} stroke="rgba(70,45,20,0.07)" />
        </>
    );
    const bowl = (glaze: string, rimLine?: string) => (
        <>
            <circle cx={60} cy={60} r={46} fill={glaze} />
            <circle
                cx={60}
                cy={60}
                r={44}
                fill="none"
                stroke="#fff"
                strokeOpacity={0.3}
                strokeWidth={1.4}
                strokeDasharray="70 400"
                transform="rotate(-205 60 60)"
            />
            {rimLine && <circle cx={60} cy={60} r={41} fill="none" stroke={rimLine} strokeWidth={1.2} />}
            <circle cx={60} cy={60} r={38} fill={url("food")} />
        </>
    );
    const depth = <circle cx={60} cy={60} r={38} fill={url("deep")} />;

    const dishes: Record<string, () => React.ReactNode> = {
        carbonara: () => (
            <>
                {plate}
                <circle cx={60} cy={60} r={26} fill="#E0B24E" />
                {[...Array(16)].map((_, i) => {
                    const rx = 11 + rnd() * 16;
                    return (
                        <ellipse
                            key={i}
                            cx={58 + rnd() * 5}
                            cy={58 + rnd() * 5}
                            rx={rx}
                            ry={rx * (0.5 + rnd() * 0.35)}
                            transform={`rotate(${rnd() * 180} 60 60)`}
                            fill="none"
                            stroke={i % 3 ? "#E9C063" : "#F4D98E"}
                            strokeWidth={i % 3 ? 2.6 : 1.4}
                        />
                    );
                })}
                <circle cx={60} cy={60} r={23} fill="#F2C24F" opacity={0.28} />
                {scatter(9, 21).map(([x, y, t], i) => (
                    <g key={i} transform={`translate(${x} ${y}) rotate(${t * 180})`}>
                        <rect x={-3} y={-1.8} width={6} height={3.6} rx={1} fill="#C9775C" />
                        <rect x={-3} y={-0.4} width={6} height={1.1} fill="#F3DCCB" />
                    </g>
                ))}
                {dots(30, 23, 0.8, "#FFF8E6")}
                {dots(56, 26, 0.5, "#2B2220")}
            </>
        ),
        arrabbiata: () => (
            <>
                {plate}
                <circle cx={60} cy={61} r={25} fill="#B3351F" />
                <circle cx={59} cy={59} r={22} fill="#C9462A" />
                {scatter(20, 18).map(([x, y, t], i) => (
                    <g key={i} transform={`translate(${x} ${y}) rotate(${t * 180})`}>
                        <rect x={-5} y={-2} width={10} height={4} rx={1.8} fill={t > 0.45 ? "#E6B15A" : "#D9803F"} />
                        <ellipse cx={4.6} cy={0} rx={0.8} ry={1.8} fill="#B97B31" />
                    </g>
                ))}
                {dots(16, 20, 0.9, "#4E7A2E")}
                {dots(12, 20, 0.6, "#7E1D10")}
            </>
        ),
        shakshuka: () => (
            <>
                <rect x={94} y={54} width={24} height={12} rx={5} fill="#2A2522" />
                <circle cx={60} cy={60} r={46} fill="#2F2926" />
                <circle cx={60} cy={60} r={43.5} fill="none" stroke="#4C443F" strokeWidth={1.4} />
                <circle cx={60} cy={60} r={39} fill={url("food")} />
                {scatter(12, 32).map(([x, y, t], i) => (
                    <rect
                        key={i}
                        x={x}
                        y={y}
                        width={4.5}
                        height={2.6}
                        rx={1}
                        fill={t > 0.5 ? "#E2603A" : "#8C2A18"}
                        transform={`rotate(${t * 180} ${x} ${y})`}
                    />
                ))}
                {(
                    [
                        [46, 47, 20],
                        [73, 50, -30],
                        [56, 75, 60],
                    ] as const
                ).map(([x, y, rot], i) => (
                    <g key={i} transform={`translate(${x} ${y}) rotate(${rot})`}>
                        <ellipse rx={11.5} ry={9.5} fill="#FBF5E8" />
                        <ellipse cx={-1} cy={-1} rx={8} ry={6.5} fill="#fff" opacity={0.55} />
                        <circle cx={1} cy={0.5} r={4.8} fill={url("yolk")} />
                        <circle cx={-0.6} cy={-1.1} r={1.3} fill="#fff" opacity={0.7} />
                    </g>
                ))}
                {dots(16, 34, 0.9, "#4E7A2E")}
                {dots(24, 36, 0.5, "#6E1A0E", 0.7)}
                {depth}
            </>
        ),
        minestrone: () => (
            <>
                {bowl("#ECE3D3")}
                {scatter(30, 32).map(([x, y, t], i) =>
                    t < 0.3 ? (
                        <rect key={i} x={x} y={y} width={4} height={4} rx={0.8} fill="#EE9645" transform={`rotate(${t * 300} ${x} ${y})`} />
                    ) : t < 0.55 ? (
                        <rect key={i} x={x} y={y} width={3.6} height={3.6} rx={0.8} fill="#A3C25F" transform={`rotate(${t * 300} ${x} ${y})`} />
                    ) : t < 0.8 ? (
                        <ellipse key={i} cx={x} cy={y} rx={3.2} ry={2} fill="#F4ECDC" transform={`rotate(${t * 300} ${x} ${y})`} />
                    ) : (
                        <circle key={i} cx={x} cy={y} r={1.7} fill="none" stroke="#EBCB7E" strokeWidth={1.3} />
                    ),
                )}
                {scatter(9, 28).map(([x, y], i) => (
                    <ellipse key={i} cx={x} cy={y} rx={2.6} ry={1.6} fill="#F3C64C" opacity={0.45} />
                ))}
                {depth}
            </>
        ),
        ramen: () => (
            <>
                {bowl("#25201E", "#8F3A28")}
                <clipPath id={`${id}in`}>
                    <circle cx={60} cy={60} r={38} />
                </clipPath>
                <g clipPath={url("in")}>
                    {[...Array(9)].map((_, i) => (
                        <path
                            key={i}
                            d={`M 20 ${56 + i * 3.2} q 4 -3 8 0 t 8 0 t 8 0 t 8 0 t 8 0 t 8 0`}
                            fill="none"
                            stroke="#F2DC92"
                            strokeWidth={1.7}
                        />
                    ))}
                    <rect x={30} y={24} width={14} height={20} rx={1} fill="#1F2A22" transform="rotate(-14 37 34)" />
                </g>
                {(
                    [
                        [72, 40],
                        [84, 52],
                    ] as const
                ).map(([x, y], i) => (
                    <g key={i}>
                        <circle cx={x} cy={y} r={10} fill="#E6C29E" />
                        <circle cx={x} cy={y} r={7.6} fill="#BF7A4B" />
                        <circle cx={x + 0.5} cy={y + 0.5} r={3.6} fill="#D8A177" />
                    </g>
                ))}
                {(
                    [
                        [70, 76, 20],
                        [83, 68, -40],
                    ] as const
                ).map(([x, y, rot], i) => (
                    <g key={i} transform={`translate(${x} ${y}) rotate(${rot})`}>
                        <ellipse rx={8} ry={6} fill="#F7F1E3" stroke="#E2D3B6" strokeWidth={0.6} />
                        <ellipse rx={4.6} ry={3.5} fill="#EC9318" />
                        <ellipse rx={2.5} ry={1.9} fill="#F6B743" />
                    </g>
                ))}
                {scatter(14, 30).map(([x, y], i) => (
                    <circle key={i} cx={x} cy={y} r={1.4} fill="#CBE3A6" stroke="#6FA54E" strokeWidth={0.8} />
                ))}
                {depth}
            </>
        ),
        focaccia: () => (
            <>
                <rect x={12} y={20} width={96} height={80} rx={7} fill="#3B3532" />
                <rect x={13.5} y={21.5} width={93} height={77} rx={6} fill="none" stroke="#524a45" />
                <rect x={18} y={26} width={84} height={68} rx={9} fill={url("food")} />
                <ellipse cx={46} cy={44} rx={26} ry={12} fill="#fff" opacity={0.1} />
                {[...Array(30)].map((_, i) => {
                    const x = 26 + (i % 6) * 13.6 + (rnd() - 0.5) * 5;
                    const y = 34 + Math.floor(i / 6) * 13 + (rnd() - 0.5) * 5;
                    return (
                        <g key={i}>
                            <circle cx={x} cy={y} r={2.3} fill="#A86A2C" opacity={0.65} />
                            <circle cx={x - 0.6} cy={y - 0.6} r={0.9} fill="#F6DBA2" opacity={0.6} />
                        </g>
                    );
                })}
                {scatter(7, 30, 60, 60).map(([x, y], i) => (
                    <ellipse key={i} cx={x} cy={y} rx={4} ry={2.4} fill="#E2B04A" opacity={0.45} />
                ))}
                {scatter(16, 32, 60, 60).map(([x, y, t], i) => (
                    <line
                        key={i}
                        x1={x}
                        y1={y}
                        x2={x + Math.cos(t * 6.28) * 5}
                        y2={y + Math.sin(t * 6.28) * 5}
                        stroke="#46653A"
                        strokeWidth={1.2}
                        strokeLinecap="round"
                    />
                ))}
                {dots(18, 32, 0.6, "#fff", 0.9)}
            </>
        ),
        curry: () => (
            <>
                {bowl("#B86A48")}
                <path
                    d="M 60 60 m -3 0 a 3 3 0 1 1 6 0 a 7 7 0 1 1 -14 0 a 12 12 0 1 1 24 0 a 17 17 0 1 1 -34 0"
                    fill="none"
                    stroke="#FFF6E2"
                    strokeOpacity={0.55}
                    strokeWidth={1.8}
                    strokeLinecap="round"
                />
                {scatter(22, 30).map(([x, y], i) => (
                    <g key={i}>
                        <circle cx={x + 0.5} cy={y + 0.6} r={2.7} fill="#C29A56" />
                        <circle cx={x} cy={y} r={2.5} fill="#E9CD8F" />
                    </g>
                ))}
                {scatter(9, 28).map(([x, y, t], i) => (
                    <ellipse key={i} cx={x} cy={y} rx={4.4} ry={2.6} fill="#3E6B2B" transform={`rotate(${t * 180} ${x} ${y})`} />
                ))}
                {dots(14, 32, 0.6, "#8A2A14", 0.8)}
                {depth}
                <g transform="translate(93 31) rotate(30)">
                    <path d="M -11 0 A 11 11 0 0 1 11 0 Z" fill="#BFD764" stroke="#5E8A2B" strokeWidth={1.8} strokeLinejoin="round" />
                    {[-50, -90, -130].map((a) => (
                        <line key={a} x1={0} y1={0} x2={Math.cos((a * Math.PI) / 180) * 9} y2={Math.sin((a * Math.PI) / 180) * 9} stroke="#E6F0B4" strokeWidth={0.8} />
                    ))}
                </g>
            </>
        ),
        salmon: () => (
            <>
                {plate}
                <ellipse cx={45} cy={68} rx={19} ry={16} fill="#FFFDF9" stroke="#D9CFBC" strokeWidth={0.8} />
                {scatter(40, 15, 45, 68).map(([x, y, t], i) => (
                    <ellipse key={i} cx={x} cy={y} rx={1.4} ry={0.6} fill="#DDD3C0" transform={`rotate(${t * 180} ${x} ${y})`} />
                ))}
                <g transform="translate(71 50) rotate(-22) scale(1.25)">
                    <rect x={-17} y={-11} width={34} height={22} rx={8} fill={url("fish")} />
                    <rect x={-15} y={-9} width={30} height={10} rx={5} fill="#9E3F1A" opacity={0.3} />
                    {[-9, -3, 3, 9].map((x) => (
                        <path key={x} d={`M ${x} -10 q 3 10 0 20`} fill="none" stroke="#F8CBAE" strokeWidth={1.1} opacity={0.85} />
                    ))}
                </g>
                {scatter(10, 12, 71, 50).map(([x, y], i) => (
                    <circle key={i} cx={x} cy={y} r={1.3} fill="#CBE3A6" stroke="#5F9B44" strokeWidth={0.7} />
                ))}
                {dots(12, 14, 0.6, "#FFF5DF", 1, 71, 50)}
            </>
        ),
        brownies: () => (
            <>
                <rect x={16} y={16} width={88} height={88} rx={3} fill="#F1E8D6" stroke="#E2D4BA" transform="rotate(4 60 60)" />
                {(
                    [
                        [23, 23],
                        [61, 24],
                        [24, 61],
                        [62, 62],
                    ] as const
                ).map(([x, y], i) => (
                    <g key={i}>
                        <rect x={x + 1} y={y + 1.5} width={35} height={35} rx={3} fill="#2A1A13" opacity={0.25} />
                        <rect x={x} y={y} width={35} height={35} rx={3} fill="#4A2E22" />
                        <rect x={x + 2} y={y + 2} width={31} height={31} rx={2} fill="#5A3A2C" />
                        {[...Array(6)].map((_, j) => (
                            <path
                                key={j}
                                d={`M ${x + 4 + rnd() * 27} ${y + 4 + rnd() * 27} l ${(rnd() - 0.5) * 12} ${(rnd() - 0.5) * 12} l ${(rnd() - 0.5) * 10} ${(rnd() - 0.5) * 10}`}
                                fill="none"
                                stroke="#7D5846"
                                strokeWidth={0.8}
                            />
                        ))}
                        <rect x={x + 3} y={y + 3} width={14} height={8} rx={2} fill="#fff" opacity={0.06} />
                    </g>
                ))}
                {dots(14, 40, 0.6, "#fff", 0.85)}
            </>
        ),
        salad: () => (
            <>
                {bowl("#F4EFE5")}
                {scatter(8, 28).map(([x, y, t], i) => (
                    <g key={i} transform={`translate(${x} ${y}) rotate(${t * 360})`}>
                        <path d="M -6 0 A 6 6 0 0 1 6 0 Z" fill="#D7412A" />
                        <path d="M -3.6 -0.4 A 3.6 3.6 0 0 1 3.6 -0.4 Z" fill="#EF7C5C" />
                        <circle cx={-1.5} cy={-1.6} r={0.6} fill="#F8D08F" />
                        <circle cx={1.5} cy={-1.6} r={0.6} fill="#F8D08F" />
                    </g>
                ))}
                {scatter(8, 28).map(([x, y], i) => (
                    <g key={i}>
                        <circle cx={x} cy={y} r={5} fill="#DCE8B6" stroke="#5E8A35" strokeWidth={1.2} />
                        <circle cx={x} cy={y} r={2} fill="#EEF4D6" />
                    </g>
                ))}
                {scatter(5, 26).map(([x, y, t], i) => (
                    <ellipse key={i} cx={x} cy={y} rx={6} ry={3.6} fill="none" stroke="#A3567F" strokeWidth={1} transform={`rotate(${t * 180} ${x} ${y})`} />
                ))}
                {scatter(7, 28).map(([x, y], i) => (
                    <g key={i}>
                        <ellipse cx={x} cy={y} rx={3.2} ry={2.4} fill="#2E2420" />
                        <circle cx={x - 1} cy={y - 0.8} r={0.7} fill="#fff" opacity={0.5} />
                    </g>
                ))}
                <g transform="rotate(-12 60 58)">
                    <rect x={48} y={50} width={25} height={17} rx={1.5} fill="#E8E1D0" />
                    <rect x={47} y={48.5} width={25} height={17} rx={1.5} fill="#FBF8EF" />
                </g>
                {dots(14, 10, 0.6, "#5E7A3A", 1, 59, 57)}
            </>
        ),
    };

    const food = FOOD[recipe.id];
    return (
        <div className={`bg-table relative overflow-hidden ${className ?? ""}`}>
            <svg viewBox="0 0 120 120" className="absolute inset-0 size-full" aria-hidden>
                <defs>
                    <radialGradient id={`${id}sh`}>
                        <stop offset="0.72" stopColor="#3C230F" stopOpacity={0.26} />
                        <stop offset="1" stopColor="#3C230F" stopOpacity={0} />
                    </radialGradient>
                    <radialGradient id={`${id}rim`} cx="0.4" cy="0.35" r="0.75">
                        <stop offset="0" stopColor="#FFFDF8" />
                        <stop offset="1" stopColor="#E6DDCD" />
                    </radialGradient>
                    <radialGradient id={`${id}well`}>
                        <stop offset="0" stopColor="#F3EDE2" />
                        <stop offset="0.85" stopColor="#FBF8F2" />
                        <stop offset="1" stopColor="#ECE3D5" />
                    </radialGradient>
                    <radialGradient id={`${id}deep`}>
                        <stop offset="0.6" stopColor="#28140A" stopOpacity={0} />
                        <stop offset="1" stopColor="#28140A" stopOpacity={0.35} />
                    </radialGradient>
                    <radialGradient id={`${id}yolk`} cx="0.4" cy="0.4">
                        <stop offset="0" stopColor="#F9BC3A" />
                        <stop offset="1" stopColor="#DE860F" />
                    </radialGradient>
                    <linearGradient id={`${id}fish`} x1="0" y1="0" x2="0" y2="1">
                        <stop offset="0" stopColor="#B9562A" />
                        <stop offset="0.5" stopColor="#E9865A" />
                        <stop offset="1" stopColor="#F29D72" />
                    </linearGradient>
                    {food && (
                        <radialGradient id={`${id}food`} cx="0.45" cy="0.42">
                            <stop offset="0" stopColor={food[0]} />
                            <stop offset="1" stopColor={food[1]} />
                        </radialGradient>
                    )}
                </defs>
                <ellipse cx={63} cy={66} rx={56} ry={53} fill={url("sh")} />
                {dishes[recipe.id]?.() ?? plate}
            </svg>
        </div>
    );
}
