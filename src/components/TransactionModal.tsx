import { useState, useEffect } from 'react';
import { X } from 'lucide-react';
import { type Transaction, type Account, type Category, type Customer } from '../db/database';

interface TransactionModalProps {
  isOpen: boolean;
  onClose: () => void;
  onSubmit: (data: Omit<Transaction, 'id' | 'createdAt' | 'updatedAt'>) => void;
  accounts: Account[];
  categories: Category[];
  customers: Customer[];
  initialData?: Transaction | null;
}

export default function TransactionModal({
  isOpen,
  onClose,
  onSubmit,
  accounts,
  categories,
  customers,
  initialData,
}: TransactionModalProps) {
  const [transactionType, setTransactionType] = useState<'income' | 'expense'>(
    'expense'
  );
  const [formData, setFormData] = useState({
    accountId: '',
    categoryId: '',
    customerId: '',
    amount: 0,
    description: '',
    date: new Date().toISOString().split('T')[0],
    merchant: '',
    currency: 'TRY',
    originalAmount: 0,
    exchangeRate: 1,
    entityType: 'personal' as 'business' | 'personal',
  });

  useEffect(() => {
    if (initialData) {
      setTransactionType(initialData.type);
      setFormData({
        accountId: initialData.accountId,
        categoryId: initialData.categoryId,
        customerId: initialData.customerId || '',
        amount: initialData.amount,
        description: initialData.description,
        date: new Date(initialData.date).toISOString().split('T')[0],
        merchant: initialData.merchant || '',
        currency: initialData.currency,
        originalAmount: initialData.originalAmount || 0,
        exchangeRate: initialData.exchangeRate || 1,
        entityType: initialData.entityType,
      });
    } else {
      setTransactionType('expense');
      setFormData({
        accountId: accounts.length > 0 ? accounts[0].id : '',
        categoryId: '',
        customerId: '',
        amount: 0,
        description: '',
        date: new Date().toISOString().split('T')[0],
        merchant: '',
        currency: 'TRY',
        originalAmount: 0,
        exchangeRate: 1,
        entityType: 'personal',
      });
    }
  }, [initialData, isOpen, accounts]);

  const filteredCategories = categories.filter((cat) => {
    // Gelir seçilirse: sadece alt kategorileri göster (parent_id != null)
    if (transactionType === 'income') {
      return cat.type === 'income' && cat.parentId != null;
    }
    // Gider seçilirse: sadece ana kategorileri göster (parent_id == null)
    return cat.type === 'expense' && !cat.parentId;
  });

  // İlk kategoriyi otomatik seç
  useEffect(() => {
    if (
      filteredCategories.length > 0 &&
      !filteredCategories.find((c) => c.id === formData.categoryId)
    ) {
      setFormData((prev) => ({
        ...prev,
        categoryId: filteredCategories[0].id,
      }));
    }
  }, [transactionType, filteredCategories]);

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (
      formData.accountId &&
      formData.categoryId &&
      formData.amount > 0
    ) {
      onSubmit({
        accountId: formData.accountId,
        categoryId: formData.categoryId,
        customerId: formData.customerId || undefined,
        type: transactionType,
        amount: formData.amount,
        description: formData.description,
        date: new Date(formData.date),
        merchant: formData.merchant || undefined,
        currency: formData.currency,
        originalAmount: formData.currency !== 'TRY' ? formData.originalAmount : undefined,
        exchangeRate: formData.currency !== 'TRY' ? formData.exchangeRate : undefined,
        entityType: formData.entityType,
      });
      onClose();
    }
  };

  if (!isOpen) return null;

  return (
    <div className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center z-50 overflow-y-auto py-4">
      <div className="bg-white rounded-lg shadow-xl max-w-2xl w-full mx-4">
        <div className="flex justify-between items-center p-6 border-b border-gray-200">
          <h2 className="text-xl font-bold text-gray-900">
            {initialData ? 'İşlemi Düzenle' : 'Yeni İşlem'}
          </h2>
          <button
            onClick={onClose}
            className="p-1 hover:bg-gray-100 rounded-lg transition-colors"
          >
            <X className="w-6 h-6" />
          </button>
        </div>

        <form onSubmit={handleSubmit} className="p-6 space-y-4 max-h-[calc(100vh-200px)] overflow-y-auto">
          {/* İşlem Tipi Toggle */}
          <div>
            <label className="block text-sm font-medium text-gray-700 mb-2">
              İşlem Tipi
            </label>
            <div className="flex gap-4">
              {['expense', 'income'].map((type) => (
                <label
                  key={type}
                  className="flex items-center gap-2 cursor-pointer"
                >
                  <input
                    type="radio"
                    name="type"
                    value={type}
                    checked={transactionType === type}
                    onChange={(e) => setTransactionType(e.target.value as 'income' | 'expense')}
                    className="w-4 h-4"
                  />
                  <span className="text-sm">
                    {type === 'income' ? '📈 Gelir' : '📉 Gider'}
                  </span>
                </label>
              ))}
            </div>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            {/* Hesap */}
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-1">
                Hesap
              </label>
              <select
                value={formData.accountId}
                onChange={(e) =>
                  setFormData({ ...formData, accountId: e.target.value })
                }
                className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-primary-500"
              >
                <option value="">Hesap Seçin</option>
                {accounts.map((acc) => (
                  <option key={acc.id} value={acc.id}>
                    {acc.name}
                  </option>
                ))}
              </select>
            </div>

            {/* Kategori */}
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-1">
                Kategori
              </label>
              <select
                value={formData.categoryId}
                onChange={(e) =>
                  setFormData({ ...formData, categoryId: e.target.value })
                }
                className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-primary-500"
              >
                <option value="">Kategori Seçin</option>
                {filteredCategories.map((cat) => (
                  <option key={cat.id} value={cat.id}>
                    {cat.name}
                  </option>
                ))}
              </select>
            </div>

            {/* Müşteri (Gelir işlemleri için) */}
            {transactionType === 'income' && (
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-1">
                  Müşteri
                </label>
                <select
                  value={formData.customerId}
                  onChange={(e) =>
                    setFormData({ ...formData, customerId: e.target.value })
                  }
                  className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-primary-500"
                >
                  <option value="">Müşteri Seçin (Opsiyonel)</option>
                  {customers.map((customer) => (
                    <option key={customer.id} value={customer.id}>
                      {customer.name}
                    </option>
                  ))}
                </select>
              </div>
            )}

            {/* Para Birimi */}
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-1">
                Para Birimi
              </label>
              <select
                value={formData.currency}
                onChange={(e) =>
                  setFormData({
                    ...formData,
                    currency: e.target.value,
                    exchangeRate: e.target.value === 'TRY' ? 1 : formData.exchangeRate,
                  })
                }
                className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-primary-500"
              >
                <option value="TRY">TRY - Türk Lirası</option>
                <option value="USD">USD - Amerikan Doları</option>
                <option value="EUR">EUR - Euro</option>
                <option value="GBP">GBP - İngiliz Sterlini</option>
              </select>
            </div>

            {/* Tutar */}
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-1">
                Tutar ({formData.currency})
              </label>
              <input
                type="number"
                step="0.01"
                value={formData.amount}
                onChange={(e) =>
                  setFormData({
                    ...formData,
                    amount: parseFloat(e.target.value) || 0,
                  })
                }
                placeholder="0.00"
                className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-primary-500"
              />
            </div>

            {/* Tarih */}
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-1">
                Tarih
              </label>
              <input
                type="date"
                value={formData.date}
                onChange={(e) =>
                  setFormData({ ...formData, date: e.target.value })
                }
                className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-primary-500"
              />
            </div>

            {/* Açıklama */}
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-1">
                Açıklama
              </label>
              <input
                type="text"
                value={formData.description}
                onChange={(e) =>
                  setFormData({ ...formData, description: e.target.value })
                }
                placeholder="İşlem açıklaması"
                className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-primary-500"
              />
            </div>

            {/* Merchant */}
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-1">
                Satıcı (Merchant)
              </label>
              <input
                type="text"
                value={formData.merchant}
                onChange={(e) =>
                  setFormData({ ...formData, merchant: e.target.value })
                }
                placeholder="Satıcı adı (opsiyonel)"
                className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-primary-500"
              />
            </div>
          </div>

          {/* USD Dışı Para Birimleri İçin */}
          {formData.currency !== 'TRY' && (
            <div className="bg-blue-50 border border-blue-200 p-4 rounded-lg space-y-4">
              <h4 className="font-semibold text-blue-900">
                Döviz Bilgileri
              </h4>
              <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-1">
                    Orijinal Tutar (USD)
                  </label>
                  <input
                    type="number"
                    step="0.01"
                    value={formData.originalAmount}
                    onChange={(e) =>
                      setFormData({
                        ...formData,
                        originalAmount: parseFloat(e.target.value) || 0,
                      })
                    }
                    placeholder="0.00"
                    className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-primary-500"
                  />
                </div>
                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-1">
                    Döviz Kuru (1 USD = ? {formData.currency})
                  </label>
                  <input
                    type="number"
                    step="0.01"
                    value={formData.exchangeRate}
                    onChange={(e) =>
                      setFormData({
                        ...formData,
                        exchangeRate: parseFloat(e.target.value) || 1,
                      })
                    }
                    className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-primary-500"
                  />
                </div>
              </div>
            </div>
          )}

          {/* Varlık Tipi Toggle */}
          <div>
            <label className="block text-sm font-medium text-gray-700 mb-2">
              Varlık Tipi
            </label>
            <div className="flex gap-4">
              {['personal', 'business'].map((type) => (
                <label
                  key={type}
                  className="flex items-center gap-2 cursor-pointer"
                >
                  <input
                    type="radio"
                    name="entityType"
                    value={type}
                    checked={formData.entityType === type}
                    onChange={(e) =>
                      setFormData({
                        ...formData,
                        entityType: e.target.value as 'business' | 'personal',
                      })
                    }
                    className="w-4 h-4"
                  />
                  <span className="text-sm">
                    {type === 'business' ? '🏢 İşletme' : '👤 Kişisel'}
                  </span>
                </label>
              ))}
            </div>
          </div>

          {/* Butonlar */}
          <div className="flex gap-3 pt-4 border-t border-gray-200">
            <button
              type="button"
              onClick={onClose}
              className="flex-1 px-4 py-2 border border-gray-300 text-gray-700 rounded-lg hover:bg-gray-50 transition-colors font-medium"
            >
              İptal
            </button>
            <button
              type="submit"
              className="flex-1 px-4 py-2 bg-primary-600 text-white rounded-lg hover:bg-primary-700 transition-colors font-medium"
            >
              {initialData ? 'Güncelle' : 'Ekle'}
            </button>
          </div>
        </form>
      </div>
    </div>
  );
}
