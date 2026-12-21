// Light / dark theme. The choice is stored in localStorage and applied as
// <html data-theme="light|dark">; css/global.css defines the tokens for each.
// With no saved choice, the operating system's preference is used.

const STORAGE_KEY = "arthvault-theme";
const THEMES = ["light", "dark"];
const listeners = new Set();

function systemTheme() {
  try {
    return window.matchMedia && window.matchMedia("(prefers-color-scheme: dark)").matches ? "dark" : "light";
  } catch (e) {
    return "light";
  }
}

export function savedTheme() {
  try {
    const value = window.localStorage.getItem(STORAGE_KEY);
    return THEMES.includes(value) ? value : null;
  } catch (e) {
    return null;
  }
}

export function getTheme() {
  const current = document.documentElement.getAttribute("data-theme");
  return THEMES.includes(current) ? current : savedTheme() || systemTheme();
}

function apply(theme) {
  document.documentElement.setAttribute("data-theme", theme);
  listeners.forEach((fn) => fn(theme));
}

export function setTheme(theme) {
  if (!THEMES.includes(theme)) return;
  try {
    window.localStorage.setItem(STORAGE_KEY, theme);
  } catch (e) {
    // Private mode or storage disabled: the theme still applies for this visit.
  }
  apply(theme);
}

export function toggleTheme() {
  setTheme(getTheme() === "dark" ? "light" : "dark");
}

export function onThemeChange(fn) {
  listeners.add(fn);
  return () => listeners.delete(fn);
}

// Call once before the first render.
export function initTheme() {
  apply(savedTheme() || systemTheme());
  try {
    // Follow the OS setting live until the user picks a theme themselves.
    window.matchMedia("(prefers-color-scheme: dark)").addEventListener("change", () => {
      if (!savedTheme()) apply(systemTheme());
    });
  } catch (e) {
    // Older browsers: no live updates.
  }
}
