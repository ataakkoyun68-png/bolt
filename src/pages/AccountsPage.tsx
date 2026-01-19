import { useState, useEffect } from 'react';
import { Plus, Edit2, Trash2, Wallet, Loader } from 'lucide-react';
import { db, initializeDatabase, type Account } from '../db/database';
import AccountModal from '../components/AccountModal';
import AccountCard from '../components/AccountCard';
import LoadingSpinner from '../components/LoadingSpinner';
import EmptyState from '../components/EmptyState';

export default function AccountsPage() {
  const [accounts, setAccounts] = useState<Account[]>([]);
  const [isModalOpen, setIsModalOpen] = useState(false);
  const [editingAccount, setEditingAccount] = useState<Account | null>(null);
  const [isLoading, setIsLoading] = useState(true);

  useEffect(() => {
    loadAccounts();
  }, []);

  const loadAccounts = async () => {
    setIsLoading(true);
    try {
      await initializeDatabase();
      const allAccounts = await db.accounts.toArray();
      setAccounts(allAccounts);
    } finally {
      setIsLoading(false);
    }
  };

  const handleAddAccount = async (accountData: Omit<Account, 'id' | 'createdAt' | 'updatedAt'>) => {
    try {
      const newAccount: Account = {
        ...accountData,
        id: crypto.randomUUID(),
        createdAt: new Date(),
        updatedAt: new Date(),
      };
      await db.accounts.add(newAccount);
      loadAccounts();
      setIsModalOpen(false);
    } catch (error) {
      console.error('Hesap eklenirken hata oluştu:', error);
    }
  };

  const handleEditAccount = async (accountData: Omit<Account, 'id' | 'createdAt' | 'updatedAt'>) => {
    if (!editingAccount) return;
    try {
      const updatedAccount: Account = {
        ...editingAccount,
        ...accountData,
        updatedAt: new Date(),
      };
      await db.accounts.put(updatedAccount);
      loadAccounts();
      setIsModalOpen(false);
      setEditingAccount(null);
    } catch (error) {
      console.error('Hesap güncellenirken hata oluştu:', error);
    }
  };

  const handleDeleteAccount = async (id: string) => {
    if (confirm('Bu hesabı silmek istediğinizden emin misiniz?')) {
      try {
        await db.accounts.delete(id);
        loadAccounts();
      } catch (error) {
        console.error('Hesap silinirken hata oluştu:', error);
      }
    }
  };

  return (
    <div>
      <div className="flex justify-between items-center mb-6">
        <div>
          <h2 className="text-3xl font-bold text-gray-900">Hesaplarım</h2>
          <p className="text-gray-500 text-sm mt-1">Tüm banka ve ödeme hesaplarınız</p>
        </div>
        <button
          onClick={() => {
            setEditingAccount(null);
            setIsModalOpen(true);
          }}
          className="flex items-center gap-2 bg-blue-600 hover:bg-blue-700 text-white px-4 py-2 rounded-lg transition-colors shadow-sm hover:shadow-md"
        >
          <Plus className="w-5 h-5" />
          Yeni Hesap
        </button>
      </div>

      {isLoading ? (
        <LoadingSpinner />
      ) : accounts.length === 0 ? (
        <EmptyState
          icon={Wallet}
          title="Henüz hesap eklenmedi"
          description="Banka hesaplarınızı veya ödeme yöntemlerinizi ekleyerek başlayın"
          actionLabel="İlk Hesabı Ekle"
          onAction={() => {
            setEditingAccount(null);
            setIsModalOpen(true);
          }}
        />
      ) : (
        /* Hesaplar Grid */
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
          {accounts.map((account) => (
            <div key={account.id} className="relative">
              <AccountCard account={account} />
              <div className="absolute top-4 right-4 flex gap-1 opacity-0 group-hover:opacity-100 transition-opacity duration-200">
                <button
                  onClick={() => {
                    setEditingAccount(account);
                    setIsModalOpen(true);
                  }}
                  className="p-2 hover:bg-blue-100 rounded-lg transition-colors text-gray-600 hover:text-blue-700"
                  title="Düzenle"
                >
                  <Edit2 className="w-5 h-5" />
                </button>
                <button
                  onClick={() => handleDeleteAccount(account.id)}
                  className="p-2 hover:bg-red-100 rounded-lg transition-colors text-gray-600 hover:text-red-700"
                  title="Sil"
                >
                  <Trash2 className="w-5 h-5" />
                </button>
              </div>
            </div>
          ))}
        </div>
      )}

      {/* Modal */}
      <AccountModal
        isOpen={isModalOpen}
        onClose={() => {
          setIsModalOpen(false);
          setEditingAccount(null);
        }}
        onSubmit={editingAccount ? handleEditAccount : handleAddAccount}
        initialData={editingAccount}
      />
    </div>
  );
}
