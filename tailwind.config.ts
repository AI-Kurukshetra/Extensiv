import type { Config } from "tailwindcss";

const config: Config = {
  content: ["./src/app/**/*.{js,ts,jsx,tsx,mdx}", "./src/components/**/*.{js,ts,jsx,tsx,mdx}"],
  theme: {
    extend: {
      colors: {
        slate: {
          950: "#081226",
        },
      },
      boxShadow: {
        panel: "0 18px 42px -24px rgba(8, 18, 38, 0.6)",
      },
    },
  },
  plugins: [],
};

export default config;
