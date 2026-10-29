export const THEME_STORAGE_KEY = "bomak-theme";
export const THEME_COOKIE_KEY = "bomak-theme";
export const THEME_RESOLVED_COOKIE_KEY = "bomak-theme-resolved";

export type ThemePreference = "light" | "dark" | "system";
export type ResolvedTheme = "light" | "dark";

export function resolveThemePreference(
  preference: string | null | undefined,
  prefersDark = false,
): ResolvedTheme {
  if (preference === "light" || preference === "dark") return preference;
  return prefersDark ? "dark" : "light";
}
