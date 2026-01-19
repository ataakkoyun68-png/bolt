import { type Category } from '../db/database';
import { ChevronDown, ChevronRight } from 'lucide-react';

interface CategoryListProps {
  categories: Category[];
}

export default function CategoryList({ categories }: CategoryListProps) {
  const incomeCategories = categories.filter((c) => c.type === 'income');
  const expenseCategories = categories.filter((c) => c.type === 'expense');

  // Gelir kategorilerini hiyerarşik olarak organize et
  const businessIncome = incomeCategories.find((c) => !c.parentId);
  const freelanceCategories = incomeCategories.filter(
    (c) => c.parentId === businessIncome?.id
  );

  return (
    <div className="space-y-8">
      {/* Gelir Kategorileri */}
      <div>
        <h3 className="text-lg font-bold text-gray-900 mb-4 flex items-center gap-2">
          📈 Gelir Kategorileri
        </h3>
        <div className="bg-white rounded-lg border border-gray-200 overflow-hidden">
          {businessIncome && (
            <div className="p-4">
              <div className="flex items-center gap-2 mb-3">
                <ChevronDown className="w-5 h-5 text-gray-400" />
                <div
                  className="w-4 h-4 rounded"
                  style={{ backgroundColor: businessIncome.color }}
                />
                <span className="font-semibold text-gray-900">
                  {businessIncome.name}
                </span>
              </div>
              <div className="ml-8 space-y-2">
                {freelanceCategories.map((cat) => (
                  <div
                    key={cat.id}
                    className="flex items-center gap-2 p-2 rounded hover:bg-gray-50"
                  >
                    <ChevronRight className="w-4 h-4 text-gray-300" />
                    <div
                      className="w-3 h-3 rounded"
                      style={{ backgroundColor: cat.color }}
                    />
                    <span className="text-gray-700">{cat.name}</span>
                  </div>
                ))}
              </div>
            </div>
          )}
        </div>
      </div>

      {/* Gider Kategorileri */}
      <div>
        <h3 className="text-lg font-bold text-gray-900 mb-4 flex items-center gap-2">
          💸 Gider Kategorileri
        </h3>
        <div className="bg-white rounded-lg border border-gray-200 overflow-hidden">
          <div className="divide-y divide-gray-200">
            {expenseCategories.map((cat) => (
              <div
                key={cat.id}
                className="p-4 flex items-center gap-3 hover:bg-gray-50 transition-colors"
              >
                <div
                  className="w-4 h-4 rounded"
                  style={{ backgroundColor: cat.color }}
                />
                <span className="text-gray-900 font-medium">{cat.name}</span>
              </div>
            ))}
          </div>
        </div>
      </div>
    </div>
  );
}
