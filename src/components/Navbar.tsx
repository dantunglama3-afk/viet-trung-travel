"use client";

import { useState, useEffect } from "react";
import Link from "next/link";
import { useLanguage } from "@/lib/LanguageContext";
import { Globe, ShieldCheck, Compass, Sun, Moon } from "lucide-react";

export default function Navbar() {
  const { lang, setLang, t } = useLanguage();
  const [dark, setDark] = useState(false);

  useEffect(() => {
    const isDark = document.documentElement.classList.contains("dark");
    setDark(isDark);
  }, []);

  function toggleTheme() {
    const next = !dark;
    setDark(next);
    document.documentElement.classList.toggle("dark", next);
  }

  return (
    <nav className="bg-white shadow-sm sticky top-0 z-50 border-b border-slate-100 transition-colors">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 h-16 flex items-center justify-between">
        <Link
          href="/"
          className="flex items-center gap-2 text-red-600 font-bold text-xl"
        >
          <Compass className="w-7 h-7" />
          <span>{t.brand}</span>
        </Link>

        <div className="flex items-center gap-3 md:gap-5">
          <Link
            href="/"
            className="text-slate-700 hover:text-red-600 font-medium text-sm hidden sm:inline"
          >
            {t.navHome}
          </Link>
          <Link
            href="/admin"
            className="flex items-center gap-1 text-slate-700 hover:text-red-600 font-medium text-sm"
          >
            <ShieldCheck className="w-4 h-4" />
            <span className="hidden sm:inline">{t.navAdmin}</span>
          </Link>

          <button
            onClick={toggleTheme}
            title="Đổi chế độ Sáng / Tối"
            className="p-2 rounded-lg bg-slate-100 hover:bg-slate-200 text-slate-700 transition"
          >
            {dark ? (
              <Sun className="w-4 h-4 text-amber-500" />
            ) : (
              <Moon className="w-4 h-4" />
            )}
          </button>

          <div className="flex items-center gap-1 bg-slate-100 p-1 rounded-lg">
            <Globe className="w-4 h-4 text-slate-500 ml-1.5 mr-1" />
            {(["vi", "en", "zh"] as const).map((code) => (
              <button
                key={code}
                onClick={() => setLang(code)}
                className={`px-2.5 py-1 rounded-md text-xs font-semibold transition ${
                  lang === code
                    ? "bg-red-600 text-white shadow-sm"
                    : "text-slate-600 hover:text-slate-900"
                }`}
              >
                {code === "vi" ? "VI" : code === "en" ? "EN" : "中文"}
              </button>
            ))}
          </div>
        </div>
      </div>
    </nav>
  );
}
