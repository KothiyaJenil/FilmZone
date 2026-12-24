import { Moon, Sun } from "lucide-react";
import { useThemeStore } from "../../store/useThemeStore";

export default function ThemeToggle({ className = "", showLabel = false }) {
  const theme = useThemeStore((state) => state.theme);
  const toggleTheme = useThemeStore((state) => state.toggleTheme);

  const isDark = theme === "dark";
  const label = isDark ? "Switch to light theme" : "Switch to dark theme";

  return (
    <button
      type="button"
      onClick={toggleTheme}
      aria-label={label}
      title={label}
      className={`btn btn-sm d-inline-flex align-items-center justify-content-center gap-2 fz-theme-toggle ${className}`}
      style={{
        minWidth: showLabel ? undefined : "40px",
        minHeight: "40px",
        backgroundColor: "var(--fz-surface-alt)",
        color: "var(--fz-text)",
        border: "1px solid var(--fz-border)",
        borderRadius: "var(--fz-radius-btn)",
      }}
    >
      {isDark ? <Sun size={18} aria-hidden="true" /> : <Moon size={18} aria-hidden="true" />}
      {showLabel && (
        <span className="fw-medium small">{isDark ? "Light" : "Dark"}</span>
      )}
    </button>
  );
}
