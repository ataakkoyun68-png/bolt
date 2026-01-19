import { useEffect, useState } from 'react';
import { Tag, Loader } from 'lucide-react';
import { db, initializeDatabase, type Category } from '../db/database';
import CategoryList from '../components/CategoryList';
import LoadingSpinner from '../components/LoadingSpinner';
import EmptyState from '../components/EmptyState';

export default function CategoriesPage() {
  const [categories, setCategories] = useState<Category[]>([]);
  const [isLoading, setIsLoading] = useState(true);

  useEffect(() => {
    loadCategories();
  }, []);

  const loadCategories = async () => {
    setIsLoading(true);
    try {
      await initializeDatabase();
      const allCategories = await db.categories.toArray();
      setCategories(allCategories);
    } finally {
      setIsLoading(false);
    }
  };

  return (
    <div>
      <div className="mb-6">
        <h2 className="text-3xl font-bold text-gray-900 mb-2">Kategoriler</h2>
        <p className="text-gray-600 text-sm">
          Gelir ve gider kategorilerini yönetin
        </p>
      </div>

      {isLoading ? (
        <LoadingSpinner />
      ) : categories.length === 0 ? (
        <EmptyState
          icon={Tag}
          title="Henüz kategori eklenmedi"
          description="Kategoriler sistemi tarafından otomatik oluşturulur. İşlem eklerken kategori seçebilirsiniz."
        />
      ) : (
        <>
          {/* İstatistikler */}
          <div className="grid grid-cols-1 md:grid-cols-2 gap-6 mb-8">
            <div className="bg-white p-6 rounded-lg border border-gray-200 shadow-sm hover:shadow-md transition-shadow">
              <div className="flex items-center justify-between">
                <div>
                  <p className="text-gray-600 text-sm font-medium mb-1">💰 Gelir Kategorileri</p>
                  <p className="text-3xl font-bold text-green-600">{categories.filter((c) => c.type === 'income').length}</p>
                </div>
                <Tag className="w-12 h-12 text-green-100" />
              </div>
            </div>

            <div className="bg-white p-6 rounded-lg border border-gray-200 shadow-sm hover:shadow-md transition-shadow">
              <div className="flex items-center justify-between">
                <div>
                  <p className="text-gray-600 text-sm font-medium mb-1">💸 Gider Kategorileri</p>
                  <p className="text-3xl font-bold text-red-600">{categories.filter((c) => c.type === 'expense').length}</p>
                </div>
                <Tag className="w-12 h-12 text-red-100" />
              </div>
            </div>
          </div>

          {/* Kategori Listesi */}
          <CategoryList categories={categories} />

          {/* Bilgi Kutusu */}
          <div className="mt-8 bg-blue-50 border border-blue-200 rounded-lg p-6">
            <h3 className="font-semibold text-blue-900 mb-2">📌 Kategori Yapısı</h3>
            <ul className="text-sm text-blue-800 space-y-2">
              <li>
                <strong>Gelir Kategorileri:</strong> Hiyerarşik yapıda. "Business Income" ana kategori olup, altında "Freelance Projects", "Consulting" ve "Product Sales" yer alıyor.
              </li>
              <li>
                <strong>Gider Kategorileri:</strong> Düz yapıda. Marketing, Software, Office Supplies vb. doğrudan gider kategorileri.
              </li>
              <li>
                <strong>İşlemler Eklerken:</strong> Gelir seçilirse yalnızca alt gelir kategorileri gösterilir. Gider seçilirse yalnızca gider kategorileri gösterilir.
              </li>
            </ul>
          </div>
        </>
      )}
    </div>
  );
}
