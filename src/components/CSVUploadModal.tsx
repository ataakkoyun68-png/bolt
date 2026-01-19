import { useState } from 'react';
import { X, Upload, AlertCircle, CheckCircle2 } from 'lucide-react';
import { type Account, type Category } from '../db/database';

interface CSVUploadModalProps {
  isOpen: boolean;
  onClose: () => void;
  onUpload: (transactions: any[]) => Promise<void>;
  accounts: Account[];
  categories: Category[];
}

export default function CSVUploadModal({
  isOpen,
  onClose,
  onUpload,
  accounts,
  categories,
}: CSVUploadModalProps) {
  const [file, setFile] = useState<File | null>(null);
  const [isLoading, setIsLoading] = useState(false);
  const [errors, setErrors] = useState<string[]>([]);
  const [successCount, setSuccessCount] = useState(0);

  const csvExample = `date,type,category,amount,description,account,currency,merchant,entity_type
2024-01-15,income,Freelance,5000,Web Tasarım Projesi,Ana Hesap,USD,Müşteri A,business
2024-01-20,expense,Yemek,150,Kahvaltı,Kredi Kartı,TRY,Kafe X,personal
2024-01-25,income,Consulting,3000,Danışmanlık Hizmeti,Ana Hesap,TRY,Şirket Y,business`;

  const parseCSV = (content: string): any[] => {
    const lines = content.trim().split('\n');
    if (lines.length < 2) {
      throw new Error('CSV dosyası en az 2 satır içermelidir (başlık + veriler)');
    }

    const headers = lines[0].split(',').map(h => h.trim());
    const expectedHeaders = ['date', 'type', 'category', 'amount', 'description', 'account', 'currency', 'merchant', 'entity_type'];

    // Başlıkları kontrol et
    const missingHeaders = expectedHeaders.filter(h => !headers.includes(h));
    if (missingHeaders.length > 0) {
      throw new Error(`Eksik sütunlar: ${missingHeaders.join(', ')}`);
    }

    const transactions = [];
    const localErrors: string[] = [];

    for (let i = 1; i < lines.length; i++) {
      if (!lines[i].trim()) continue; // Boş satırları atla

      const values = lines[i].split(',').map(v => v.trim());
      const row: Record<string, string> = {};

      headers.forEach((header, index) => {
        row[header] = values[index] || '';
      });

      try {
        // Validasyon
        if (!row.date) {
          throw new Error('Tarih alanı zorunludur');
        }

        if (!row.type || !['income', 'expense'].includes(row.type)) {
          throw new Error('Tip "income" veya "expense" olmalıdır');
        }

        if (!row.category) {
          throw new Error('Kategori alanı zorunludur');
        }

        if (!row.amount || isNaN(parseFloat(row.amount))) {
          throw new Error('Tutar geçerli bir sayı olmalıdır');
        }

        if (!row.account) {
          throw new Error('Hesap alanı zorunludur');
        }

        // Kategori lookup
        const category = categories.find(
          c => c.name.toLowerCase() === row.category.toLowerCase()
        );
        if (!category) {
          throw new Error(`Kategori bulunamadı: ${row.category}`);
        }

        // Kategori tipi kontrol et
        if (row.type === 'income' && category.type !== 'income') {
          throw new Error(`"${row.category}" gelir kategorisi değildir`);
        }
        if (row.type === 'expense' && category.type !== 'expense') {
          throw new Error(`"${row.category}" gider kategorisi değildir`);
        }

        // Hesap lookup
        const account = accounts.find(
          a => a.name.toLowerCase() === row.account.toLowerCase()
        );
        if (!account) {
          throw new Error(`Hesap bulunamadı: ${row.account}`);
        }

        // İşlemi oluştur
        const transaction = {
          date: new Date(row.date),
          type: row.type as 'income' | 'expense',
          categoryId: category.id,
          accountId: account.id,
          amount: parseFloat(row.amount),
          description: row.description || '',
          merchant: row.merchant || undefined,
          currency: row.currency || 'USD',
          entityType: (row.entity_type || 'business') as 'business' | 'personal',
        };

        // Tarihi kontrol et
        if (isNaN(transaction.date.getTime())) {
          throw new Error(`Geçersiz tarih: ${row.date}`);
        }

        transactions.push(transaction);
      } catch (error) {
        localErrors.push(
          `Satır ${i + 1}: ${error instanceof Error ? error.message : 'Bilinmeyen hata'}`
        );
      }
    }

    if (localErrors.length > 0) {
      setErrors(localErrors);
    }

    return transactions;
  };

  const handleFileChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    setFile(e.target.files?.[0] || null);
    setErrors([]);
    setSuccessCount(0);
  };

  const handleUpload = async () => {
    if (!file) {
      setErrors(['Lütfen bir dosya seçin']);
      return;
    }

    setIsLoading(true);
    setErrors([]);
    setSuccessCount(0);

    try {
      const content = await file.text();
      const transactions = parseCSV(content);

      if (transactions.length === 0) {
        throw new Error('Yüklenecek geçerli işlem bulunamadı');
      }

      await onUpload(transactions);
      setSuccessCount(transactions.length);

      // 2 saniye sonra modal'ı kapat
      setTimeout(() => {
        handleClose();
      }, 2000);
    } catch (error) {
      setErrors([error instanceof Error ? error.message : 'Dosya işlenirken hata oluştu']);
    } finally {
      setIsLoading(false);
    }
  };

  const handleClose = () => {
    setFile(null);
    setErrors([]);
    setSuccessCount(0);
    onClose();
  };

  if (!isOpen) return null;

  return (
    <div className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center z-50 overflow-y-auto py-4">
      <div className="bg-white rounded-lg shadow-xl max-w-2xl w-full mx-4">
        <div className="flex justify-between items-center p-6 border-b border-gray-200">
          <h2 className="text-xl font-bold text-gray-900">CSV'den İşlem Yükle</h2>
          <button
            onClick={handleClose}
            className="p-1 hover:bg-gray-100 rounded-lg transition-colors"
          >
            <X className="w-6 h-6" />
          </button>
        </div>

        <div className="p-6 space-y-6 max-h-[calc(100vh-200px)] overflow-y-auto">
          {/* Başarı Mesajı */}
          {successCount > 0 && (
            <div className="bg-green-50 border border-green-200 p-4 rounded-lg flex items-start gap-3">
              <CheckCircle2 className="w-5 h-5 text-green-600 flex-shrink-0 mt-0.5" />
              <div>
                <p className="font-semibold text-green-900">
                  ✓ {successCount} işlem başarıyla yüklendi!
                </p>
              </div>
            </div>
          )}

          {/* Hata Mesajları */}
          {errors.length > 0 && (
            <div className="bg-red-50 border border-red-200 p-4 rounded-lg">
              <div className="flex items-start gap-3 mb-2">
                <AlertCircle className="w-5 h-5 text-red-600 flex-shrink-0 mt-0.5" />
                <p className="font-semibold text-red-900">
                  {successCount > 0 ? 'Bazı satırlarla ilgili sorunlar:' : 'Yükleme sırasında hatalar oluştu:'}
                </p>
              </div>
              <ul className="text-sm text-red-800 space-y-1 ml-8 list-disc">
                {errors.slice(0, 10).map((error, idx) => (
                  <li key={idx}>{error}</li>
                ))}
                {errors.length > 10 && (
                  <li>... ve {errors.length - 10} hata daha</li>
                )}
              </ul>
            </div>
          )}

          {/* Örnek CSV Format */}
          <div>
            <h3 className="text-sm font-semibold text-gray-900 mb-3">
              CSV Formatı Örneği:
            </h3>
            <div className="bg-gray-900 text-gray-100 p-4 rounded-lg text-xs font-mono overflow-x-auto">
              <pre>{csvExample}</pre>
            </div>
            <p className="text-xs text-gray-600 mt-2">
              💡 <strong>Not:</strong> Sütun sırası önemli değildir, başlıklar önemlidir.
              Entity_type ve currency isteğe bağlıdır (varsayılan: business, USD)
            </p>
          </div>

          {/* Dosya Seçme */}
          <div>
            <label className="block text-sm font-medium text-gray-700 mb-2">
              CSV Dosyası Seçin
            </label>
            <div className="border-2 border-dashed border-gray-300 rounded-lg p-6 text-center hover:border-primary-400 transition-colors">
              <input
                type="file"
                accept=".csv"
                onChange={handleFileChange}
                className="hidden"
                id="csv-input"
                disabled={isLoading}
              />
              <label
                htmlFor="csv-input"
                className="cursor-pointer flex flex-col items-center gap-2"
              >
                <Upload className="w-8 h-8 text-gray-400" />
                <span className="text-sm text-gray-600">
                  {file ? (
                    <>
                      <strong>{file.name}</strong> seçildi
                    </>
                  ) : (
                    <>
                      CSV dosyası seçmek için tıklayın veya sürükleyip bırakın
                    </>
                  )}
                </span>
              </label>
            </div>
          </div>

          {/* Sütun Açıklamaları */}
          <div>
            <h3 className="text-sm font-semibold text-gray-900 mb-3">
              Sütun Açıklamaları:
            </h3>
            <div className="space-y-2 text-sm text-gray-600">
              <p><strong>date:</strong> YYYY-MM-DD formatında tarih (zorunlu)</p>
              <p><strong>type:</strong> "income" veya "expense" (zorunlu)</p>
              <p><strong>category:</strong> Kategori adı tam olarak (zorunlu)</p>
              <p><strong>amount:</strong> Sayı değeri (zorunlu)</p>
              <p><strong>description:</strong> İşlem açıklaması (isteğe bağlı)</p>
              <p><strong>account:</strong> Hesap adı tam olarak (zorunlu)</p>
              <p><strong>currency:</strong> TRY, USD, EUR, GBP (varsayılan: USD)</p>
              <p><strong>merchant:</strong> Satıcı adı (isteğe bağlı)</p>
              <p><strong>entity_type:</strong> "business" veya "personal" (varsayılan: business)</p>
            </div>
          </div>
        </div>

        {/* Butonlar */}
        <div className="border-t border-gray-200 p-6 flex gap-3">
          <button
            onClick={handleClose}
            className="flex-1 px-4 py-2 border border-gray-300 text-gray-700 rounded-lg hover:bg-gray-50 transition-colors font-medium"
            disabled={isLoading}
          >
            İptal
          </button>
          <button
            onClick={handleUpload}
            disabled={!file || isLoading}
            className="flex-1 px-4 py-2 bg-primary-600 text-white rounded-lg hover:bg-primary-700 transition-colors font-medium disabled:bg-gray-400 disabled:cursor-not-allowed flex items-center justify-center gap-2"
          >
            {isLoading ? (
              <>
                <div className="w-4 h-4 border-2 border-white border-t-transparent rounded-full animate-spin" />
                Yükleniyor...
              </>
            ) : (
              <>
                <Upload className="w-4 h-4" />
                Yükle
              </>
            )}
          </button>
        </div>
      </div>
    </div>
  );
}
