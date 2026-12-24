"use client";

import React, { createContext, useContext, useState } from "react";

export type Lang = "vi" | "en" | "zh";

const translations = {
  vi: {
    brand: "Đan Lâm-Du lịch Việt Trung",
    navHome: "Trang chủ",
    navAdmin: "Quản trị (Admin)",
    heroTitle: "Lâm Đan Travel – Kết Nối Hành Trình Việt Trung",
    heroSub:
      "Trải nghiệm đường bộ cao tốc, đường bay thẳng và di sản văn hóa đặc sắc hai nước.",
    searchPlaceholder: "Tìm điểm đến (Lệ Giang, Thượng Hải, Hạ Long...)",
    allTours: "Tất cả Tour",
    vnToCn: "Việt Nam ➔ Trung Quốc",
    cnToVn: "Trung Quốc ➔ Việt Nam",
    days: "ngày",
    from: "Khởi hành:",
    bookNow: "Xem chi tiết & Đặt tour",
    noTour: "Không tìm thấy tour phù hợp.",
  },
  en: {
    brand: "Dan Lam -Vietnam-China Travel",
    navHome: "Home",
    navAdmin: "Admin Panel",
    heroTitle: "Explore Cross-Border Vietnam – China Journeys",
    heroSub:
      "Experience high-speed rail, direct flights, and rich cultural heritage.",
    searchPlaceholder: "Search destinations (Lijiang, Shanghai, Ha Long...)",
    allTours: "All Tours",
    vnToCn: "Vietnam ➔ China",
    cnToVn: "China ➔ Vietnam",
    days: "days",
    from: "Departure:",
    bookNow: "Details & Book Now",
    noTour: "No matching tours found.",
  },
  zh: {
    brand: "越中旅游网",
    navHome: "首页",
    navAdmin: "后台管理",
    heroTitle: "探索越中跨境精彩旅程",
    heroSub: "体验现代高铁、直飞航线以及两国独特的历史文化遗产。",
    searchPlaceholder: "搜索目的地（丽江、上海、下龙湾...）",
    allTours: "全部路线",
    vnToCn: "越南 ➔ 中国",
    cnToVn: "中国 ➔ 越南",
    days: "天",
    from: "出发地：",
    bookNow: "查看详情与预订",
    noTour: "未找到相关旅游路线。",
  },
};

const LanguageContext = createContext<{
  lang: Lang;
  setLang: (l: Lang) => void;
  t: typeof translations.vi;
}>({
  lang: "vi",
  setLang: () => {},
  t: translations.vi,
});

export function LanguageProvider({ children }: { children: React.ReactNode }) {
  const [lang, setLang] = useState<Lang>("vi");
  return (
    <LanguageContext.Provider value={{ lang, setLang, t: translations[lang] }}>
      {children}
    </LanguageContext.Provider>
  );
}

export const useLanguage = () => useContext(LanguageContext);
