import { defineConfig } from "vite";
import tailwindcss from "@tailwindcss/vite";
import tanstackRouter from "@tanstack/router-plugin/vite";
import path from "path";
import { themeScriptBeforePaint } from "./src/theme.ts";

/**
 * Inline the theme script into <head>, so the stored theme is applied before the first paint
 *
 * @returns {import("vite").Plugin} the plugin
 */
function themeBeforePaint() {
    return {
        name: "taverna-theme-before-paint",
        transformIndexHtml: () => [{ tag: "script", children: themeScriptBeforePaint(), injectTo: "head" }],
    };
}

// https://vitejs.dev/config/
export default defineConfig({
    plugins: [tanstackRouter(), tailwindcss(), themeBeforePaint()],
    resolve: {
        alias: {
            "@": path.resolve(__dirname, "./src"),
        },
    },
    server: {
        host: true,
    },
});
