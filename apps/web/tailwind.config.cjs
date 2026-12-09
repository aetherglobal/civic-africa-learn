/** @type {import('tailwindcss').Config} */
module.exports = {
  darkMode: ["class"],
  content: ["./src/**/*.{ts,tsx,js,jsx}"],
  theme: {
    extend: {
      opacity: Object.fromEntries(Array.from({ length: 101 }, (_, i) => [i, `${i / 100}`])),
      borderRadius: {
        lg: "var(--radius)",
        md: "calc(var(--radius) - 2px)",
        sm: "calc(var(--radius) - 4px)",
        xs: "0.125rem",
        "4xl": "2rem",
      },
      colors: {
        background: "hsl(var(--background))",
        foreground: "hsl(var(--foreground))",
        card: {
          DEFAULT: "hsl(var(--card))",
          foreground: "hsl(var(--card-foreground))",
        },
        popover: {
          DEFAULT: "hsl(var(--popover))",
          foreground: "hsl(var(--popover-foreground))",
        },
        primary: {
          DEFAULT: "hsl(var(--primary))",
          foreground: "hsl(var(--primary-foreground))",
        },
        secondary: {
          DEFAULT: "hsl(var(--secondary))",
          foreground: "hsl(var(--secondary-foreground))",
        },
        muted: {
          DEFAULT: "hsl(var(--muted))",
          foreground: "hsl(var(--muted-foreground))",
        },
        accent: {
          DEFAULT: "hsl(var(--accent))",
          foreground: "hsl(var(--accent-foreground))",
        },
        destructive: {
          DEFAULT: "hsl(var(--destructive))",
          foreground: "hsl(var(--destructive-foreground))",
        },
        brand: {
          DEFAULT: "hsl(var(--brand))",
          foreground: "hsl(var(--brand-foreground))",
        },
        gold: {
          DEFAULT: "hsl(var(--gold))",
          foreground: "hsl(var(--gold-foreground))",
        },
        success: {
          DEFAULT: "hsl(var(--success))",
          foreground: "hsl(var(--success-foreground))",
        },
        forest: {
          DEFAULT: "hsl(var(--forest))",
          hover: "hsl(var(--forest-hover))",
          deep: "hsl(var(--forest-deep))",
        },
        pine: { DEFAULT: "hsl(var(--pine))", hover: "hsl(var(--pine-hover))", ink: "hsl(var(--pine-ink))" },
        leaf: "hsl(var(--leaf))",
        mint: "hsl(var(--mint))",
        fern: "hsl(var(--fern))",
        moss: "hsl(var(--moss))",
        volt: { DEFAULT: "hsl(var(--volt))", hover: "hsl(var(--volt-hover))" },
        ink: "hsl(var(--ink))",
        night: "hsl(var(--night))",
        graphite: "hsl(var(--graphite))",
        steel: {
          DEFAULT: "hsl(var(--steel))",
          muted: "hsl(var(--steel-muted))",
          faint: "hsl(var(--steel-faint))",
        },
        quiet: {
          DEFAULT: "hsl(var(--quiet))",
          dark: "hsl(var(--quiet-dark))",
          strong: "hsl(var(--quiet-strong))",
        },
        mauve: "hsl(var(--mauve))",
        line: { DEFAULT: "hsl(var(--line))", soft: "hsl(var(--line-soft))", faint: "hsl(var(--line-faint))" },
        surface: {
          DEFAULT: "hsl(var(--surface))",
          hover: "hsl(var(--surface-hover))",
          warm: "hsl(var(--surface-warm))",
          green: "hsl(var(--surface-green))",
          mint: "hsl(var(--surface-mint))",
        },
        marigold: "hsl(var(--marigold))",
        coral: "hsl(var(--coral))",
        canvas: "hsl(var(--canvas))",
        mist: "hsl(var(--mist))",
        ice: "hsl(var(--ice))",
        subtle: "hsl(var(--subtle))",
        warning: "hsl(var(--warning))",
        border: "hsl(var(--border))",
        input: "hsl(var(--input))",
        ring: "hsl(var(--ring))",
        chart: {
          1: "hsl(var(--chart-1))",
          2: "hsl(var(--chart-2))",
          3: "hsl(var(--chart-3))",
          4: "hsl(var(--chart-4))",
          5: "hsl(var(--chart-5))",
        },
        sidebar: {
          DEFAULT: "hsl(var(--sidebar-background))",
          foreground: "hsl(var(--sidebar-foreground))",
          primary: "hsl(var(--sidebar-primary))",
          "primary-foreground": "hsl(var(--sidebar-primary-foreground))",
          accent: "hsl(var(--sidebar-accent))",
          "accent-foreground": "hsl(var(--sidebar-accent-foreground))",
          border: "hsl(var(--sidebar-border))",
          ring: "hsl(var(--sidebar-ring))",
        },
      },
      fontFamily: {
        heading: ["var(--font-heading)"],
        body: ["var(--font-body)"],
        display: ["var(--font-display)"],
        landing: ["var(--font-landing)"],
        mono: ["var(--font-mono)"],
      },
      boxShadow: {
        xs: "none",
        card: "none",
        pop: "0 0 0 1px hsl(var(--foreground) / 0.08), 0 10px 28px -8px hsl(0 0% 0% / 0.18), 0 2px 4px hsl(0 0% 0% / 0.05)",
      },
      fontSize: {
        "2xs": ["11px", "16px"],
        13: ["13px", "20px"],
        15: ["15px", "24px"],
      },
      keyframes: {
        shake: {
          "20%,80%": { translate: "-2px 0" },
          "40%,60%": { translate: "4px 0" },
          "50%": { translate: "-4px 0" },
        },
        "fade-up": { from: { opacity: "0", translate: "0 0.75rem" } },
        "caret-blink": {
          "0%,70%,100%": { opacity: "1" },
          "20%,50%": { opacity: "0" },
        },
        "accordion-down": {
          from: {
            height: "0",
          },
          to: {
            height: "var(--radix-accordion-content-height)",
          },
        },
        "accordion-up": {
          from: {
            height: "var(--radix-accordion-content-height)",
          },
          to: {
            height: "0",
          },
        },
      },
      animation: {
        shake: "shake 0.4s cubic-bezier(0.36, 0.07, 0.19, 0.97) both",
        "fade-up": "fade-up 0.35s cubic-bezier(0.23, 1, 0.32, 1) both",
        "caret-blink": "caret-blink 1.1s ease-out infinite",
        "accordion-down": "accordion-down 0.2s ease-out",
        "accordion-up": "accordion-up 0.2s ease-out",
      },
    },
  },
  plugins: [require("tailwindcss-animate")],
};
