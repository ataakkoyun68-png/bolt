import { type Customer } from '../db/database';
import { Mail, Phone, Building2, Edit2, Trash2 } from 'lucide-react';

interface CustomerListProps {
  customers: Customer[];
  onEdit: (customer: Customer) => void;
  onDelete: (id: string) => void;
}

export default function CustomerList({
  customers,
  onEdit,
  onDelete,
}: CustomerListProps) {
  if (customers.length === 0) {
    return (
      <div className="text-center py-12 bg-white rounded-lg border border-gray-200">
        <p className="text-gray-500">Henüz müşteri kaydı yok</p>
      </div>
    );
  }

  return (
    <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
      {customers.map((customer) => (
        <div
          key={customer.id}
          className="bg-white rounded-lg border border-gray-200 p-6 hover:shadow-lg transition-shadow"
        >
          {/* Header */}
          <div className="flex justify-between items-start mb-4">
            <div className="flex-1">
              <h3 className="text-lg font-semibold text-gray-900">
                {customer.name}
              </h3>
              {customer.company && (
                <p className="text-sm text-gray-600 flex items-center gap-1 mt-1">
                  <Building2 className="w-4 h-4" />
                  {customer.company}
                </p>
              )}
            </div>
            <div className="flex gap-2">
              <button
                onClick={() => onEdit(customer)}
                className="p-2 hover:bg-gray-100 rounded-lg transition-colors"
              >
                <Edit2 className="w-5 h-5 text-gray-600" />
              </button>
              <button
                onClick={() => onDelete(customer.id)}
                className="p-2 hover:bg-red-100 rounded-lg transition-colors"
              >
                <Trash2 className="w-5 h-5 text-red-600" />
              </button>
            </div>
          </div>

          {/* Contact Info */}
          <div className="space-y-2 mb-4">
            {customer.email && (
              <div className="flex items-center gap-2 text-sm text-gray-700">
                <Mail className="w-4 h-4 text-gray-400" />
                <a
                  href={`mailto:${customer.email}`}
                  className="hover:text-primary-600 break-all"
                >
                  {customer.email}
                </a>
              </div>
            )}
            {customer.phone && (
              <div className="flex items-center gap-2 text-sm text-gray-700">
                <Phone className="w-4 h-4 text-gray-400" />
                <a
                  href={`tel:${customer.phone}`}
                  className="hover:text-primary-600"
                >
                  {customer.phone}
                </a>
              </div>
            )}
          </div>

          {/* Notes */}
          {customer.notes && (
            <div className="pt-4 border-t border-gray-200">
              <p className="text-xs text-gray-600 font-medium mb-1">Notlar:</p>
              <p className="text-sm text-gray-700 line-clamp-3">
                {customer.notes}
              </p>
            </div>
          )}

          {/* Metadata */}
          <div className="mt-4 pt-4 border-t border-gray-200">
            <p className="text-xs text-gray-400">
              Oluşturulma: {new Date(customer.createdAt).toLocaleDateString('tr-TR')}
            </p>
          </div>
        </div>
      ))}
    </div>
  );
}
