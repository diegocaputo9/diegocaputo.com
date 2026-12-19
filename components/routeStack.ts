// The pages visited in this tab, oldest first, kept in sessionStorage so back
// links on detail pages know where the visitor came from. RouteMemory (in
// BackHome.tsx) updates it on every route change: going back to the
// previous page pops it, anything else pushes.
const KEY = "route:stack";
const MAX = 30;

// one form for every path: with a trailing slash, no query or hash
export const norm = (p: string) => (p.endsWith("/") ? p : `${p}/`);

function read(): string[] {
  try {
    const v = JSON.parse(sessionStorage.getItem(KEY) ?? "[]");
    return Array.isArray(v) ? v : [];
  } catch {
    return [];
  }
}

export function visit(path: string) {
  try {
    const p = norm(path);
    const s = read();
    if (s[s.length - 1] === p) return;
    if (s[s.length - 2] === p) s.pop();
    else s.push(p);
    sessionStorage.setItem(KEY, JSON.stringify(s.slice(-MAX)));
  } catch {
    /* storage blocked: back links fall back to their usual parent */
  }
}

// the page before the current one, or null. Works whether or not the current
// page has been recorded yet (effects may run before RouteMemory's).
export function cameFrom(): string | null {
  const s = read();
  const here = norm(window.location.pathname);
  const prev = s[s.length - 1] === here ? s[s.length - 2] : s[s.length - 1];
  return prev && prev !== here ? prev : null;
}
