import { type Transaction, type Account, type Category, type Customer } from '../db/database';
import { ArrowUpRight, ArrowDownLeft, Edit2, Trash2, DollarSign, Calendar } from 'lucide-react';
import { formatCurrency, formatDateTR, truncateText } from '../utils/formatters';

interface TransactionListProps {
  transactions: Transaction[];
  accounts: Map<string, Account>;
  categories: Map<string, Category>;
  customers: Map<string, Customer>;
  onEdit: (transaction: Transaction) => void;
  onDelete: (id: string) => void;
}

export default function TransactionList({
  transactions,
  accounts,
  categories,
  customers,
  onEdit,
  onDelete,
}: TransactionListProps) {

  if (transactions.length === 0) {
    return (
      <div className="bg-white rounded-lg border border-gray-200 p-12 text-center">
        <DollarSign className="w-12 h-12 text-gray-300 mx-auto mb-4" />
        <p className="text-gray-500 font-medium mb-2">Henüz işlem kaydı yok</p>
        <p className="text-gray-400 text-sm">İlk işleminizi ekleyerek başlayın</p>
      </div>
    );
  }

  return (
    <div className="bg-white rounded-lg border border-gray-200 shadow-sm overflow-hidden">
      <div className="overflow-x-auto">
        <table className="w-full">
          <thead className="bg-gradient-to-r from-gray-50 to-gray-100 border-b border-gray-200">
            <tr>
              <th className="px-6 py-3 text-left text-xs font-semibold text-gray-700 uppercase tracking-wider">
                <div className="flex items-center gap-2">
                  <Calendar className="w-4 h-4" />
                  Tarih
                </div>
              </th>
              <th className="px-6 py-3 text-left text-xs font-semibold text-gray-700 uppercase tracking-wider">
                Kategori
              </th>
              <th className="px-6 py-3 text-left text-xs font-semibold text-gray-700 uppercase tracking-wider">
                Hesap
              </th>
              <th className="px-6 py-3 text-left text-xs font-semibold text-gray-700 uppercase tracking-wider">
                Açıklama
              </th>
              <th className="px-6 py-3 text-right text-xs font-semibold text-gray-700 uppercase tracking-wider">
                <div className="flex items-center justify-end gap-2">
                  <DollarSign className="w-4 h-4" />
                  Tutar
                </div>
              </th>
              <th className="px-6 py-3 text-left text-xs font-semibold text-gray-700 uppercase tracking-wider">
                Tip
              </th>
              <th className="px-6 py-3 text-center text-xs font-semibold text-gray-700 uppercase tracking-wider">
                İşlemler
              </th>
            </tr>
          </thead>
          <tbody className="divide-y divide-gray-100">
            {transactions.map((transaction) => {
              const account = accounts.get(transaction.accountId);
              const category = categories.get(transaction.categoryId);
              const isIncome = transaction.type === 'income';

              return (
                <tr 
                  key={transaction.id} 
                  className="hover:bg-blue-50 transition-colors duration-150 border-l-4 border-transparent hover:border-blue-400"
                >
                  <td className="px-6 py-4 text-sm font-medium text-gray-900 whitespace-nowrap">
                    {formatDateTR(transaction.date)}
                  </td>
                  <td className="px-6 py-4 text-sm">
                    <span
                      className="inline-block px-3 py-1 rounded-full text-white text-xs font-semibold shadow-sm"
                      style={{
                        backgroundColor: category?.color || '#9ca3af',
                      }}
                    >
                      {category?.name || 'Bilinmeyen'}
                    </span>
                  </td>
                  <td className="px-6 py-4 text-sm font-medium text-gray-900">
                    {account?.name || 'Bilinmeyen'}
                  </td>
                  <td className="px-6 py-4 text-sm text-gray-600 max-w-xs">
                    <div className="truncate">{transaction.description}</div>
                    {transaction.merchant && (
                      <div className="text-xs text-gray-500 mt-1">
                        🏪 {truncateText(transaction.merchant, 25)}
                      </div>
                    )}
                    {transaction.customerId && (
                      <div className="text-xs text-blue-600 mt-1 font-medium">
                        👤 {customers.get(transaction.customerId)?.name || 'Bilinmeyen'}
                      </div>
                    )}
                  </td>
                  <td className="px-6 py-4 text-sm font-bold text-right">
                    <div className="flex items-center justify-end gap-2">
                      {isIncome ? (
                        <ArrowDownLeft className="w-4 h-4 text-green-600" />
                      ) : (
                        <ArrowUpRight className="w-4 h-4 text-red-600" />
                      )}
                      <span
                        className={
                          isIncome ? 'text-green-600' : 'text-red-600'
                        }
                      >
                        {isIncome ? '+' : '-'}
                        {formatCurrency(transaction.amount, transaction.currency)}
                      </span>
                    </div>
                    {transaction.originalAmount && transaction.originalAmount !== transaction.amount && (
                      <div className="text-xs text-gray-500 mt-1">
                        {formatCurrency(transaction.originalAmount, 'USD')} @ {transaction.exchangeRate?.toFixed(4)}
                      </div>
                    )}
                  </td>
                  <td className="px-6 py-4 text-sm">
                    <span className="inline-flex items-center gap-1 px-2 py-1 rounded-full text-xs font-semibold bg-blue-100 text-blue-700">
                      {transaction.entityType === 'business'
                        ? '🏢'
                        : '👤'}
                      {transaction.entityType === 'business' ? 'İşletme' : 'Kişisel'}
                    </span>
                  </td>
                  <td className="px-6 py-4 text-center">
                    <div className="flex justify-center gap-1">
                      <button
                        onClick={() => onEdit(transaction)}
                        className="p-2 hover:bg-blue-100 rounded-lg transition-colors duration-150 text-gray-600 hover:text-blue-700"
                        title="Düzenle"
                      >
                        <Edit2 className="w-4 h-4" />
                      </button>
                      <button
                        onClick={() => onDelete(transaction.id)}
                        className="p-2 hover:bg-red-100 rounded-lg transition-colors duration-150 text-gray-600 hover:text-red-700"
                        title="Sil"
                      >
                        <Trash2 className="w-4 h-4" />
                      </button>
                    </div>
                  </td>
                </tr>
              );
            })}
          </tbody>
        </table>
      </div>
    </div>
  );
}
