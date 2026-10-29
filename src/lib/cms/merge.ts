/** Shallow-merge objects; arrays from patch replace entirely when present. */
export function mergeContent<T extends Record<string, unknown>>(
  base: T,
  patch: unknown,
): T {
  if (!patch || typeof patch !== "object" || Array.isArray(patch)) {
    return structuredClone(base);
  }

  const result = structuredClone(base) as Record<string, unknown>;
  const source = patch as Record<string, unknown>;

  for (const [key, value] of Object.entries(source)) {
    if (value === undefined || value === null) continue;

    const current = result[key];
    if (
      Array.isArray(value) ||
      typeof value !== "object" ||
      current === null ||
      typeof current !== "object" ||
      Array.isArray(current)
    ) {
      result[key] = structuredClone(value);
      continue;
    }

    result[key] = mergeContent(
      current as Record<string, unknown>,
      value,
    );
  }

  return result as T;
}
