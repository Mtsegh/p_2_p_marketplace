"use client";

import { useEffect, useState } from "react";
import { Button } from "@/components/ui/button";

/**
 * Manual theme switch. The initial attribute is set by the inline script in the
 * root layout, so there is no flash of the wrong theme; this component only
 * mirrors that state for assistive technology.
 */
export function ThemeToggle() {
  const [theme, setTheme] = useState<"light" | "dark">("light");

  useEffect(() => {
    // Defer to the next frame: the DOM attribute is set by the root script and
    // this only mirrors it for the button's label and pressed state.
    const frame = requestAnimationFrame(() => {
      setTheme(
        document.documentElement.dataset.theme === "dark" ? "dark" : "light",
      );
    });

    return () => cancelAnimationFrame(frame);
  }, []);

  function toggle(): void {
    const next = theme === "dark" ? "light" : "dark";

    document.documentElement.dataset.theme = next;
    setTheme(next);

    try {
      localStorage.setItem("theme", next);
    } catch {
      // Storage can be blocked; the attribute still applies for this session.
    }
  }

  const label = theme === "dark" ? "Switch to light theme" : "Switch to dark theme";

  return (
    <Button
      variant="ghost"
      size="sm"
      onClick={toggle}
      aria-label={label}
      aria-pressed={theme === "dark"}
      title={label}
      className="px-3"
    >
      {theme === "dark" ? (
        <svg viewBox="0 0 24 24" fill="none" aria-hidden="true" className="size-5">
          <circle cx="12" cy="12" r="4" stroke="currentColor" strokeWidth="2" />
          <path
            d="M12 2v2m0 16v2M2 12h2m16 0h2M4.9 4.9l1.4 1.4m11.4 11.4 1.4 1.4M19.1 4.9l-1.4 1.4M6.3 17.7l-1.4 1.4"
            stroke="currentColor"
            strokeWidth="2"
            strokeLinecap="round"
          />
        </svg>
      ) : (
        <svg viewBox="0 0 24 24" fill="none" aria-hidden="true" className="size-5">
          <circle cx="12" cy="12" r="9" stroke="currentColor" strokeWidth="2" />
          <path d="M12 3a9 9 0 0 0 0 18V3Z" fill="currentColor" />
        </svg>
      )}
    </Button>
  );
}
