'use client';

import { useEffect, useState } from 'react';
import Link from 'next/link';
import { supabase } from '@/lib/supabase';
import { useLanguage } from '@/lib/LanguageContext';
import { Search, Calendar, MapPin, ArrowRight } from 'lucide-react';

export default function HomePage() {
  const { lang, t } = useLanguage();
  const [tours, setTours] = useState<any[]>([]);
  const [filter, setFilter] = useState('all');
  const [search, setSearch] = useState('');
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    async function fetchTours() {
      const { data, error } = await supabase
        .from('tours')
        .select('*')
        .order('created_at', { ascending: false });
      if (!error && data) setTours(data);
      setLoading(false);
    }
    fetchTours();
  }, []);

  const filteredTours = tours.filter((tour) => {
    const title = tour[`title_${lang}`] || tour.title_vi;
    const matchCat = filter === 'all' || tour.category === filter;
    const matchSearch = title.toLowerCase().includes(search.toLowerCase());
    return matchCat && matchSearch;
  });

  return (
    <div>
      {/* Banner đầu trang */}
      <section className="bg-gradient-to-r from-red-700 via-red-600 to-amber-600 text-white py-16 px-4">
        <div className="max-w-5xl mx-auto text-center space-y-4">
          <h1 className="text-3xl md:text-5xl font-extrabold tracking-tight">{t.heroTitle}</h1>
          <p className="text-red-100 text-lg max-w-2xl mx-auto">{t.heroSub}</p>

          <div className="max-w-xl mx-auto pt-4 relative">
            <Search className="w-5 h-5 text-slate-400 absolute left-4 top-7" />
            <input
              type="text"
              value={search}
              onChange={(e) => setSearch(e.target.value)}
              placeholder={t.searchPlaceholder}
              className="w-full pl-12 pr-4 py-3.5 rounded-xl bg-white text-slate-900 shadow-lg focus:outline-none"
            />
          </div>
        </div>
      </section>

      {/* Bộ lọc & Danh sách Tour */}
      <section className="max-w-7xl mx-auto px-4 py-12">
        <div className="flex flex-wrap gap-2 mb-8">
          {[
            { id: 'all', label: t.allTours },
            { id: 'vn-to-cn', label: t.vnToCn },
            { id: 'cn-to-vn', label: t.cnToVn },
          ].map((tab) => (
            <button
              key={tab.id}
              onClick={() => setFilter(tab.id)}
              className={`px-4 py-2 rounded-full font-medium text-sm transition ${
                filter === tab.id
                  ? 'bg-red-600 text-white shadow'
                  : 'bg-white text-slate-700 border border-slate-200 hover:bg-slate-100'
              }`}
            >
              {tab.label}
            </button>
          ))}
        </div>

        {loading ? (
          <div className="text-center py-12 text-slate-500">Đang tải dữ liệu từ Supabase...</div>
        ) : filteredTours.length === 0 ? (
          <div className="text-center py-12 text-slate-500">{t.noTour}</div>
        ) : (
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-8">
            {filteredTours.map((tour) => {
              const title = tour[`title_${lang}`] || tour.title_vi;
              const desc = tour[`description_${lang}`] || tour.description_vi;
              return (
                <div
                  key={tour.id}
                  className="bg-white rounded-2xl overflow-hidden shadow-md border border-slate-100 flex flex-col hover:shadow-xl transition"
                >
                  <img src={tour.image_url} alt={title} className="w-full h-56 object-cover" />
                  <div className="p-6 flex-1 flex flex-col justify-between space-y-4">
                    <div className="space-y-2">
                      <div className="flex items-center gap-4 text-xs text-slate-500 font-medium">
                        <span className="flex items-center gap-1">
                          <Calendar className="w-3.5 h-3.5 text-red-600" />
                          {tour.duration_days} {t.days}
                        </span>
                        <span className="flex items-center gap-1">
                          <MapPin className="w-3.5 h-3.5 text-red-600" />
                          {t.from} {tour.departure_location}
                        </span>
                      </div>
                      <h2 className="text-lg font-bold text-slate-900 line-clamp-2">{title}</h2>
                      <p className="text-sm text-slate-600 line-clamp-2">{desc}</p>
                    </div>

                    <div className="pt-4 border-t border-slate-100 flex items-center justify-between">
                      <div>
                        <span className="text-xl font-extrabold text-red-600">
                          {Number(tour.price_vnd).toLocaleString('vi-VN')} ₫
                        </span>
                      </div>
                      <Link
                        href={`/tours/${tour.slug}`}
                        className="inline-flex items-center gap-1.5 bg-red-600 hover:bg-red-700 text-white text-sm font-semibold px-4 py-2 rounded-lg transition"
                      >
                        <span>{t.bookNow}</span>
                        <ArrowRight className="w-4 h-4" />
                      </Link>
                    </div>
                  </div>
                </div>
              );
            })}
          </div>
        )}
      </section>
    </div>
  );
}
