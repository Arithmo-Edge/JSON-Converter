import { THEME_STORAGE_KEY } from "../config/constants.js";

export function initThemeAndNav({
  mainHeader,
  hamburgerBtn,
  mobileDrawer,
  themeToggleTargets,
}) {
  // Mobile Hamburger Drawer Logic
  const toggleDrawer = (forceState) => {
    const isOpen =
      forceState !== undefined
        ? forceState
        : !mobileDrawer.classList.contains("open");
    mobileDrawer.classList.toggle("open", isOpen);
    hamburgerBtn.classList.toggle("active", isOpen);
    hamburgerBtn.setAttribute("aria-expanded", isOpen ? "true" : "false");
    hamburgerBtn.textContent = isOpen ? "✕" : "☰";
  };

  hamburgerBtn.addEventListener("click", (e) => {
    e.stopPropagation();
    toggleDrawer();
  });

  document.addEventListener("click", (e) => {
    if (!mainHeader.contains(e.target)) {
      toggleDrawer(false);
    }
  });

  // Light / Dark Theme Toggle Logic (Default: Light Mode)
  const savedTheme = localStorage.getItem(THEME_STORAGE_KEY) || "light";

  const applyTheme = (theme) => {
    const isLight = theme === "light";
    document.documentElement.classList.toggle("light-theme", isLight);
    document.body.classList.toggle("light-theme", isLight);
    themeToggleTargets.forEach((btn) => {
      btn.setAttribute(
        "title",
        isLight ? "Light Matrix Active" : "Dark Cyberpunk Active",
      );
      btn.textContent = isLight ? "☀️" : "🌙";
    });
  };

  applyTheme(savedTheme);

  themeToggleTargets.forEach((btn) => {
    btn.addEventListener("click", () => {
      const currentIsLight = document.body.classList.contains("light-theme");
      const nextTheme = currentIsLight ? "dark" : "light";
      localStorage.setItem(THEME_STORAGE_KEY, nextTheme);
      applyTheme(nextTheme);
    });
  });
}
