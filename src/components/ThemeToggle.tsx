/*
 * DropChat - Instant Local P2P Encrypted Chat
 * Created by Ben Timothy
 * GitHub: https://github.com/BenTimothyM
 * Portfolio: https://nneb.is-a.dev/
 */

"use client";

import { useTheme } from "@/hooks/useTheme";
import { MoonIcon, SunIcon } from "@/components/Icons";

export default function ThemeToggle() {
  const { theme, toggle, mounted } = useTheme();
  const isDark = theme === "dark";

  return (
    <button
      type="button"
      role="switch"
      aria-checked={isDark}
      aria-label="Toggle dark mode"
      onClick={toggle}
      className="relative flex h-8 w-16 shrink-0 items-center rounded-full border border-[var(--border)] bg-[var(--glass)] p-1 transition-colors duration-300"
    >
      <span
        className={`flex h-6 w-6 items-center justify-center rounded-full bg-[var(--fg)] text-[var(--bg)] shadow transition-transform duration-300 ease-out ${
          isDark ? "translate-x-8" : "translate-x-0"
        } ${mounted ? "" : "opacity-0"}`}
      >
        {isDark ? <MoonIcon className="h-3 w-3" /> : <SunIcon className="h-3 w-3" />}
      </span>
    </button>
  );
}
