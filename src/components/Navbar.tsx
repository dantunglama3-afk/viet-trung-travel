"use client";

import Link from "next/link";
import { Globe, Compass, ShieldCheck } from "lucide-react";
import { useLanguage, Lang } from "@/lib/LanguageContext";

export default function Navbar() {
  const { lang, setLang, t } = useLanguage();

  return (
    <nav className="sticky top-0 z-50 bg-white/95 backdrop-blur border-b border-slate-200 shadow-sm">
      <div className="max-w-7xl mx-auto px-4 h-16 flex items-center justify-between">
        <Link
          href="/"
          className="flex items-center gap-2 text-red-600 font-bold text-xl"
        >
          <Compass className="w-7 h-7" />
          <span>{t.brand}</span>
        </Link>

        <div className="flex items-center gap-6">
          <Link
            href="/"
            className="text-slate-700 hover:text-red-600 font-medium hidden sm:block"
          >
            {t.navHome}
          </Link>
          <Link
            href="/admin"
            className="flex items-center gap-1.5 text-slate-700 hover:text-red-600 font-medium"
          >
            <ShieldCheck className="w-4 h-4" />
            <span>{t.navAdmin}</span>
          </Link>

          {/* Nút chuyển đổi 3 ngôn ngữ VI - EN - ZH */}
          <div className="flex items-center gap-1 bg-slate-100 p-1 rounded-lg border border-slate-200">
            <Globe className="w-4 h-4 text-slate-500 ml-1.5" />
            {(["vi", "en", "zh"] as Lang[]).map((code) => (
              <button
                key={code}
                onClick={() => setLang(code)}
                className={`px-2.5 py-1 rounded-md text-xs font-bold uppercase transition ${
                  lang === code
                    ? "bg-red-600 text-white shadow-sm"
                    : "text-slate-600 hover:bg-slate-200"
                }`}
              >
                {code === "zh" ? "中文" : code}
              </button>
            ))}
          </div>
        </div>
      </div>
    </nav>
  );
}
