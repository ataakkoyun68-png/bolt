import { db, type Transaction, type Account, type PotentialTransaction } from '../db/database';

/**
 * Hesap bakiyesi güncelleme servisi
 * Transaction ekleme/güncelleme/silme sırasında bakiye otomatik güncellenir
 */

// Bakiye değişimini hesapla
function calculateBalanceChange(
  type: 'income' | 'expense',
  amount: number,
  isAdd: boolean
): number {
  if (type === 'income') {
    return isAdd ? amount : -amount;
  } else {
    return isAdd ? -amount : amount;
  }
}

// Hesap bakiyesini güncelle
async function updateAccountBalance(
  accountId: string,
  change: number
): Promise<void> {
  const account = await db.accounts.get(accountId);
  if (account) {
    await db.accounts.update(accountId, {
      balance: account.balance + change,
      updatedAt: new Date(),
    });
  }
}

/**
 * Yeni transaction ekle ve hesap bakiyesini güncelle
 */
export async function addTransaction(
  transactionData: Omit<Transaction, 'id' | 'createdAt' | 'updatedAt'>
): Promise<string> {
  const now = new Date();
  const id = crypto.randomUUID();

  // Transaction'ı ekle
  await db.transactions.add({
    ...transactionData,
    id,
    createdAt: now,
    updatedAt: now,
  });

  // Bakiyeyi güncelle
  const balanceChange = calculateBalanceChange(transactionData.type, transactionData.amount, true);
  await updateAccountBalance(transactionData.accountId, balanceChange);

  return id;
}

/**
 * Transaction güncelle ve hesap bakiyesini otomatik düzelt
 */
export async function updateTransaction(
  id: string,
  updates: Partial<Omit<Transaction, 'id' | 'createdAt' | 'updatedAt'>>
): Promise<void> {
  const oldTransaction = await db.transactions.get(id);
  if (!oldTransaction) {
    throw new Error('İşlem bulunamadı');
  }

  // Eski bakiye değişimini geri al
  const oldBalanceChange = calculateBalanceChange(oldTransaction.type, oldTransaction.amount, true);
  await updateAccountBalance(oldTransaction.accountId, -oldBalanceChange);

  // Farklı hesaba mı taşındı?
  const newAccountId = updates.accountId || oldTransaction.accountId;
  if (newAccountId !== oldTransaction.accountId) {
    // Eski hesaptan kaldır (zaten yukarıda yaptık)
    // Yeni hesaba ekle
    const newBalanceChange = calculateBalanceChange(
      updates.type || oldTransaction.type,
      updates.amount || oldTransaction.amount,
      true
    );
    await updateAccountBalance(newAccountId, newBalanceChange);
  } else {
    // Aynı hesapta güncelleme
    const newType = updates.type || oldTransaction.type;
    const newAmount = updates.amount || oldTransaction.amount;
    const newBalanceChange = calculateBalanceChange(newType, newAmount, true);
    await updateAccountBalance(oldTransaction.accountId, newBalanceChange);
  }

  // Transaction'ı güncelle
  await db.transactions.update(id, {
    ...updates,
    updatedAt: new Date(),
  });
}

/**
 * Transaction sil ve hesap bakiyesini otomatik düzelt
 */
export async function deleteTransaction(id: string): Promise<void> {
  const transaction = await db.transactions.get(id);
  if (!transaction) {
    throw new Error('İşlem bulunamadı');
  }

  // Bakiye değişimini geri al
  const balanceChange = calculateBalanceChange(transaction.type, transaction.amount, true);
  await updateAccountBalance(transaction.accountId, -balanceChange);

  // Transaction'ı sil
  await db.transactions.delete(id);
}

/**
 * Potansiyel transaction'ı onayla ve transactions tablosuna taşı
 */
export async function approvePotentialTransaction(
  potentialTx: PotentialTransaction
): Promise<void> {
  // Transactions tablosuna ekle
  const now = new Date();
  const id = crypto.randomUUID();

  await db.transactions.add({
    id,
    accountId: potentialTx.accountId,
    categoryId: potentialTx.categoryId,
    customerId: potentialTx.customerId,
    type: potentialTx.type,
    amount: potentialTx.amount,
    description: potentialTx.description,
    date: potentialTx.date,
    merchant: potentialTx.merchant,
    currency: potentialTx.currency,
    originalAmount: potentialTx.originalAmount,
    exchangeRate: potentialTx.exchangeRate,
    entityType: potentialTx.entityType,
    createdAt: now,
    updatedAt: now,
  });

  // Hesap bakiyesini güncelle
  const balanceChange = calculateBalanceChange(potentialTx.type, potentialTx.amount, true);
  await updateAccountBalance(potentialTx.accountId, balanceChange);

  // Status'u güncelle
  await db.potentialTransactions.update(potentialTx.id, {
    status: 'approved',
    updatedAt: new Date(),
  });
}

/**
 * Potansiyel transaction'ı reddet
 */
export async function rejectPotentialTransaction(id: string): Promise<void> {
  await db.potentialTransactions.update(id, {
    status: 'rejected',
    updatedAt: new Date(),
  });
}

/**
 * Dexie.js hooks'larını ayarla (otomatik güncellemeler için)
 */
export function setupTransactionHooks(): void {
  // Silme işleminden sonra bakiyeyi güncelle
  // NOT: Dexie.js'de pre-delete hook yok, bu yüzden manuel silme işlemi yapılıyor
  
  // Alternatif: Global olarak middleware gibi kullan
  // Bu hooks, deleteTransaction fonksiyonu yerine doğrudan db.transactions.delete()
  // kullanıldığında da tetiklenir
  
  // DELETE hook (silme sırasında)
  db.transactions.hook('deleting', async (key) => {
    const transaction = await db.transactions.get(key);
    if (transaction) {
      // Bakiye değişimini geri al
      const balanceChange = calculateBalanceChange(transaction.type, transaction.amount, true);
      await updateAccountBalance(transaction.accountId, -balanceChange);
    }
  });
}
