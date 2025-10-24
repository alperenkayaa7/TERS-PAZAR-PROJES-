"use client";
import { useEffect, useState } from "react";
import { useTheme } from "./ThemeProvider";

export default function ThemeToggle() {
  const { theme, setTheme } = useTheme();
  const [mounted, setMounted] = useState(false);
  useEffect(() => setMounted(true), []);
  if (!mounted) return null;

  const isDark = theme === "dark";
  return (
    <button
      onClick={() => setTheme(isDark ? "light" : "dark")}
      className="rounded-full border border-border bg-card px-3 py-1 text-sm hover:shadow-soft"
      aria-label="Tema değiştir"
      title="Tema değiştir"
    >
      {isDark ? "🌙 Koyu" : "☀️ Aydınlık"}
    </button>
  );
}
