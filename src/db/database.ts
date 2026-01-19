import Dexie, { type Table } from 'dexie';
import { v4 as uuidv4 } from 'uuid';

export interface Account {
  id: string;
  name: string;
  type: 'bank' | 'credit_card' | 'cash' | 'savings';
  balance: number;
  currency: string;
  color: string;
  icon: string;
  createdAt: Date;
  updatedAt: Date;
}

export interface Category {
  id: string;
  name: string;
  type: 'income' | 'expense';
  color: string;
  parentId?: string;
  createdAt: Date;
  updatedAt: Date;
}

export interface Transaction {
  id: string;
  accountId: string;
  categoryId: string;
  customerId?: string;
  type: 'income' | 'expense';
  amount: number;
  description: string;
  date: Date;
  merchant?: string;
  currency: string;
  originalAmount?: number;
  exchangeRate?: number;
  entityType: 'business' | 'personal';
  createdAt: Date;
  updatedAt: Date;
}

export interface Customer {
  id: string;
  name: string;
  email?: string;
  phone?: string;
  company?: string;
  notes?: string;
  createdAt: Date;
  updatedAt: Date;
}

export interface PotentialTransaction extends Omit<Transaction, 'id' | 'createdAt' | 'updatedAt'> {
  id: string;
  status: 'pending' | 'approved' | 'rejected';
  createdAt: Date;
  updatedAt: Date;
}

export class FinanceDB extends Dexie {
  accounts!: Table<Account>;
  categories!: Table<Category>;
  transactions!: Table<Transaction>;
  customers!: Table<Customer>;
  potentialTransactions!: Table<PotentialTransaction>;

  constructor() {
    super('FinanceDB');
    this.version(5).stores({
      accounts: 'id, createdAt',
      categories: 'id, type, parentId',
      transactions: 'id, accountId, categoryId, customerId, date, entityType',
      customers: 'id, createdAt',
      potentialTransactions: 'id, status, createdAt',
    });
  }
}

export const db = new FinanceDB();

// Başlangıç verilerini ekle
export const initializeDatabase = async () => {
  const accountCount = await db.accounts.count();
  
  if (accountCount === 0) {
    // Örnek hesapları ekle
    const defaultAccounts: Account[] = [
      {
        id: uuidv4(),
        name: 'Ana Banka Hesabı',
        type: 'bank',
        balance: 25000,
        currency: 'TRY',
        color: '#0284c7',
        icon: 'Building2',
        createdAt: new Date(),
        updatedAt: new Date(),
      },
      {
        id: uuidv4(),
        name: 'Kredi Kartı',
        type: 'credit_card',
        balance: -3500,
        currency: 'TRY',
        color: '#dc2626',
        icon: 'CreditCard',
        createdAt: new Date(),
        updatedAt: new Date(),
      },
      {
        id: uuidv4(),
        name: 'Nakit',
        type: 'cash',
        balance: 2000,
        currency: 'TRY',
        color: '#16a34a',
        icon: 'Wallet',
        createdAt: new Date(),
        updatedAt: new Date(),
      },
    ];

    await db.accounts.bulkAdd(defaultAccounts);

    // Örnek kategorileri ekle
    const businessIncomeId = uuidv4();
    
    const defaultCategories: Category[] = [
      // GELIR KATEGORİLERİ - Ana kategori
      {
        id: businessIncomeId,
        name: 'Business Income',
        type: 'income',
        color: '#059669',
        createdAt: new Date(),
        updatedAt: new Date(),
      },
      // GELIR KATEGORİLERİ - Alt kategoriler
      {
        id: uuidv4(),
        name: 'Freelance Projects',
        type: 'income',
        color: '#10b981',
        parentId: businessIncomeId,
        createdAt: new Date(),
        updatedAt: new Date(),
      },
      {
        id: uuidv4(),
        name: 'Consulting',
        type: 'income',
        color: '#10b981',
        parentId: businessIncomeId,
        createdAt: new Date(),
        updatedAt: new Date(),
      },
      {
        id: uuidv4(),
        name: 'Product Sales',
        type: 'income',
        color: '#10b981',
        parentId: businessIncomeId,
        createdAt: new Date(),
        updatedAt: new Date(),
      },
      // GİDER KATEGORİLERİ - Düz yapıda
      {
        id: uuidv4(),
        name: 'Marketing & Advertising',
        type: 'expense',
        color: '#dc2626',
        createdAt: new Date(),
        updatedAt: new Date(),
      },
      {
        id: uuidv4(),
        name: 'Software & Tools',
        type: 'expense',
        color: '#f87171',
        createdAt: new Date(),
        updatedAt: new Date(),
      },
      {
        id: uuidv4(),
        name: 'Office Supplies',
        type: 'expense',
        color: '#fca5a5',
        createdAt: new Date(),
        updatedAt: new Date(),
      },
      {
        id: uuidv4(),
        name: 'Professional Services',
        type: 'expense',
        color: '#fee2e2',
        createdAt: new Date(),
        updatedAt: new Date(),
      },
      {
        id: uuidv4(),
        name: 'Payment Processing Fees',
        type: 'expense',
        color: '#dc2626',
        createdAt: new Date(),
        updatedAt: new Date(),
      },
      {
        id: uuidv4(),
        name: 'Contractor & Service Fees',
        type: 'expense',
        color: '#f87171',
        createdAt: new Date(),
        updatedAt: new Date(),
      },
      {
        id: uuidv4(),
        name: 'Travel & Transportation',
        type: 'expense',
        color: '#fca5a5',
        createdAt: new Date(),
        updatedAt: new Date(),
      },
      {
        id: uuidv4(),
        name: 'Meals & Entertainment',
        type: 'expense',
        color: '#fee2e2',
        createdAt: new Date(),
        updatedAt: new Date(),
      },
      {
        id: uuidv4(),
        name: 'Utilities',
        type: 'expense',
        color: '#dc2626',
        createdAt: new Date(),
        updatedAt: new Date(),
      },
      {
        id: uuidv4(),
        name: 'Other Business Expenses',
        type: 'expense',
        color: '#f87171',
        createdAt: new Date(),
        updatedAt: new Date(),
      },
    ];

    await db.categories.bulkAdd(defaultCategories);
  }
};
