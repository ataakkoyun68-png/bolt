import { useState, useEffect } from 'react';
import { Wallet, Send, Users, TrendingUp, Tag, Clock } from 'lucide-react';
import AccountsPage from './pages/AccountsPage';
import TransactionsPage from './pages/TransactionsPage';
import CustomersPage from './pages/CustomersPage';
import AnalyticsPage from './pages/AnalyticsPage';
import CategoriesPage from './pages/CategoriesPage';
import PotentialTransactionsPage from './pages/PotentialTransactionsPage';
import { setupTransactionHooks } from './utils/transactionService';

type TabType = 'accounts' | 'transactions' | 'potential' | 'categories' | 'customers' | 'analytics';

export default function Layout() {
  const [activeTab, setActiveTab] = useState<TabType>('accounts');

  // Dexie.js hooks'u başlat
  useEffect(() => {
    setupTransactionHooks();
  }, []);

  const tabs: { id: TabType; label: string; icon: React.ReactNode }[] = [
    { id: 'accounts', label: 'Hesaplar', icon: <Wallet className="w-5 h-5" /> },
    { id: 'transactions', label: 'İşlemler', icon: <Send className="w-5 h-5" /> },
    { id: 'potential', label: 'Potansiyel', icon: <Clock className="w-5 h-5" /> },
    { id: 'categories', label: 'Kategoriler', icon: <Tag className="w-5 h-5" /> },
    { id: 'customers', label: 'Müşteriler', icon: <Users className="w-5 h-5" /> },
    { id: 'analytics', label: 'Analizler', icon: <TrendingUp className="w-5 h-5" /> },
  ];

  return (
    <div className="min-h-screen bg-gray-50">
      {/* Header */}
      <header className="bg-white border-b border-gray-200">
        <div className="max-w-7xl mx-auto px-4 py-6">
          <h1 className="text-3xl font-bold text-gray-900">Finans Yönetim Sistemi</h1>
          <p className="text-gray-500 mt-1">Hesapları ve işlemlerinizi yönetin</p>
        </div>
      </header>

      {/* Tabs */}
      <div className="bg-white border-b border-gray-200">
        <div className="max-w-7xl mx-auto px-4">
          <nav className="flex gap-8" aria-label="Tabs">
            {tabs.map((tab) => (
              <button
                key={tab.id}
                onClick={() => setActiveTab(tab.id)}
                className={`py-4 px-1 border-b-2 font-medium text-sm flex items-center gap-2 transition-colors ${
                  activeTab === tab.id
                    ? 'border-blue-500 text-blue-600'
                    : 'border-transparent text-gray-500 hover:text-gray-700 hover:border-gray-300'
                }`}
              >
                {tab.icon}
                {tab.label}
              </button>
            ))}
          </nav>
        </div>
      </div>

      {/* Content */}
      <main className="max-w-7xl mx-auto px-4 py-8">
        {activeTab === 'accounts' && <AccountsPage />}
        {activeTab === 'transactions' && <TransactionsPage />}
        {activeTab === 'potential' && <PotentialTransactionsPage />}
        {activeTab === 'categories' && <CategoriesPage />}
        {activeTab === 'customers' && <CustomersPage />}
        {activeTab === 'analytics' && <AnalyticsPage />}
      </main>
    </div>
  );
}
