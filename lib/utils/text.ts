/** Interpolation simple des dictionnaires : fmt("Page {page}", { page: 2 }). */
export const fmt = (s: string, vars: Record<string, string | number>) =>
  s.replace(/\{(\w+)\}/g, (_, k: string) => (k in vars ? String(vars[k]) : `{${k}}`));
