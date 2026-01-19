import { Calendar, Filter } from 'lucide-react';

interface TransactionFiltersProps {
  dateRange: {
    from: string;
    to: string;
  };
  onDateRangeChange: (range: { from: string; to: string }) => void;
  transactionType: 'all' | 'income' | 'expense';
  onTransactionTypeChange: (type: 'all' | 'income' | 'expense') => void;
  entityType: 'all' | 'business' | 'personal';
  onEntityTypeChange: (type: 'all' | 'business' | 'personal') => void;
}

export default function TransactionFilters({
  dateRange,
  onDateRangeChange,
  transactionType,
  onTransactionTypeChange,
  entityType,
  onEntityTypeChange,
}: TransactionFiltersProps) {
  return (
    <div className="bg-white p-4 rounded-lg border border-gray-200 space-y-4">
      <div className="flex items-center gap-2 mb-4">
        <Filter className="w-5 h-5 text-gray-600" />
        <h3 className="font-semibold text-gray-900">Filtreler</h3>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-4">
        {/* Tarih Aralığı - Başlangıç */}
        <div>
          <label className="block text-sm font-medium text-gray-700 mb-1">
            Başlangıç Tarihi
          </label>
          <div className="flex items-center gap-2">
            <Calendar className="w-4 h-4 text-gray-400" />
            <input
              type="date"
              value={dateRange.from}
              onChange={(e) =>
                onDateRangeChange({ ...dateRange, from: e.target.value })
              }
              className="flex-1 px-3 py-2 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-primary-500"
            />
          </div>
        </div>

        {/* Tarih Aralığı - Bitiş */}
        <div>
          <label className="block text-sm font-medium text-gray-700 mb-1">
            Bitiş Tarihi
          </label>
          <div className="flex items-center gap-2">
            <Calendar className="w-4 h-4 text-gray-400" />
            <input
              type="date"
              value={dateRange.to}
              onChange={(e) =>
                onDateRangeChange({ ...dateRange, to: e.target.value })
              }
              className="flex-1 px-3 py-2 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-primary-500"
            />
          </div>
        </div>

        {/* İşlem Tipi */}
        <div>
          <label className="block text-sm font-medium text-gray-700 mb-1">
            İşlem Tipi
          </label>
          <select
            value={transactionType}
            onChange={(e) =>
              onTransactionTypeChange(
                e.target.value as 'all' | 'income' | 'expense'
              )
            }
            className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-primary-500"
          >
            <option value="all">Tüm İşlemler</option>
            <option value="income">Gelir</option>
            <option value="expense">Gider</option>
          </select>
        </div>

        {/* Varlık Tipi */}
        <div>
          <label className="block text-sm font-medium text-gray-700 mb-1">
            Varlık Tipi
          </label>
          <select
            value={entityType}
            onChange={(e) =>
              onEntityTypeChange(
                e.target.value as 'all' | 'business' | 'personal'
              )
            }
            className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-primary-500"
          >
            <option value="all">Tüm Varlıklar</option>
            <option value="business">İşletme</option>
            <option value="personal">Kişisel</option>
          </select>
        </div>
      </div>
    </div>
  );
}
