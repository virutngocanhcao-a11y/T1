import type { Config } from "tailwindcss";

const config: Config = {
  content: ["./app/**/*.{js,ts,jsx,tsx,mdx}", "./components/**/*.{js,ts,jsx,tsx,mdx}", "./lib/**/*.{js,ts,jsx,tsx,mdx}"],
  theme: {
    extend: {
      colors: {
        brand: {
          cyan: "#22d3ee",
          blue: "#3b82f6",
          dark: "#0f172a",
          ink: "#1e293b",
        },
      },
      boxShadow: {
        card: "0 0 0 1px rgba(34, 211, 238, 0.25), 0 4px 16px rgba(15, 23, 42, 0.06)",
      },
    },
  },
  plugins: [],
};
export default config;
