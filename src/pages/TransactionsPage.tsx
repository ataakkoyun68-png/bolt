import { useState, useEffect } from 'react';
import { Plus, Upload, Loader } from 'lucide-react';
import { db, initializeDatabase, type Transaction, type Account, type Category, type Customer } from '../db/database';
import TransactionModal from '../components/TransactionModal';
import TransactionList from '../components/TransactionList';
import TransactionFilters from '../components/TransactionFilters';
import CSVUploadModal from '../components/CSVUploadModal';
import { addTransaction, updateTransaction, deleteTransaction, approvePotentialTransaction } from '../utils/transactionService';

export default function TransactionsPage() {
  const [transactions, setTransactions] = useState<Transaction[]>([]);
  const [accounts, setAccounts] = useState<Account[]>([]);
  const [categories, setCategories] = useState<Category[]>([]);
  const [customers, setCustomers] = useState<Customer[]>([]);
  const [isModalOpen, setIsModalOpen] = useState(false);
  const [isCSVModalOpen, setIsCSVModalOpen] = useState(false);
  const [editingTransaction, setEditingTransaction] = useState<Transaction | null>(null);
  const [isLoading, setIsLoading] = useState(true);

  // Filtreler
  const [dateRange, setDateRange] = useState({
    from: new Date(new Date().getFullYear(), new Date().getMonth(), 1)
      .toISOString()
      .split('T')[0],
    to: new Date().toISOString().split('T')[0],
  });
  const [transactionType, setTransactionType] = useState<'all' | 'income' | 'expense'>('all');
  const [entityType, setEntityType] = useState<'all' | 'business' | 'personal'>('all');

  useEffect(() => {
    loadData();
  }, []);

  const loadData = async () => {
    setIsLoading(true);
    try {
      await initializeDatabase();
      const allTransactions = await db.transactions.toArray();
      const allAccounts = await db.accounts.toArray();
      const allCategories = await db.categories.toArray();
      const allCustomers = await db.customers.toArray();

      setTransactions(allTransactions);
      setAccounts(allAccounts);
      setCategories(allCategories);
      setCustomers(allCustomers);
    } finally {
      setIsLoading(false);
    }
  };

  const filteredTransactions = transactions.filter((tx) => {
    const txDate = new Date(tx.date);
    const fromDate = new Date(dateRange.from);
    const toDate = new Date(dateRange.to);
    toDate.setHours(23, 59, 59, 999);

    const dateMatch = txDate >= fromDate && txDate <= toDate;
    const typeMatch =
      transactionType === 'all' || tx.type === transactionType;
    const entityMatch =
      entityType === 'all' || tx.entityType === entityType;

    return dateMatch && typeMatch && entityMatch;
  });

  const handleAddTransaction = async (
    transactionData: Omit<Transaction, 'id' | 'createdAt' | 'updatedAt'>
  ) => {
    try {
      await addTransaction(transactionData);
      loadData();
      setIsModalOpen(false);
    } catch (error) {
      console.error('İşlem eklenirken hata oluştu:', error);
    }
  };

  const handleEditTransaction = async (
    transactionData: Omit<Transaction, 'id' | 'createdAt' | 'updatedAt'>
  ) => {
    if (!editingTransaction) return;

    try {
      await updateTransaction(editingTransaction.id, transactionData);
      loadData();
      setIsModalOpen(false);
      setEditingTransaction(null);
    } catch (error) {
      console.error('İşlem güncellenirken hata oluştu:', error);
    }
  };

  const handleDeleteTransaction = async (id: string) => {
    if (confirm('Bu işlemi silmek istediğinizden emin misiniz?')) {
      try {
        await deleteTransaction(id);
        loadData();
      } catch (error) {
        console.error('İşlem silinirken hata oluştu:', error);
      }
    }
  };

  // CSV'den işlem yükle
  const handleCSVUpload = async (csvTransactions: any[]) => {
    try {
      for (const csvTx of csvTransactions) {
        await addTransaction({
          accountId: csvTx.accountId,
          categoryId: csvTx.categoryId,
          customerId: undefined,
          type: csvTx.type,
          amount: csvTx.amount,
          description: csvTx.description,
          date: csvTx.date,
          merchant: csvTx.merchant,
          currency: csvTx.currency,
          originalAmount: undefined,
          exchangeRate: undefined,
          entityType: csvTx.entityType,
        });
      }

      // Verileri yeniden yükle
      await loadData();
      setIsCSVModalOpen(false);
    } catch (error) {
      console.error('CSV yükleme sırasında hata:', error);
      throw error;
    }
  };

  // Accounts, Categories ve Customers'i Map'e dönüştür
  const accountsMap = new Map(accounts.map((acc) => [acc.id, acc]));
  const categoriesMap = new Map(categories.map((cat) => [cat.id, cat]));
  const customersMap = new Map(customers.map((cust) => [cust.id, cust]));

  if (isLoading) {
    return (
      <div className="flex items-center justify-center h-96">
        <div className="text-center">
          <Loader className="w-12 h-12 text-primary-600 animate-spin mx-auto mb-4" />
          <p className="text-gray-600 font-medium">Yükleniyor...</p>
        </div>
      </div>
    );
  }

  return (
    <div>
      <div className="flex justify-between items-center mb-6">
        <div>
          <h2 className="text-3xl font-bold text-gray-900">İşlemler</h2>
          <p className="text-gray-500 text-sm mt-1">Tüm finansal işlemlerinizi yönetin</p>
        </div>
        <div className="flex gap-2">
          <button
            onClick={() => setIsCSVModalOpen(true)}
            className="flex items-center gap-2 bg-gray-600 hover:bg-gray-700 text-white px-4 py-2 rounded-lg transition-colors shadow-sm hover:shadow-md"
          >
            <Upload className="w-5 h-5" />
            CSV Yükle
          </button>
          <button
            onClick={() => {
              setEditingTransaction(null);
              setIsModalOpen(true);
            }}
            className="flex items-center gap-2 bg-blue-600 hover:bg-blue-700 text-white px-4 py-2 rounded-lg transition-colors shadow-sm hover:shadow-md"
          >
            <Plus className="w-5 h-5" />
            Yeni İşlem
          </button>
        </div>
      </div>

      {/* Filtreler */}
      <div className="mb-6">
        <TransactionFilters
          dateRange={dateRange}
          onDateRangeChange={setDateRange}
          transactionType={transactionType}
          onTransactionTypeChange={setTransactionType}
          entityType={entityType}
          onEntityTypeChange={setEntityType}
        />
      </div>

      {/* İşlem Özeti */}
      <div className="grid grid-cols-1 md:grid-cols-3 gap-4 mb-6">
        {/* Toplam Gelir */}
        <div className="bg-white p-6 rounded-lg border border-gray-200 shadow-sm hover:shadow-md transition-shadow">
          <p className="text-gray-600 text-sm font-medium mb-2">💰 Toplam Gelir</p>
          <p className="text-3xl font-bold text-green-600">
            +
            {filteredTransactions
              .filter((tx) => tx.type === 'income')
              .reduce((sum, tx) => sum + tx.amount, 0)
              .toLocaleString('en-US', {
                minimumFractionDigits: 2,
                maximumFractionDigits: 2,
              })}
          </p>
        </div>

        {/* Toplam Gider */}
        <div className="bg-white p-6 rounded-lg border border-gray-200 shadow-sm hover:shadow-md transition-shadow">
          <p className="text-gray-600 text-sm font-medium mb-2">💸 Toplam Gider</p>
          <p className="text-3xl font-bold text-red-600">
            -
            {filteredTransactions
              .filter((tx) => tx.type === 'expense')
              .reduce((sum, tx) => sum + tx.amount, 0)
              .toLocaleString('en-US', {
                minimumFractionDigits: 2,
                maximumFractionDigits: 2,
              })}
          </p>
        </div>

        {/* Net */}
        <div className="bg-white p-6 rounded-lg border border-gray-200 shadow-sm hover:shadow-md transition-shadow">
          <p className="text-gray-600 text-sm font-medium mb-2">📊 Net Değişim</p>
          <p
            className={`text-3xl font-bold ${
              filteredTransactions.reduce(
                (sum, tx) =>
                  sum +
                  (tx.type === 'income' ? tx.amount : -tx.amount),
                0
              ) >= 0
                ? 'text-green-600'
                : 'text-red-600'
            }`}
          >
            {filteredTransactions
              .reduce(
                (sum, tx) =>
                  sum +
                  (tx.type === 'income' ? tx.amount : -tx.amount),
                0
              )
              .toLocaleString('en-US', {
                minimumFractionDigits: 2,
                maximumFractionDigits: 2,
              })}
          </p>
        </div>
      </div>

      {/* İşlem Listesi */}
      <TransactionList
        transactions={filteredTransactions.sort(
          (a, b) => new Date(b.date).getTime() - new Date(a.date).getTime()
        )}
        accounts={accountsMap}
        categories={categoriesMap}
        customers={customersMap}
        onEdit={(tx) => {
          setEditingTransaction(tx);
          setIsModalOpen(true);
        }}
        onDelete={handleDeleteTransaction}
      />

      {/* Modal */}
      <TransactionModal
        isOpen={isModalOpen}
        onClose={() => {
          setIsModalOpen(false);
          setEditingTransaction(null);
        }}
        onSubmit={
          editingTransaction
            ? handleEditTransaction
            : handleAddTransaction
        }
        accounts={accounts}
        categories={categories}
        customers={customers}
        initialData={editingTransaction}
      />

      {/* CSV Upload Modal */}
      <CSVUploadModal
        isOpen={isCSVModalOpen}
        onClose={() => setIsCSVModalOpen(false)}
        onUpload={handleCSVUpload}
        accounts={accounts}
        categories={categories}
      />
    </div>
  );
}
