import { useId } from "react";
import { clsx } from "clsx";

/** The props of {@link PlateCover} */
export type PlateCoverProps = {
    /** Sizes the cover, e.g. `aspect-[4/3] w-full` or `size-12 rounded-lg` */
    className?: string;
};

/**
 * The cover every recipe shows while recipes have no images: an empty plate seen from above, on the table colour
 */
export function PlateCover(props: PlateCoverProps) {
    const id = useId().replace(/[^a-zA-Z0-9]/g, "");

    return (
        <div className={clsx("bg-table relative overflow-hidden", props.className)}>
            <svg viewBox={"0 0 120 120"} className={"absolute inset-0 size-full"} aria-hidden>
                <defs>
                    <radialGradient id={`${id}shadow`}>
                        <stop offset={"0.72"} stopColor={"#3C230F"} stopOpacity={0.26} />
                        <stop offset={"1"} stopColor={"#3C230F"} stopOpacity={0} />
                    </radialGradient>
                    <radialGradient id={`${id}rim`} cx={"0.4"} cy={"0.35"} r={"0.75"}>
                        <stop offset={"0"} stopColor={"#FFFDF8"} />
                        <stop offset={"1"} stopColor={"#E6DDCD"} />
                    </radialGradient>
                    <radialGradient id={`${id}well`}>
                        <stop offset={"0"} stopColor={"#F3EDE2"} />
                        <stop offset={"0.85"} stopColor={"#FBF8F2"} />
                        <stop offset={"1"} stopColor={"#ECE3D5"} />
                    </radialGradient>
                </defs>
                <ellipse cx={63} cy={66} rx={56} ry={53} fill={`url(#${id}shadow)`} />
                <circle cx={60} cy={60} r={47} fill={`url(#${id}rim)`} />
                <circle cx={60} cy={60} r={35} fill={`url(#${id}well)`} stroke={"rgba(70,45,20,0.07)"} />
            </svg>
        </div>
    );
}
