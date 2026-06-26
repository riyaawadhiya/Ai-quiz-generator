import { useEffect, useState } from "react";
import { Link } from "react-router-dom";

const getInitialTheme = () => {
  const stored = localStorage.getItem("theme");
  if (stored === "dark" || stored === "light") return stored;
  return window.matchMedia("(prefers-color-scheme: dark)").matches ? "dark" : "light";
};

const Navbar = () => {
  const [theme, setTheme] = useState(getInitialTheme);

  useEffect(() => {
    document.documentElement.classList.toggle("dark", theme === "dark");
    localStorage.setItem("theme", theme);
  }, [theme]);

  return (
    <header className="h-16 sticky top-0 z-30 bg-white/70 dark:bg-slate-900/70 backdrop-blur-xl border-b border-slate-200/60 dark:border-slate-800/60">
      <div className="max-w-5xl mx-auto h-full px-4 flex items-center justify-between">
        <Link to="/" className="flex items-center gap-2 font-extrabold text-slate-800 dark:text-white">
          <span className="text-2xl">🧠</span>
          <span className="text-lg tracking-tight">
            Quiz<span className="text-indigo-600 dark:text-indigo-400">AI</span>
          </span>
        </Link>

        <button
          onClick={() => setTheme((t) => (t === "dark" ? "light" : "dark"))}
          aria-label="Toggle dark mode"
          className="w-10 h-10 rounded-full flex items-center justify-center text-lg
            bg-white/70 dark:bg-slate-800/70 border border-slate-200 dark:border-slate-700
            hover:scale-110 transition-transform duration-150"
        >
          {theme === "dark" ? "☀️" : "🌙"}
        </button>
      </div>
    </header>
  );
};

export default Navbar;
