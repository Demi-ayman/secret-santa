import type { Config } from "tailwindcss";
export default { content: ["./app/**/*.{js,ts,jsx,tsx}", "./components/**/*.{js,ts,jsx,tsx}"], theme: { extend: { fontFamily: { christmas: ["var(--font-christmas)", "cursive"] }, colors: { holly: "#123d2b", cranberry: "#8f1028", gold: "#f6c453", snow: "#fffdf8" } } }, plugins: [] } satisfies Config;
