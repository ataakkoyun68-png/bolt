import { useState, useMemo } from 'react';
import { type Transaction, type Category } from '../db/database';

interface CategoryTrendChartProps {
  transactions: Transaction[];
  categories: Category[];
}

// Renk paleti - 10 farklı renk
const COLOR_PALETTE = [
  '#EF4444', // red
  '#F97316', // orange
  '#EAB308', // yellow
  '#22C55E', // green
  '#06B6D4', // cyan
  '#3B82F6', // blue
  '#8B5CF6', // purple
  '#EC4899', // pink
  '#14B8A6', // teal
  '#F59E0B', // amber
];

export default function CategoryTrendChart({
  transactions,
  categories,
}: CategoryTrendChartProps) {
  const expenseCategories = categories.filter(c => c.type === 'expense');
  const [selectedCategories, setSelectedCategories] = useState<string[]>(
    expenseCategories.slice(0, 3).map(c => c.id)
  );

  // Aylık kategori verilerini hesapla
  const monthlyData = useMemo(() => {
    const data: Record<string, Record<string, number>> = {};

    transactions
      .filter(tx => tx.type === 'expense')
      .forEach(tx => {
        const date = new Date(tx.date);
        const monthKey = `${date.getFullYear()}-${String(date.getMonth() + 1).padStart(2, '0')}`;

        if (!data[monthKey]) {
          data[monthKey] = {};
        }

        data[monthKey][tx.categoryId] = (data[monthKey][tx.categoryId] || 0) + tx.amount;
      });

    return data;
  }, [transactions]);

  // Ayları sırala
  const sortedMonths = useMemo(() => {
    return Object.keys(monthlyData).sort((a, b) => a.localeCompare(b));
  }, [monthlyData]);

  // Seçilen kategoriler için maksimum değeri bul
  const maxValue = useMemo(() => {
    let max = 0;
    Object.values(monthlyData).forEach(monthData => {
      selectedCategories.forEach(catId => {
        const value = monthData[catId] || 0;
        if (value > max) max = value;
      });
    });
    return max || 100;
  }, [monthlyData, selectedCategories]);

  // Toggle kategori seçimi
  const toggleCategory = (categoryId: string) => {
    setSelectedCategories(prev =>
      prev.includes(categoryId)
        ? prev.filter(id => id !== categoryId)
        : [...prev, categoryId]
    );
  };

  // Seçilen kategorilerin isimlerini al
  const selectedCategoryNames = selectedCategories
    .map(id => categories.find(c => c.id === id)?.name)
    .filter(Boolean) as string[];

  if (sortedMonths.length === 0) {
    return (
      <div className="bg-white rounded-lg p-6 border border-gray-200">
        <h3 className="text-lg font-semibold text-gray-900 mb-4">📈 Kategori Trend Grafiği</h3>
        <div className="text-center py-12">
          <p className="text-gray-500">İşlem bulunmuyor</p>
        </div>
      </div>
    );
  }

  if (selectedCategories.length === 0) {
    return (
      <div className="bg-white rounded-lg p-6 border border-gray-200">
        <h3 className="text-lg font-semibold text-gray-900 mb-4">📈 Kategori Trend Grafiği</h3>
        
        {/* Kategori Seçimleri */}
        <div className="mb-6">
          <p className="text-sm font-medium text-gray-700 mb-3">Kategoriler:</p>
          <div className="grid grid-cols-2 md:grid-cols-3 lg:grid-cols-4 gap-3">
            {expenseCategories.map((category, idx) => (
              <label
                key={category.id}
                className="flex items-center gap-2 cursor-pointer p-2 rounded hover:bg-gray-100 transition-colors"
              >
                <input
                  type="checkbox"
                  checked={selectedCategories.includes(category.id)}
                  onChange={() => toggleCategory(category.id)}
                  className="w-4 h-4"
                />
                <div
                  className="w-3 h-3 rounded-full flex-shrink-0"
                  style={{ backgroundColor: COLOR_PALETTE[idx % COLOR_PALETTE.length] }}
                />
                <span className="text-sm text-gray-700">{category.name}</span>
              </label>
            ))}
          </div>
        </div>

        <div className="text-center py-12 bg-blue-50 rounded-lg border border-blue-200">
          <p className="text-blue-700 font-medium">En az bir kategori seçin</p>
        </div>
      </div>
    );
  }

  // SVG Grafiği hesapla
  const SVG_WIDTH = 1000;
  const SVG_HEIGHT = 400;
  const PADDING = { top: 20, right: 20, bottom: 60, left: 60 };
  const PLOT_WIDTH = SVG_WIDTH - PADDING.left - PADDING.right;
  const PLOT_HEIGHT = SVG_HEIGHT - PADDING.top - PADDING.bottom;

  // X ekseninde ay etiketleri - her 3. ayı göster veya hepsi
  const xStep = Math.max(1, Math.floor(sortedMonths.length / 8));
  const displayMonths = sortedMonths.map((month, idx) => ({
    month,
    show: idx % xStep === 0,
    x: PADDING.left + (idx / (sortedMonths.length - 1 || 1)) * PLOT_WIDTH,
  }));

  // Grid çizgileri için Y ekseninde adımlar
  const ySteps = 5;
  const yStep = maxValue / ySteps;

  // Çizgi noktalarını hesapla
  const getPathData = (categoryId: string) => {
    const points: string[] = [];

    sortedMonths.forEach((month, idx) => {
      const value = monthlyData[month][categoryId] || 0;
      const x = PADDING.left + (idx / (sortedMonths.length - 1 || 1)) * PLOT_WIDTH;
      const y = PADDING.top + PLOT_HEIGHT - (value / maxValue) * PLOT_HEIGHT;
      points.push(`${x},${y}`);
    });

    return points.join(' L ');
  };

  return (
    <div className="bg-white rounded-lg p-6 border border-gray-200">
      <h3 className="text-lg font-semibold text-gray-900 mb-4">📈 Kategori Trend Grafiği</h3>

      {/* Kategori Seçimleri */}
      <div className="mb-6">
        <p className="text-sm font-medium text-gray-700 mb-3">Kategoriler:</p>
        <div className="grid grid-cols-2 md:grid-cols-3 lg:grid-cols-4 gap-3">
          {expenseCategories.map((category, idx) => (
            <label
              key={category.id}
              className="flex items-center gap-2 cursor-pointer p-2 rounded hover:bg-gray-100 transition-colors"
            >
              <input
                type="checkbox"
                checked={selectedCategories.includes(category.id)}
                onChange={() => toggleCategory(category.id)}
                className="w-4 h-4"
              />
              <div
                className="w-3 h-3 rounded-full flex-shrink-0"
                style={{ backgroundColor: COLOR_PALETTE[expenseCategories.indexOf(category) % COLOR_PALETTE.length] }}
              />
              <span className="text-sm text-gray-700">{category.name}</span>
            </label>
          ))}
        </div>
      </div>

      {/* SVG Grafiği */}
      <div className="overflow-x-auto">
        <svg
          width={SVG_WIDTH}
          height={SVG_HEIGHT}
          className="min-w-full"
          style={{ fontSize: '12px' }}
        >
          {/* Grid çizgileri (Y ekseni) */}
          {Array.from({ length: ySteps + 1 }).map((_, i) => {
            const y = PADDING.top + (PLOT_HEIGHT * i) / ySteps;
            const value = maxValue - (yStep * i);
            return (
              <g key={`grid-${i}`}>
                <line
                  x1={PADDING.left}
                  y1={y}
                  x2={SVG_WIDTH - PADDING.right}
                  y2={y}
                  stroke="#E5E7EB"
                  strokeDasharray="4"
                  strokeWidth="1"
                />
                <text
                  x={PADDING.left - 10}
                  y={y + 4}
                  textAnchor="end"
                  fill="#6B7280"
                  fontSize="11"
                >
                  {value.toLocaleString('tr-TR', { maximumFractionDigits: 0 })}
                </text>
              </g>
            );
          })}

          {/* Eksenler */}
          <line
            x1={PADDING.left}
            y1={PADDING.top}
            x2={PADDING.left}
            y2={SVG_HEIGHT - PADDING.bottom}
            stroke="#374151"
            strokeWidth="2"
          />
          <line
            x1={PADDING.left}
            y1={SVG_HEIGHT - PADDING.bottom}
            x2={SVG_WIDTH - PADDING.right}
            y2={SVG_HEIGHT - PADDING.bottom}
            stroke="#374151"
            strokeWidth="2"
          />

          {/* X ekseni etiketleri (aylar) */}
          {displayMonths.map(({ month, show, x }, idx) => {
            if (!show) return null;
            return (
              <g key={`month-${idx}`}>
                <line x1={x} y1={SVG_HEIGHT - PADDING.bottom} x2={x} y2={SVG_HEIGHT - PADDING.bottom + 5} stroke="#374151" strokeWidth="1" />
                <text
                  x={x}
                  y={SVG_HEIGHT - PADDING.bottom + 20}
                  textAnchor="middle"
                  fill="#6B7280"
                  fontSize="11"
                  transform={`rotate(45 ${x} ${SVG_HEIGHT - PADDING.bottom + 20})`}
                >
                  {month}
                </text>
              </g>
            );
          })}

          {/* Çizgiler (her seçilen kategori için) */}
          {selectedCategories.map((categoryId, catIdx) => {
            const pathData = getPathData(categoryId);
            const color = COLOR_PALETTE[expenseCategories.findIndex(c => c.id === categoryId) % COLOR_PALETTE.length];

            return (
              <g key={`line-${categoryId}`}>
                {/* Çizgi */}
                <polyline
                  points={pathData}
                  fill="none"
                  stroke={color}
                  strokeWidth="2.5"
                  strokeLinecap="round"
                  strokeLinejoin="round"
                />

                {/* Noktalar */}
                {sortedMonths.map((month, idx) => {
                  const value = monthlyData[month][categoryId] || 0;
                  const x = PADDING.left + (idx / (sortedMonths.length - 1 || 1)) * PLOT_WIDTH;
                  const y = PADDING.top + PLOT_HEIGHT - (value / maxValue) * PLOT_HEIGHT;
                  const category = categories.find(c => c.id === categoryId);

                  return (
                    <circle
                      key={`dot-${categoryId}-${idx}`}
                      cx={x}
                      cy={y}
                      r="4"
                      fill={color}
                      opacity="0.7"
                      className="cursor-pointer hover:opacity-100 hover:r-6 transition-all"
                    >
                      <title>
                        {category?.name || ''}\n{month}\n{value.toLocaleString('tr-TR', {
                          minimumFractionDigits: 2,
                          maximumFractionDigits: 2,
                        })} ₺
                      </title>
                    </circle>
                  );
                })}
              </g>
            );
          })}
        </svg>
      </div>

      {/* Legend */}
      <div className="mt-6 pt-6 border-t border-gray-200">
        <p className="text-sm font-medium text-gray-700 mb-3">Seçilen Kategoriler:</p>
        <div className="flex flex-wrap gap-4">
          {selectedCategories.map((categoryId, idx) => {
            const category = categories.find(c => c.id === categoryId);
            const color = COLOR_PALETTE[expenseCategories.findIndex(c => c.id === categoryId) % COLOR_PALETTE.length];

            return (
              <div key={categoryId} className="flex items-center gap-2">
                <div
                  className="w-3 h-3 rounded-full"
                  style={{ backgroundColor: color }}
                />
                <span className="text-sm text-gray-700">{category?.name}</span>
              </div>
            );
          })}
        </div>
      </div>
    </div>
  );
}
