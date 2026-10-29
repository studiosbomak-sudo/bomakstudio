"use client";

import {
  createContext,
  useCallback,
  useContext,
  useEffect,
  useMemo,
  useState,
} from "react";
import {
  THEME_COOKIE_KEY,
  THEME_RESOLVED_COOKIE_KEY,
  THEME_STORAGE_KEY,
  type ThemePreference,
} from "@/components/theme/theme-script";

type Theme = ThemePreference;

type ThemeContextValue = {
  theme: Theme;
  resolvedTheme: "light" | "dark";
  setTheme: (theme: Theme) => void;
  themes: Theme[];
  systemTheme: "light" | "dark";
};

const ThemeContext = createContext<ThemeContextValue | null>(null);

function getSystemTheme(): "light" | "dark" {
  if (typeof window === "undefined") return "light";
  return window.matchMedia("(prefers-color-scheme: dark)").matches
    ? "dark"
    : "light";
}

function persistPreference(preference: Theme, resolved: "light" | "dark") {
  localStorage.setItem(THEME_STORAGE_KEY, preference);
  document.cookie = `${THEME_COOKIE_KEY}=${preference};path=/;max-age=31536000;samesite=lax`;
  document.cookie = `${THEME_RESOLVED_COOKIE_KEY}=${resolved};path=/;max-age=31536000;samesite=lax`;
}

function applyTheme(resolved: "light" | "dark", preference: Theme) {
  const root = document.documentElement;
  root.classList.remove("light", "dark");
  root.classList.add(resolved);
  root.style.colorScheme = resolved;
  root.dataset.theme = preference;
  persistPreference(preference, resolved);
}

export function ThemeProvider({
  children,
  initialTheme = "system",
  initialResolved = "light",
}: {
  children: React.ReactNode;
  initialTheme?: Theme;
  initialResolved?: "light" | "dark";
}) {
  const [theme, setThemeState] = useState<Theme>(initialTheme);
  const [systemTheme, setSystemTheme] = useState<"light" | "dark">(
    initialResolved,
  );
  const [mounted, setMounted] = useState(false);

  const resolvedTheme = theme === "system" ? systemTheme : theme;

  useEffect(() => {
    const stored =
      (localStorage.getItem(THEME_STORAGE_KEY) as Theme | null) ||
      (localStorage.getItem("theme") as Theme | null);
    const initial =
      stored === "light" || stored === "dark" || stored === "system"
        ? stored
        : initialTheme;
    const system = getSystemTheme();
    setSystemTheme(system);
    setThemeState(initial);
    const resolved = initial === "system" ? system : initial;
    applyTheme(resolved, initial);
    setMounted(true);

    const media = window.matchMedia("(prefers-color-scheme: dark)");
    const onChange = () => {
      const nextSystem = media.matches ? "dark" : "light";
      setSystemTheme(nextSystem);
      const preference =
        (localStorage.getItem(THEME_STORAGE_KEY) as Theme | null) ?? "system";
      if (preference === "system") {
        applyTheme(nextSystem, "system");
      }
    };
    media.addEventListener("change", onChange);
    return () => media.removeEventListener("change", onChange);
  }, [initialTheme]);

  const setTheme = useCallback((next: Theme) => {
    setThemeState(next);
    const resolved = next === "system" ? getSystemTheme() : next;
    if (next === "system") setSystemTheme(resolved);
    applyTheme(resolved, next);
  }, []);

  const value = useMemo<ThemeContextValue>(
    () => ({
      theme: mounted ? theme : initialTheme,
      resolvedTheme: mounted ? resolvedTheme : initialResolved,
      setTheme,
      themes: ["light", "dark", "system"],
      systemTheme,
    }),
    [
      mounted,
      theme,
      resolvedTheme,
      setTheme,
      systemTheme,
      initialTheme,
      initialResolved,
    ],
  );

  return (
    <ThemeContext.Provider value={value}>{children}</ThemeContext.Provider>
  );
}

export function useTheme() {
  const ctx = useContext(ThemeContext);
  if (!ctx) {
    return {
      theme: "system" as const,
      resolvedTheme: "light" as const,
      setTheme: () => undefined,
      themes: ["light", "dark", "system"] as Theme[],
      systemTheme: "light" as const,
    };
  }
  return ctx;
}
