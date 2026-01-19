import { type Account } from '../db/database';
import * as LucideIcons from 'lucide-react';

interface AccountCardProps {
  account: Account;
}

export default function AccountCard({ account }: AccountCardProps) {
  // Icon'u al
  const IconComponent = (LucideIcons as any)[account.icon] || LucideIcons.Wallet;

  const formatBalance = (balance: number) => {
    return new Intl.NumberFormat('tr-TR', {
      style: 'currency',
      currency: account.currency,
    }).format(balance);
  };

  const getTypeLabel = (type: string) => {
    const types: Record<string, string> = {
      bank: 'Banka Hesabı',
      credit_card: 'Kredi Kartı',
      cash: 'Nakit',
      savings: 'Tasarruf Hesabı',
    };
    return types[type] || type;
  };

  return (
    <div
      className="rounded-lg p-6 text-white shadow-lg hover:shadow-xl transition-shadow"
      style={{ backgroundColor: account.color }}
    >
      <div className="flex justify-between items-start mb-8">
        <div>
          <p className="text-sm opacity-90">
            {getTypeLabel(account.type)}
          </p>
          <h3 className="text-xl font-bold mt-1">{account.name}</h3>
        </div>
        <IconComponent className="w-8 h-8 opacity-90" />
      </div>

      <div className="border-t border-white border-opacity-30 pt-4">
        <p className="text-sm opacity-90 mb-1">Bakiye</p>
        <p className="text-2xl font-bold">{formatBalance(account.balance)}</p>
      </div>
    </div>
  );
}
