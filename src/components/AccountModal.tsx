import { useState, useEffect } from 'react';
import { X } from 'lucide-react';
import { type Account } from '../db/database';
import * as LucideIcons from 'lucide-react';

interface AccountModalProps {
  isOpen: boolean;
  onClose: () => void;
  onSubmit: (data: Omit<Account, 'id' | 'createdAt' | 'updatedAt'>) => void;
  initialData?: Account | null;
}

export default function AccountModal({
  isOpen,
  onClose,
  onSubmit,
  initialData,
}: AccountModalProps) {
  const [formData, setFormData] = useState<{
    name: string;
    type: 'bank' | 'credit_card' | 'cash' | 'savings';
    balance: number;
    currency: string;
    color: string;
    icon: string;
  }>({
    name: '',
    type: 'bank',
    balance: 0,
    currency: 'TRY',
    color: '#0284c7',
    icon: 'Wallet',
  });

  const accountTypes = [
    { value: 'bank', label: 'Banka Hesabı' },
    { value: 'credit_card', label: 'Kredi Kartı' },
    { value: 'cash', label: 'Nakit' },
    { value: 'savings', label: 'Tasarruf Hesabı' },
  ];

  const colors = [
    '#0284c7', // Blue
    '#dc2626', // Red
    '#16a34a', // Green
    '#f59e0b', // Amber
    '#8b5cf6', // Purple
    '#06b6d4', // Cyan
  ];

  const icons = [
    'Wallet',
    'Building2',
    'CreditCard',
    'PiggyBank',
    'DollarSign',
    'Coins',
  ];

  useEffect(() => {
    if (initialData) {
      setFormData({
        name: initialData.name,
        type: initialData.type,
        balance: initialData.balance,
        currency: initialData.currency,
        color: initialData.color,
        icon: initialData.icon,
      });
    } else {
      setFormData({
        name: '',
        type: 'bank',
        balance: 0,
        currency: 'TRY',
        color: '#0284c7',
        icon: 'Wallet',
      });
    }
  }, [initialData, isOpen]);

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (formData.name.trim()) {
      onSubmit(formData);
      setFormData({
        name: '',
        type: 'bank',
        balance: 0,
        currency: 'TRY',
        color: '#0284c7',
        icon: 'Wallet',
      });
    }
  };

  if (!isOpen) return null;

  return (
    <div className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center z-50">
      <div className="bg-white rounded-lg shadow-xl max-w-md w-full mx-4">
        <div className="flex justify-between items-center p-6 border-b border-gray-200">
          <h2 className="text-xl font-bold text-gray-900">
            {initialData ? 'Hesabı Düzenle' : 'Yeni Hesap'}
          </h2>
          <button
            onClick={onClose}
            className="p-1 hover:bg-gray-100 rounded-lg transition-colors"
          >
            <X className="w-6 h-6" />
          </button>
        </div>

        <form onSubmit={handleSubmit} className="p-6 space-y-4">
          {/* Hesap Adı */}
          <div>
            <label className="block text-sm font-medium text-gray-700 mb-1">
              Hesap Adı
            </label>
            <input
              type="text"
              value={formData.name}
              onChange={(e) =>
                setFormData({ ...formData, name: e.target.value })
              }
              placeholder="örn: Ana Banka Hesabı"
              className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-primary-500"
            />
          </div>

          {/* Hesap Tipi */}
          <div>
            <label className="block text-sm font-medium text-gray-700 mb-1">
              Hesap Tipi
            </label>
            <select
              value={formData.type}
              onChange={(e) =>
                setFormData({
                  ...formData,
                  type: e.target.value as 'bank' | 'credit_card' | 'cash' | 'savings',
                })
              }
              className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-primary-500"
            >
              {accountTypes.map((type) => (
                <option key={type.value} value={type.value}>
                  {type.label}
                </option>
              ))}
            </select>
          </div>

          {/* Bakiye */}
          <div>
            <label className="block text-sm font-medium text-gray-700 mb-1">
              Bakiye
            </label>
            <input
              type="number"
              step="0.01"
              value={formData.balance}
              onChange={(e) =>
                setFormData({ ...formData, balance: parseFloat(e.target.value) })
              }
              placeholder="0.00"
              className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-primary-500"
            />
          </div>

          {/* Para Birimi */}
          <div>
            <label className="block text-sm font-medium text-gray-700 mb-1">
              Para Birimi
            </label>
            <input
              type="text"
              value={formData.currency}
              onChange={(e) =>
                setFormData({ ...formData, currency: e.target.value })
              }
              placeholder="TRY"
              maxLength={3}
              className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-primary-500"
            />
          </div>

          {/* Renk */}
          <div>
            <label className="block text-sm font-medium text-gray-700 mb-2">
              Renk
            </label>
            <div className="flex gap-2">
              {colors.map((color) => (
                <button
                  key={color}
                  type="button"
                  onClick={() => setFormData({ ...formData, color })}
                  className={`w-8 h-8 rounded-lg transition-transform ${
                    formData.color === color ? 'ring-2 ring-offset-2 ring-gray-400 scale-110' : ''
                  }`}
                  style={{ backgroundColor: color }}
                />
              ))}
            </div>
          </div>

          {/* İkon */}
          <div>
            <label className="block text-sm font-medium text-gray-700 mb-2">
              İkon
            </label>
            <div className="grid grid-cols-6 gap-2">
              {icons.map((iconName) => {
                const IconComponent = (LucideIcons as any)[iconName] || LucideIcons.Wallet;
                return (
                  <button
                    key={iconName}
                    type="button"
                    onClick={() => setFormData({ ...formData, icon: iconName })}
                    className={`p-2 rounded-lg border-2 transition-colors ${
                      formData.icon === iconName
                        ? 'border-primary-500 bg-primary-50'
                        : 'border-gray-200 hover:border-gray-300'
                    }`}
                  >
                    <IconComponent className="w-5 h-5 mx-auto text-gray-600" />
                  </button>
                );
              })}
            </div>
          </div>

          {/* Butonlar */}
          <div className="flex gap-3 pt-4">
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
              {initialData ? 'Kaydet' : 'Ekle'}
            </button>
          </div>
        </form>
      </div>
    </div>
  );
}
