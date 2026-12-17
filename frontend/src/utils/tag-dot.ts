import type { TagColors } from "@/api/generated/endpoints.ts";

/** The background class of a tag's colour dot, per tag colour */
export const TAG_DOT: Record<TagColors, string> = {
    Red: "bg-red-500",
    Orange: "bg-orange-500",
    Amber: "bg-amber-500",
    Yellow: "bg-yellow-500",
    Lime: "bg-lime-500",
    Green: "bg-green-500",
    Emerald: "bg-emerald-500",
    Teal: "bg-teal-500",
    Cyan: "bg-cyan-500",
    Sky: "bg-sky-500",
    Blue: "bg-blue-500",
    Indigo: "bg-indigo-500",
    Violet: "bg-violet-500",
    Purple: "bg-purple-500",
    Fuchsia: "bg-fuchsia-500",
    Pink: "bg-pink-500",
    Rose: "bg-rose-500",
    Zinc: "bg-stone-500",
};
