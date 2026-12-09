"use client";

import { useState } from "react";

export function ThemeToggle({ initial }: { initial: "light" | "dark" }) {
  // Initialize theme from localStorage if available, otherwise use prop
  const [theme, setTheme] = useState<"light" | "dark">(() => {
    if (typeof window !== "undefined") {
      const stored = window.localStorage.getItem("vs-theme");
      if (stored === "dark" || stored === "light") return stored;
    }
    return initial;
  });

  function apply(next: "light" | "dark") {
    setTheme(next);
    document.documentElement.classList.toggle("dark", next === "dark");
    try {
      window.localStorage.setItem("vs-theme", next);
    } catch {
      // storage unavailable
    }
  }

  return (
    <div className="flex items-center gap-2">
      <input type="hidden" name="theme" value={theme} />
      <button type="button" onClick={() => apply("light")} className={theme === "light" ? "btn-gold" : "btn-ghost"}>Light</button>
      <button type="button" onClick={() => apply("dark")} className={theme === "dark" ? "btn-gold" : "btn-ghost"}>Dark</button>
    </div>
  );
}