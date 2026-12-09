/** @type {import("tailwindcss").Config} */

/**
 * AIF design tokens.
 * Brand colours are an interpretation pending the official AIF brand guide (see CONTENT-VALIDATION.md).
 */
export default {
  content: ["./index.html", "./src/**/*.{ts,tsx}", "./demo/**/*.{ts,tsx}"],
  theme: {
    extend: {
      colors: {
        forest: { DEFAULT: "#0E3A2C", 50: "#E8EFEB", 100: "#CFDDD5", 300: "#6F9584", 600: "#1B5642", 700: "#144634", 800: "#0E3A2C", 900: "#082419", 950: "#05170F" },
        maize: { DEFAULT: "#E3A72F", 100: "#FBEFD2", 200: "#F5DA97", 400: "#ECB94F", 500: "#E3A72F", 600: "#C48A17", 700: "#9A6A0E" },
        paper: "#F3F5F0",
        mist: "#E7ECE6",
        ink: "#10201A",
        sage: "#566A60",
        line: "#D6DED7",
      },
      fontFamily: {
        display: ['"Bricolage Grotesque"', "ui-sans-serif", "system-ui", "sans-serif"],
        sans: ['"Hanken Grotesk"', "ui-sans-serif", "system-ui", "-apple-system", "Segoe UI", "sans-serif"],
        mono: ['"JetBrains Mono"', "ui-monospace", "SFMono-Regular", "Menlo", "monospace"],
      },
      fontSize: {
        eyebrow: ["0.75rem", { lineHeight: "1rem", letterSpacing: "0.14em" }],
        "display-sm": ["clamp(2rem, 4vw, 3rem)", { lineHeight: "1.05", letterSpacing: "-0.02em" }],
        "display-md": ["clamp(2.5rem, 6vw, 4.5rem)", { lineHeight: "1", letterSpacing: "-0.03em" }],
        "display-lg": ["clamp(3rem, 9vw, 7.5rem)", { lineHeight: "0.92", letterSpacing: "-0.04em" }],
      },
      maxWidth: { shell: "78rem", prose: "40rem" },
      transitionTimingFunction: { out: "cubic-bezier(0.22, 1, 0.36, 1)" },
      boxShadow: {
        lift: "0 1px 2px rgba(14,58,44,0.06), 0 12px 32px -12px rgba(14,58,44,0.22)",
        menu: "0 24px 48px -16px rgba(5,23,15,0.28), 0 2px 6px rgba(5,23,15,0.06)",
      },
    },
  },
  plugins: [],
};
