import { useState, useEffect } from 'react';
import { TrendingUp, TrendingDown, BarChart3, Users, Loader } from 'lucide-react';
import { db, initializeDatabase, type Transaction, type Category, type Customer } from '../db/database';
import CategoryTrendChart from '../components/CategoryTrendChart';
import LoadingSpinner from '../components/LoadingSpinner';

type TimePeriod = 'month' | 'year' | 'all';

export default function AnalyticsPage() {
  const [transactions, setTransactions] = useState<Transaction[]>([]);
  const [categories, setCategories] = useState<Category[]>([]);
  const [customers, setCustomers] = useState<Customer[]>([]);
  const [timePeriod, setTimePeriod] = useState<TimePeriod>('month');
  const [isLoading, setIsLoading] = useState(true);

  useEffect(() => {
    loadData();
  }, []);

  const loadData = async () => {
    setIsLoading(true);
    try {
      await initializeDatabase();
      const allTransactions = await db.transactions.toArray();
      const allCategories = await db.categories.toArray();
      const allCustomers = await db.customers.toArray();

      setTransactions(allTransactions);
      setCategories(allCategories);
      setCustomers(allCustomers);
    } finally {
      setIsLoading(false);
    }
  };

  // Zaman filtresine göre işlemleri filtrele
  const getFilteredTransactions = () => {
    const now = new Date();
    let startDate: Date;

    switch (timePeriod) {
      case 'month':
        startDate = new Date(now.getFullYear(), now.getMonth(), 1);
        break;
      case 'year':
        startDate = new Date(now.getFullYear(), 0, 1);
        break;
      case 'all':
        startDate = new Date(0);
        break;
    }

    return transactions.filter(tx => new Date(tx.date) >= startDate);
  };

  const filteredTransactions = getFilteredTransactions();

  // Toplam gelir/gider hesapla
  const totalIncome = filteredTransactions
    .filter(tx => tx.type === 'income')
    .reduce((sum, tx) => sum + tx.amount, 0);

  const totalExpense = filteredTransactions
    .filter(tx => tx.type === 'expense')
    .reduce((sum, tx) => sum + tx.amount, 0);

  const netBalance = totalIncome - totalExpense;

  // İşletme vs Kişisel analiz
  const businessTransactions = filteredTransactions.filter(tx => tx.entityType === 'business');
  const personalTransactions = filteredTransactions.filter(tx => tx.entityType === 'personal');

  const businessIncome = businessTransactions
    .filter(tx => tx.type === 'income')
    .reduce((sum, tx) => sum + tx.amount, 0);

  const businessExpense = businessTransactions
    .filter(tx => tx.type === 'expense')
    .reduce((sum, tx) => sum + tx.amount, 0);

  const personalIncome = personalTransactions
    .filter(tx => tx.type === 'income')
    .reduce((sum, tx) => sum + tx.amount, 0);

  const personalExpense = personalTransactions
    .filter(tx => tx.type === 'expense')
    .reduce((sum, tx) => sum + tx.amount, 0);

  // Aylık veriler
  const monthlyData: Record<string, { income: number; expense: number }> = {};
  filteredTransactions.forEach(tx => {
    const date = new Date(tx.date);
    const key = `${date.getFullYear()}-${String(date.getMonth() + 1).padStart(2, '0')}`;

    if (!monthlyData[key]) {
      monthlyData[key] = { income: 0, expense: 0 };
    }

    if (tx.type === 'income') {
      monthlyData[key].income += tx.amount;
    } else {
      monthlyData[key].expense += tx.amount;
    }
  });

  const sortedMonths = Object.entries(monthlyData)
    .sort(([a], [b]) => a.localeCompare(b))
    .slice(-12); // Son 12 ay

  // Top kategoriler
  const categoryExpenses: Record<string, number> = {};
  const categoryIncomes: Record<string, number> = {};

  filteredTransactions.forEach(tx => {
    const category = categories.find(c => c.id === tx.categoryId);
    if (!category) return;

    if (tx.type === 'expense') {
      categoryExpenses[category.name] = (categoryExpenses[category.name] || 0) + tx.amount;
    } else {
      categoryIncomes[category.name] = (categoryIncomes[category.name] || 0) + tx.amount;
    }
  });

  const topExpenseCategories = Object.entries(categoryExpenses)
    .sort(([, a], [, b]) => b - a)
    .slice(0, 5);

  const topIncomeCategories = Object.entries(categoryIncomes)
    .sort(([, a], [, b]) => b - a)
    .slice(0, 5);

  // Top müşteriler
  const customerIncomes: Record<string, number> = {};
  filteredTransactions
    .filter(tx => tx.type === 'income' && tx.customerId)
    .forEach(tx => {
      if (tx.customerId) {
        customerIncomes[tx.customerId] = (customerIncomes[tx.customerId] || 0) + tx.amount;
      }
    });

  const topCustomers = Object.entries(customerIncomes)
    .sort(([, a], [, b]) => b - a)
    .slice(0, 5)
    .map(([customerId, amount]) => ({
      name: customers.find(c => c.id === customerId)?.name || 'Bilinmeyen',
      amount,
    }));

  const maxBarWidth = Math.max(
    ...topExpenseCategories.map(([, val]) => val),
    ...topIncomeCategories.map(([, val]) => val),
    ...topCustomers.map(c => c.amount),
    1
  );

  if (isLoading) {
    return <LoadingSpinner />;
  }

  return (
    <div className="space-y-6">
      {/* Header ve Zaman Filtresi */}
      <div className="flex justify-between items-center">
        <div>
          <h2 className="text-3xl font-bold text-gray-900">Analizler</h2>
          <p className="text-gray-500 text-sm mt-1">Finansal verilerinizin kapsamlı analizi</p>
        </div>
        <div className="flex gap-2">
          {(['month', 'year', 'all'] as TimePeriod[]).map((period) => (
            <button
              key={period}
              onClick={() => setTimePeriod(period)}
              className={`px-4 py-2 rounded-lg font-medium transition-colors ${
                timePeriod === period
                  ? 'bg-blue-600 text-white shadow-md'
                  : 'bg-gray-200 text-gray-700 hover:bg-gray-300'
              }`}
            >
              {period === 'month' ? 'Bu Ay' : period === 'year' ? 'Bu Yıl' : 'Tüm Zamanlar'}
            </button>
          ))}
        </div>
      </div>

      {/* Özet Kartları */}
      <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
        {/* Toplam Gelir */}
        <div className="bg-gradient-to-br from-green-50 to-green-100 rounded-lg p-6 border border-green-200 shadow-sm hover:shadow-md transition-shadow">
          <div className="flex items-center justify-between">
            <div>
              <p className="text-green-700 font-medium text-sm mb-2">💰 Toplam Gelir</p>
              <p className="text-3xl font-bold text-green-700">
                +{totalIncome.toLocaleString('en-US', {
                  minimumFractionDigits: 2,
                  maximumFractionDigits: 2,
                })}
              </p>
            </div>
            <TrendingUp className="w-12 h-12 text-green-600 opacity-25" />
          </div>
        </div>

        {/* Toplam Gider */}
        <div className="bg-gradient-to-br from-red-50 to-red-100 rounded-lg p-6 border border-red-200 shadow-sm hover:shadow-md transition-shadow">
          <div className="flex items-center justify-between">
            <div>
              <p className="text-red-700 font-medium text-sm mb-2">💸 Toplam Gider</p>
              <p className="text-3xl font-bold text-red-700">
                -{totalExpense.toLocaleString('en-US', {
                  minimumFractionDigits: 2,
                  maximumFractionDigits: 2,
                })}
              </p>
            </div>
            <TrendingDown className="w-12 h-12 text-red-600 opacity-25" />
          </div>
        </div>

        {/* Net Bakiye */}
        <div
          className={`bg-gradient-to-br rounded-lg p-6 border shadow-sm hover:shadow-md transition-shadow ${
            netBalance >= 0
              ? 'from-blue-50 to-blue-100 border-blue-200'
              : 'from-orange-50 to-orange-100 border-orange-200'
          }`}
        >
          <div className="flex items-center justify-between">
            <div>
              <p className={`font-medium text-sm mb-2 ${netBalance >= 0 ? 'text-blue-700' : 'text-orange-700'}`}>
                📊 Net Bakiye
              </p>
              <p
                className={`text-3xl font-bold ${
                  netBalance >= 0 ? 'text-blue-700' : 'text-orange-700'
                }`}
              >
                {netBalance.toLocaleString('en-US', {
                  minimumFractionDigits: 2,
                  maximumFractionDigits: 2,
                })}
              </p>
            </div>
            <BarChart3
              className={`w-12 h-12 opacity-25 ${
                netBalance >= 0 ? 'text-blue-600' : 'text-orange-600'
              }`}
            />
          </div>
        </div>
      </div>

      {/* İşletme vs Kişisel Karşılaştırması */}
      <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
        {/* İşletme */}
        <div className="bg-white rounded-lg p-6 border border-gray-200 shadow-sm hover:shadow-md transition-shadow">
          <h3 className="text-lg font-semibold text-gray-900 mb-4">🏢 İşletme</h3>
          <div className="space-y-4">
            <div>
              <div className="flex justify-between text-sm mb-1">
                <span className="text-gray-700">Gelir</span>
                <span className="font-semibold text-green-600">
                  {businessIncome.toLocaleString('tr-TR', {
                    minimumFractionDigits: 2,
                    maximumFractionDigits: 2,
                  })} ₺
                </span>
              </div>
              <div className="w-full bg-gray-200 rounded-full h-2">
                <div
                  className="bg-green-500 h-2 rounded-full"
                  style={{
                    width: `${Math.min(
                      ((businessIncome + businessExpense) > 0
                        ? (businessIncome / (businessIncome + businessExpense)) * 100
                        : 0),
                      100
                    )}%`,
                  }}
                />
              </div>
            </div>

            <div>
              <div className="flex justify-between text-sm mb-1">
                <span className="text-gray-700">Gider</span>
                <span className="font-semibold text-red-600">
                  {businessExpense.toLocaleString('tr-TR', {
                    minimumFractionDigits: 2,
                    maximumFractionDigits: 2,
                  })} ₺
                </span>
              </div>
              <div className="w-full bg-gray-200 rounded-full h-2">
                <div
                  className="bg-red-500 h-2 rounded-full"
                  style={{
                    width: `${Math.min(
                      ((businessIncome + businessExpense) > 0
                        ? (businessExpense / (businessIncome + businessExpense)) * 100
                        : 0),
                      100
                    )}%`,
                  }}
                />
              </div>
            </div>

            <div className="pt-3 border-t border-gray-200">
              <div className="flex justify-between">
                <span className="text-gray-700 font-medium">Net</span>
                <span
                  className={`font-bold ${
                    businessIncome - businessExpense >= 0
                      ? 'text-green-600'
                      : 'text-red-600'
                  }`}
                >
                  {(businessIncome - businessExpense).toLocaleString('tr-TR', {
                    minimumFractionDigits: 2,
                    maximumFractionDigits: 2,
                  })} ₺
                </span>
              </div>
            </div>
          </div>
        </div>

        {/* Kişisel */}
        <div className="bg-white rounded-lg p-6 border border-gray-200">
          <h3 className="text-lg font-semibold text-gray-900 mb-4">👤 Kişisel</h3>
          <div className="space-y-4">
            <div>
              <div className="flex justify-between text-sm mb-1">
                <span className="text-gray-700">Gelir</span>
                <span className="font-semibold text-green-600">
                  {personalIncome.toLocaleString('tr-TR', {
                    minimumFractionDigits: 2,
                    maximumFractionDigits: 2,
                  })} ₺
                </span>
              </div>
              <div className="w-full bg-gray-200 rounded-full h-2">
                <div
                  className="bg-green-500 h-2 rounded-full"
                  style={{
                    width: `${Math.min(
                      ((personalIncome + personalExpense) > 0
                        ? (personalIncome / (personalIncome + personalExpense)) * 100
                        : 0),
                      100
                    )}%`,
                  }}
                />
              </div>
            </div>

            <div>
              <div className="flex justify-between text-sm mb-1">
                <span className="text-gray-700">Gider</span>
                <span className="font-semibold text-red-600">
                  {personalExpense.toLocaleString('tr-TR', {
                    minimumFractionDigits: 2,
                    maximumFractionDigits: 2,
                  })} ₺
                </span>
              </div>
              <div className="w-full bg-gray-200 rounded-full h-2">
                <div
                  className="bg-red-500 h-2 rounded-full"
                  style={{
                    width: `${Math.min(
                      ((personalIncome + personalExpense) > 0
                        ? (personalExpense / (personalIncome + personalExpense)) * 100
                        : 0),
                      100
                    )}%`,
                  }}
                />
              </div>
            </div>

            <div className="pt-3 border-t border-gray-200">
              <div className="flex justify-between">
                <span className="text-gray-700 font-medium">Net</span>
                <span
                  className={`font-bold ${
                    personalIncome - personalExpense >= 0
                      ? 'text-green-600'
                      : 'text-red-600'
                  }`}
                >
                  {(personalIncome - personalExpense).toLocaleString('tr-TR', {
                    minimumFractionDigits: 2,
                    maximumFractionDigits: 2,
                  })} ₺
                </span>
              </div>
            </div>
          </div>
        </div>
      </div>

      {/* Aylık Gelir & Gider Grafiği */}
      {sortedMonths.length > 0 && (
        <div className="bg-white rounded-lg p-6 border border-gray-200">
          <h3 className="text-lg font-semibold text-gray-900 mb-4">📊 Aylık Gelir & Gider</h3>
          <div className="space-y-3">
            {sortedMonths.map(([month, data]) => {
              const maxValue = Math.max(data.income, data.expense, 1);
              const incomeWidth = (data.income / maxValue) * 100;
              const expenseWidth = (data.expense / maxValue) * 100;

              return (
                <div key={month}>
                  <p className="text-sm text-gray-600 mb-1 font-medium">{month}</p>
                  <div className="flex gap-2">
                    <div className="flex-1 flex items-center gap-1">
                      <div className="w-full bg-gray-100 rounded h-6 flex items-center overflow-hidden">
                        <div
                          className="bg-green-500 h-full transition-all"
                          style={{ width: `${Math.min(incomeWidth, 100)}%` }}
                          title={`Gelir: ${data.income.toLocaleString('tr-TR')}`}
                        />
                      </div>
                      <span className="text-xs text-green-600 font-semibold whitespace-nowrap">
                        +{data.income.toLocaleString('tr-TR', {
                          maximumFractionDigits: 0,
                        })}
                      </span>
                    </div>
                    <div className="flex-1 flex items-center gap-1">
                      <div className="w-full bg-gray-100 rounded h-6 flex items-center overflow-hidden">
                        <div
                          className="bg-red-500 h-full transition-all"
                          style={{ width: `${Math.min(expenseWidth, 100)}%` }}
                          title={`Gider: ${data.expense.toLocaleString('tr-TR')}`}
                        />
                      </div>
                      <span className="text-xs text-red-600 font-semibold whitespace-nowrap">
                        -{data.expense.toLocaleString('tr-TR', {
                          maximumFractionDigits: 0,
                        })}
                      </span>
                    </div>
                  </div>
                </div>
              );
            })}
          </div>
        </div>
      )}

      {/* Top Kategoriler */}
      <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
        {/* Top Gider Kategorileri */}
        <div className="bg-white rounded-lg p-6 border border-gray-200">
          <h3 className="text-lg font-semibold text-gray-900 mb-4">💸 Top 5 Gider Kategorileri</h3>
          <div className="space-y-4">
            {topExpenseCategories.length > 0 ? (
              topExpenseCategories.map(([category, amount]) => {
                const percentage = (amount / totalExpense) * 100;
                const barWidth = (amount / maxBarWidth) * 100;

                return (
                  <div key={category}>
                    <div className="flex justify-between items-center mb-1">
                      <span className="text-sm font-medium text-gray-700">{category}</span>
                      <span className="text-sm font-semibold text-gray-900">
                        {percentage.toFixed(1)}%
                      </span>
                    </div>
                    <div className="w-full bg-gray-200 rounded-full h-2 overflow-hidden">
                      <div
                        className="bg-red-500 h-2 transition-all"
                        style={{ width: `${barWidth}%` }}
                      />
                    </div>
                    <p className="text-xs text-gray-500 mt-1">
                      {amount.toLocaleString('tr-TR', {
                        minimumFractionDigits: 2,
                        maximumFractionDigits: 2,
                      })} ₺
                    </p>
                  </div>
                );
              })
            ) : (
              <p className="text-gray-500 text-sm">Gider verisi bulunamadı</p>
            )}
          </div>
        </div>

        {/* Top Gelir Kategorileri */}
        <div className="bg-white rounded-lg p-6 border border-gray-200">
          <h3 className="text-lg font-semibold text-gray-900 mb-4">💰 Top 5 Gelir Kategorileri</h3>
          <div className="space-y-4">
            {topIncomeCategories.length > 0 ? (
              topIncomeCategories.map(([category, amount]) => {
                const percentage = (amount / totalIncome) * 100;
                const barWidth = (amount / maxBarWidth) * 100;

                return (
                  <div key={category}>
                    <div className="flex justify-between items-center mb-1">
                      <span className="text-sm font-medium text-gray-700">{category}</span>
                      <span className="text-sm font-semibold text-gray-900">
                        {percentage.toFixed(1)}%
                      </span>
                    </div>
                    <div className="w-full bg-gray-200 rounded-full h-2 overflow-hidden">
                      <div
                        className="bg-green-500 h-2 transition-all"
                        style={{ width: `${barWidth}%` }}
                      />
                    </div>
                    <p className="text-xs text-gray-500 mt-1">
                      {amount.toLocaleString('tr-TR', {
                        minimumFractionDigits: 2,
                        maximumFractionDigits: 2,
                      })} ₺
                    </p>
                  </div>
                );
              })
            ) : (
              <p className="text-gray-500 text-sm">Gelir verisi bulunamadı</p>
            )}
          </div>
        </div>
      </div>

      {/* Müşteri Bazlı Gelir Analizi */}
      {topCustomers.length > 0 && (
        <div className="bg-white rounded-lg p-6 border border-gray-200">
          <h3 className="text-lg font-semibold text-gray-900 mb-4 flex items-center gap-2">
            <Users className="w-5 h-5" />
            Top 5 Müşteri (Gelir Bazlı)
          </h3>
          <div className="space-y-4">
            {topCustomers.map((customer, idx) => {
              const percentage = (customer.amount / totalIncome) * 100;
              const barWidth = (customer.amount / maxBarWidth) * 100;

              return (
                <div key={idx}>
                  <div className="flex justify-between items-center mb-1">
                    <span className="text-sm font-medium text-gray-700">{customer.name}</span>
                    <span className="text-sm font-semibold text-gray-900">
                      {percentage.toFixed(1)}%
                    </span>
                  </div>
                  <div className="w-full bg-gray-200 rounded-full h-2 overflow-hidden">
                    <div
                      className="bg-primary-500 h-2 transition-all"
                      style={{ width: `${barWidth}%` }}
                    />
                  </div>
                  <p className="text-xs text-gray-500 mt-1">
                    {customer.amount.toLocaleString('tr-TR', {
                      minimumFractionDigits: 2,
                      maximumFractionDigits: 2,
                    })} ₺
                  </p>
                </div>
              );
            })}
          </div>
        </div>
      )}

      {/* Boş Durum */}
      {filteredTransactions.length === 0 && (
        <div className="bg-white rounded-lg p-12 text-center border border-gray-200">
          <p className="text-gray-500 text-lg">
            {timePeriod === 'month'
              ? 'Bu ay için işlem verisi yok'
              : timePeriod === 'year'
              ? 'Bu yıl için işlem verisi yok'
              : 'Henüz işlem verisi yok'}
          </p>
        </div>
      )}

      {/* Kategori Trend Grafiği */}
      {filteredTransactions.length > 0 && (
        <CategoryTrendChart
          transactions={filteredTransactions}
          categories={categories}
        />
      )}
    </div>
  );
}
