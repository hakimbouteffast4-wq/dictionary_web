'use client';

import { useState, useEffect } from 'react';
import axios from 'axios';
import { Search, Filter, BookOpen, MapPin } from 'lucide-react';
import dynamic from 'next/dynamic';

const MapComponent = dynamic(() => import('./MapComponent'), { ssr: false });

interface Entry {
  id: number;
  lemma: string;
  root?: string;
  pos?: string;
  definition: string;
  example?: string;
  region?: string;
  lat?: number;
  lng?: number;
}

export default function HomePage() {
  const [query, setQuery] = useState('');
  const [selectedRegion, setSelectedRegion] = useState('');
  const [results, setResults] = useState<Entry[]>([]);
  const [selectedEntry, setSelectedEntry] = useState<Entry | null>(null);
  const [loading, setLoading] = useState(false);

  const fetchEntries = async () => {
    setLoading(true);
    try {
      const response = await axios.get('http://127.0.0.1:8000/api/v1/entries/search', {
        params: { q: query, region: selectedRegion || undefined }
      });
      setResults(response.data);
      if (response.data.length > 0 && !selectedEntry) {
        setSelectedEntry(response.data[0]);
      }
    } catch (error) {
      console.error('Error fetching data:', error);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    const timer = setTimeout(() => {
      fetchEntries();
    }, 300);
    return () => clearTimeout(timer);
  }, [query, selectedRegion]);

  return (
    <div className="flex h-screen bg-slate-50 text-slate-800 font-sans" dir="rtl">
      
      {/* القائمة الجانبية */}
      <aside className="w-72 bg-white border-l border-slate-200 p-6 flex flex-col gap-6">
        <div className="flex items-center gap-3 text-emerald-600 font-bold text-xl">
          <BookOpen className="w-7 h-7" />
          <span>القاموس الرقمي</span>
        </div>

        <div className="space-y-4">
          <h3 className="text-sm font-semibold text-slate-500 flex items-center gap-2">
            <Filter className="w-4 h-4" /> الفلاتر والجغرافيا
          </h3>
          
          <div>
            <label className="block text-sm font-medium mb-2">المنطقة الجغرافية</label>
            <select 
              value={selectedRegion}
              onChange={(e) => setSelectedRegion(e.target.value)}
              className="w-full bg-slate-100 border border-slate-300 rounded-lg p-2.5 text-sm focus:ring-2 focus:ring-emerald-500 outline-none"
            >
              <option value="">جميع المناطق</option>
              <option value="الأطلس المتوسط">الأطلس المتوسط</option>
            </select>
          </div>
        </div>
      </aside>

      {/* منطقة البحث والنتائج */}
      <main className="flex-1 flex flex-col border-l border-slate-200">
        <header className="bg-white p-6 border-b border-slate-200 sticky top-0 z-10">
          <div className="relative max-w-2xl">
            <Search className="absolute right-4 top-3.5 text-slate-400 w-5 h-5" />
            <input
              type="text"
              placeholder="إبحث عن كلمة أو جذر..."
              value={query}
              onChange={(e) => setQuery(e.target.value)}
              className="w-full pr-12 pl-4 py-3 bg-slate-100 border border-slate-200 rounded-xl focus:bg-white focus:ring-2 focus:ring-emerald-500 outline-none transition"
            />
          </div>
        </header>

        <section className="flex-1 overflow-y-auto p-6 space-y-3">
          {loading && <p className="text-slate-500">جاري جلب النتائج...</p>}
          
          {!loading && results.length === 0 && (
            <div className="text-center py-12 text-slate-400">
              لا توجد نتائج مطابقة للبحث.
            </div>
          )}

          {results.map((entry) => (
            <div
              key={entry.id}
              onClick={() => setSelectedEntry(entry)}
              className={`p-4 rounded-xl border cursor-pointer transition flex items-center justify-between ${
                selectedEntry?.id === entry.id
                  ? 'bg-emerald-50 border-emerald-500 shadow-sm'
                  : 'bg-white border-slate-200 hover:border-emerald-300'
              }`}
            >
              <div>
                <h4 className="text-lg font-bold text-slate-900">{entry.lemma}</h4>
                <p className="text-sm text-slate-500 line-clamp-1">{entry.definition}</p>
              </div>
              {entry.region && (
                <span className="text-xs bg-slate-100 text-slate-600 px-2.5 py-1 rounded-full flex items-center gap-1">
                  <MapPin className="w-3 h-3" /> {entry.region}
                </span>
              )}
            </div>
          ))}
        </section>
      </main>

      {/* تفاصيل المدخل والخريطة */}
      <section className="w-96 bg-white p-6 overflow-y-auto">
        {selectedEntry ? (
          <div className="space-y-6">
            <div className="border-b border-slate-100 pb-4">
              <span className="text-xs font-semibold text-emerald-600 bg-emerald-50 px-2 py-1 rounded">
                {selectedEntry.pos || 'اسم'}
              </span>
              <h2 className="text-3xl font-extrabold text-slate-900 mt-2">{selectedEntry.lemma}</h2>
              {selectedEntry.root && (
                <p className="text-sm text-slate-500 mt-1">الجذر: <span className="font-semibold text-slate-700">{selectedEntry.root}</span></p>
              )}
            </div>

            <div>
              <h3 className="text-sm font-semibold text-slate-400 mb-2">الشرح والمعنى</h3>
              <p className="text-slate-800 leading-relaxed text-lg bg-slate-50 p-4 rounded-xl border border-slate-100">
                {selectedEntry.definition}
              </p>
            </div>

            {selectedEntry.example && (
              <div>
                <h3 className="text-sm font-semibold text-slate-400 mb-2">الشواهد والأمثلة</h3>
                <blockquote className="border-r-4 border-emerald-500 pr-4 italic text-slate-600">
                  "{selectedEntry.example}"
                </blockquote>
              </div>
            )}

            <div>
              <h3 className="text-sm font-semibold text-slate-400 mb-2 flex items-center gap-1">
                <MapPin className="w-4 h-4 text-emerald-600" /> التوزيع الجغرافي
              </h3>
              <MapComponent 
                lat={selectedEntry.lat || 33.5333} 
                lng={selectedEntry.lng || -5.1056} 
                label={`${selectedEntry.lemma} (${selectedEntry.region || 'الأطلس المتوسط'})`} 
              />
            </div>
          </div>
        ) : (
          <div className="h-full flex flex-col items-center justify-center text-slate-400">
            <p>اختر مدخلاً لعرض تفاصيله</p>
          </div>
        )}
      </section>

    </div>
  );
}