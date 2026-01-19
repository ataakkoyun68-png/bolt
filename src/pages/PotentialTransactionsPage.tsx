import { useState, useEffect } from 'react';
import { Plus, CheckCircle2, XCircle, Clock, Loader } from 'lucide-react';
import { db, initializeDatabase, type PotentialTransaction, type Account, type Category } from '../db/database';
import PotentialTransactionModal from '../components/PotentialTransactionModal';
import { approvePotentialTransaction, rejectPotentialTransaction } from '../utils/transactionService';
import LoadingSpinner from '../components/LoadingSpinner';
import EmptyState from '../components/EmptyState';

export default function PotentialTransactionsPage() {
  const [potentialTransactions, setPotentialTransactions] = useState<PotentialTransaction[]>([]);
  const [accounts, setAccounts] = useState<Account[]>([]);
  const [categories, setCategories] = useState<Category[]>([]);
  const [isModalOpen, setIsModalOpen] = useState(false);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    loadData();
  }, []);

  const loadData = async () => {
    setLoading(true);
    try {
      await initializeDatabase();
      const allTransactions = await db.potentialTransactions
        .where('status')
        .equals('pending')
        .toArray();
      const allAccounts = await db.accounts.toArray();
      const allCategories = await db.categories.toArray();

      setPotentialTransactions(allTransactions);
      setAccounts(allAccounts);
      setCategories(allCategories);
    } finally {
      setLoading(false);
    }
  };

  // Yeni potansiyel işlem ekle
  const handleAddPotentialTransaction = async (txData: any) => {
    try {
      const now = new Date();
      await db.potentialTransactions.add({
        ...txData,
        id: crypto.randomUUID(),
        status: 'pending',
        createdAt: now,
        updatedAt: now,
      });
      await loadData();
      setIsModalOpen(false);
    } catch (error) {
      console.error('Potansiyel işlem eklenirken hata:', error);
    }
  };

  // İşlemi onayla
  const handleApprove = async (potentialTx: PotentialTransaction) => {
    try {
      await approvePotentialTransaction(potentialTx);
      await loadData();
    } catch (error) {
      console.error('İşlem onaylanırken hata:', error);
    }
  };

  // İşlemi reddet
  const handleReject = async (potentialTxId: string) => {
    if (!window.confirm('Bu işlemi reddetmek istediğinizden emin misiniz?')) return;

    try {
      await rejectPotentialTransaction(potentialTxId);
      await loadData();
    } catch (error) {
      console.error('İşlem reddedilirken hata:', error);
    }
  };

  if (loading) {
    return <LoadingSpinner />;
  }

  const accountsMap = new Map(accounts.map(a => [a.id, a]));
  const categoriesMap = new Map(categories.map(c => [c.id, c]));

  return (
    <div>
      {/* Header */}
      <div className="flex justify-between items-center mb-6">
        <div>
          <h2 className="text-3xl font-bold text-gray-900">Potansiyel İşlemler</h2>
          <p className="text-sm text-gray-600 mt-1">
            {potentialTransactions.length} onay bekleyen işlem
          </p>
        </div>
        <button
          onClick={() => setIsModalOpen(true)}
          className="bg-blue-600 hover:bg-blue-700 text-white px-4 py-2 rounded-lg flex items-center gap-2 transition-colors shadow-sm hover:shadow-md"
        >
          <Plus className="w-5 h-5" />
          Yeni Potansiyel İşlem
        </button>
      </div>

      {/* İşlem Listesi */}
      {potentialTransactions.length === 0 ? (
        <EmptyState
          icon={Clock}
          title="Onay bekleyen işlem yok"
          description="Tüm potansiyel işlemler onaylanmış veya reddedilmiş durumda"
          actionLabel="Yeni İşlem Ekle"
          onAction={() => setIsModalOpen(true)}
        />
      ) : (
        <div className="space-y-4">
          {potentialTransactions.map(tx => {
            const account = accountsMap.get(tx.accountId);
            const category = categoriesMap.get(tx.categoryId);
            const isIncome = tx.type === 'income';

            return (
              <div
                key={tx.id}
                className="bg-white rounded-lg border border-gray-200 p-4 shadow-sm hover:shadow-md transition-shadow hover:border-blue-300"
              >
                <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-4 items-start">
                  {/* Sol taraf - Temel bilgiler */}
                  <div className="lg:col-span-2">
                    <div className="space-y-2">
                      <div className="flex items-center gap-2">
                        <span
                          className={`px-2 py-1 rounded text-xs font-semibold text-white ${
                            isIncome ? 'bg-green-600' : 'bg-red-600'
                          }`}
                        >
                          {isIncome ? '📈 Gelir' : '📉 Gider'}
                        </span>
                        <span className="text-sm text-gray-600">
                          {new Date(tx.date).toLocaleDateString('tr-TR')}
                        </span>
                      </div>

                      <p className="font-semibold text-gray-900">{tx.description || 'İşlem'}</p>

                      <div className="flex items-center gap-2 text-sm">
                        <span className="text-gray-600">Kategori:</span>
                        <span className="font-medium text-gray-900">{category?.name}</span>
                      </div>

                      <div className="flex items-center gap-2 text-sm">
                        <span className="text-gray-600">Hesap:</span>
                        <span className="font-medium text-gray-900">{account?.name}</span>
                      </div>

                      {tx.merchant && (
                        <div className="flex items-center gap-2 text-sm">
                          <span className="text-gray-600">Satıcı:</span>
                          <span className="font-medium text-gray-900">{tx.merchant}</span>
                        </div>
                      )}

                      <div className="flex items-center gap-2 text-sm pt-1">
                        <span
                          className={`px-2 py-0.5 rounded text-xs font-medium ${
                            tx.entityType === 'business'
                              ? 'bg-blue-100 text-blue-700'
                              : 'bg-purple-100 text-purple-700'
                          }`}
                        >
                          {tx.entityType === 'business' ? '🏢 İşletme' : '👤 Kişisel'}
                        </span>
                      </div>
                    </div>
                  </div>

                  {/* Orta taraf - Tutar */}
                  <div className="bg-gray-50 rounded-lg p-4">
                    <p className="text-xs text-gray-600 mb-1">Tutar</p>
                    <p
                      className={`text-2xl font-bold ${
                        isIncome ? 'text-green-600' : 'text-red-600'
                      }`}
                    >
                      {isIncome ? '+' : '-'}
                      {tx.amount.toLocaleString('tr-TR', {
                        minimumFractionDigits: 2,
                        maximumFractionDigits: 2,
                      })} ₺
                    </p>
                    {tx.currency !== 'TRY' && (
                      <p className="text-xs text-gray-500 mt-2">
                        {tx.currency} | Kur: {tx.exchangeRate}
                      </p>
                    )}
                  </div>

                  {/* Sağ taraf - Butonlar */}
                  <div className="flex gap-2">
                    <button
                      onClick={() => handleApprove(tx)}
                      className="flex-1 bg-green-600 hover:bg-green-700 text-white px-3 py-2 rounded-lg flex items-center justify-center gap-2 transition-colors text-sm"
                    >
                      <CheckCircle2 className="w-4 h-4" />
                      Onayla
                    </button>
                    <button
                      onClick={() => handleReject(tx.id)}
                      className="flex-1 bg-red-600 hover:bg-red-700 text-white px-3 py-2 rounded-lg flex items-center justify-center gap-2 transition-colors text-sm"
                    >
                      <XCircle className="w-4 h-4" />
                      Reddet
                    </button>
                  </div>
                </div>
              </div>
            );
          })}
        </div>
      )}

      {/* Modal */}
      {isModalOpen && (
        <PotentialTransactionModal
          isOpen={isModalOpen}
          onClose={() => setIsModalOpen(false)}
          onSubmit={handleAddPotentialTransaction}
          accounts={accounts}
          categories={categories}
        />
      )}
    </div>
  );
}
