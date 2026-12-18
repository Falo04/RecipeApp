import { useTranslation } from "react-i18next";
import { ChefHatIcon, ShieldCheckIcon } from "lucide-react";
import { GreyedOut } from "@/components/greyed-out.tsx";

/**
 * The sign-in screen, shown without the app shell; single sign-on is the only way in
 */
export function Login() {
    const [t] = useTranslation("login");

    const field = "bg-card h-12 w-full rounded-lg border px-3 outline-none";

    return (
        <div className={"bg-background grid min-h-dvh place-items-center p-4"}>
            <div className={"w-full max-w-sm"}>
                <div className={"mb-8 flex flex-col items-center gap-3"}>
                    <ChefHatIcon className={"text-primary size-8"} />
                    <h1 className={"font-serif text-[28px] font-medium"}>{t("heading.title")}</h1>
                </div>
                <div className={"flex flex-col gap-3"}>
                    <GreyedOut className={"flex w-full"}>
                        <input readOnly placeholder={t("label.username")} autoComplete={"username"} className={field} />
                    </GreyedOut>
                    <GreyedOut className={"flex w-full"}>
                        <input
                            readOnly
                            type={"password"}
                            placeholder={t("label.password")}
                            autoComplete={"current-password"}
                            className={field}
                        />
                    </GreyedOut>
                    <GreyedOut className={"flex w-full"}>
                        <button type={"button"} className={"bg-card h-12 w-full rounded-lg border font-medium"}>
                            {t("button.sign-in")}
                        </button>
                    </GreyedOut>
                </div>
                <div className={"text-muted-foreground my-5 flex items-center gap-3 text-xs"}>
                    <span className={"bg-border h-px flex-1"} />
                    {t("label.or")}
                    <span className={"bg-border h-px flex-1"} />
                </div>
                <a
                    href={"/api/frontend/v1/oidc/begin-login"}
                    className={
                        "bg-primary text-primary-foreground focus-visible:ring-ring/50 flex h-12 w-full items-center justify-center gap-2 rounded-lg font-medium outline-none hover:opacity-90 focus-visible:ring-3"
                    }
                >
                    <ShieldCheckIcon className={"size-[18px]"} />
                    {t("button.sign-in-with-sso")}
                </a>
            </div>
        </div>
    );
}
